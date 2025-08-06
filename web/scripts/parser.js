// psi 方向, phi 翻滚, theta 俯仰
function Parser(type = 'dis7') {
    const getOrientationFromEuler = (lat, lon, psi, theta) => {
        const sinlat = Math.sin(lat); //纬度 高
        const coslat = Math.cos(lat); //纬度 款
        const sinlon = Math.sin(lon);
        const coslon = Math.cos(lon);
        const sinsin = sinlat * sinlon;

        const cosTheta = Math.cos(theta);
        const cosPsi = Math.cos(psi);
        const sinPsi = Math.sin(psi);
        const sinTheta = Math.sin(theta);

        const cosThetaCosPsi = cosTheta * cosPsi;
        const cosThetaSinPsi = cosTheta * sinPsi;
        const sincos = sinlat * coslon;

        const b11 = -sinlon * cosThetaCosPsi + coslon * cosThetaSinPsi;
        const b12 = -sincos * cosThetaCosPsi - sinsin * cosThetaSinPsi - coslat * sinTheta;

        return radToDeg(Math.atan2(b11, b12)); // 返回的范围是 -π 到 π
    }

    const getPitchFromEuler = (lat, lon, psi, theta) => {
        const sinlat = Math.sin(lat);
        const sinlon = Math.sin(lon);
        const coslon = Math.cos(lon);
        const coslat = Math.cos(lat);
        const cosLatCosLon = coslat * coslon;
        const cosLatSinLon = coslat * sinlon;

        const cosTheta = Math.cos(theta);
        const cosPsi = Math.cos(psi);
        const sinPsi = Math.sin(psi);
        const sinTheta = Math.sin(theta);

        return radToDeg(Math.asin(cosLatCosLon * cosTheta * cosPsi + cosLatSinLon * cosTheta * sinPsi - sinlat * sinTheta));
    }

    const getRollFromEuler = (lat, lon, psi, theta, phi) => {
        const sinlat = Math.sin(lat);
        const sinlon = Math.sin(lon);
        const coslon = Math.cos(lon);
        const coslat = Math.cos(lat);
        const cosLatCosLon = coslat * coslon;
        const cosLatSinLon = coslat * sinlon;

        const cosTheta = Math.cos(theta);
        const sinTheta = Math.sin(theta);
        const cosPsi = Math.cos(psi);
        const sinPsi = Math.sin(psi);
        const sinPhi = Math.sin(phi);
        const cosPhi = Math.cos(phi);

        const sinPhiSinTheta = sinPhi * sinTheta;
        const cosPhiSinTheta = cosPhi * sinTheta;

        const b23 = cosLatCosLon * (-cosPhi * sinPsi + sinPhiSinTheta * cosPsi) +
            cosLatSinLon * (cosPhi * cosPsi + sinPhiSinTheta * sinPsi) +
            sinlat * (sinPhi * cosTheta);

        const b33 = cosLatCosLon * (sinPhi * sinPsi + cosPhiSinTheta * cosPsi) +
            cosLatSinLon * (-sinPhi * cosPsi + cosPhiSinTheta * sinPsi) +
            sinlat * (cosPhi * cosTheta);

        return radToDeg(Math.atan2(-b23, -b33));
    }

    const dis7render = (data) => {
        const { entityOrientation, entityLinearVelocity, entityLocation } = data
        const { x: vx, y: vy, z: vz } = entityLinearVelocity
        const speed = fixed4(Math.sqrt(vx * vx + vy * vy + vz * vz)); // KM/s
        const loc = ecefToLatLon(entityLocation)
        const height = fixed4(entityLocation.z / 100 / 1000); // KM
        const { psi, phi, theta } = entityOrientation

        const horAng = getOrientationFromEuler(loc.latitude, loc.longitude, psi, theta) // 航向角度
        const verAng = getPitchFromEuler(loc.latitude, loc.longitude, psi, theta) // 俯仰角度
        const rollAng = getRollFromEuler(loc.latitude, loc.longitude, psi, theta, phi) // 横滚角度

        loc.latitude = ddToDms(loc.latitude)
        loc.longitude = ddToDms(loc.longitude, true)
        return {
            speed,
            height,
            verAng,
            horAng,
            rollAng,
            loc
        };
    }

    const dis6render = (data) => {
        const { entityOrientation, entityLinearVelocity, entityLocation } = data
        const { x: vx, y: vy, z: vz } = entityLinearVelocity
        const speed = fixed4(Math.sqrt(vx * vx + vy * vy + vz * vz)); // KM/s
        const { x, y, z } = entityLocation
        const loc = ecefToLatLon(entityLocation)
        const height = fixed4(entityLocation.z / 100 / 1000); // KM
        const { psi, phi, theta } = entityOrientation
        const tmp = fromwordeutonudeu(x, y, z, psi, theta, phi)

        // const horAng = getOrientationFromEuler(loc.latitude, loc.longitude, psi, theta) // 航向角度
        // const verAng = getPitchFromEuler(loc.latitude, loc.longitude, psi, theta) // 俯仰角度
        // const rollAng = getRollFromEuler(loc.latitude, loc.longitude, psi, theta, phi) // 横滚角度

        const horAng = fixed4((radToDeg(tmp[0]) + 360) % 360) // 航向角度
        const verAng = radToDeg(tmp[1]) // 俯仰角度
        const rollAng = radToDeg(tmp[2]) // 横滚角度

        loc.latitude = ddToDms(loc.latitude)
        loc.longitude = ddToDms(loc.longitude, true)
        return {
            speed,
            height,
            verAng,
            horAng,
            rollAng,
            loc
        };
    }

    this.parse = (data) => type === 'dis7' ? dis7render(data) : dis6render(data)
}


const MathPI = Math.PI;
const semiMajor = 6378137.0;         // 长半轴
const firstEccentricitySq = 6.69437999014e-3;  // 第一偏心率平方

function computeNedTransform(refLatDeg, refLonDeg, refAlt = 0.0) {
    /**
     * 计算从 ECEF 到 NED 的变换矩阵（3x3 旋转矩阵）
     * 
     * 参数：
     *     refLatDeg: 参考纬度（单位：度）
     *     refLonDeg: 参考经度（单位：度）
     *     refAlt:     参考高度（单位：米，可选，未使用）
     * 
     * 返回：
     *     3x3 Array：变换矩阵 aTransECEF
     */

    // 将角度转换为弧度
    const lat = radians(refLatDeg);
    const lon = radians(refLonDeg);

    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);
    const sinLon = Math.sin(lon);
    const cosLon = Math.cos(lon);

    // 构造变换矩阵
    const aTransECEF = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    // 第一行：北方向
    aTransECEF[0][0] = -sinLat * cosLon;
    aTransECEF[0][1] = -sinLat * sinLon;
    aTransECEF[0][2] = cosLat;

    // 第二行：东方向
    aTransECEF[1][0] = -sinLon;
    aTransECEF[1][1] = cosLon;
    aTransECEF[1][2] = 0.0;

    // 第三行：下方向
    aTransECEF[2][0] = -cosLat * cosLon;
    aTransECEF[2][1] = -cosLat * sinLon;
    aTransECEF[2][2] = -sinLat;

    return aTransECEF;
}

function computeRotationalTransform(psi, theta, phi) {
    /**
     * 计算Z-Y-X欧拉角旋转矩阵
     * 
     * 参数:
     *     psi:   绕Z轴旋转角(偏航角)   [-pi, pi]
     *     theta: 绕Y轴旋转角(俯仰角)   [-pi/2, pi/2]
     *     phi:   绕X轴旋转角(滚转角)   [-pi/2, pi/2]
     * 
     * 返回:
     *     Array: 3x3旋转矩阵 (行主序)
     */
    // 预先计算三角函数值
    const sinPsi = Math.sin(psi);
    const cosPsi = Math.cos(psi);
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    // 初始化3x3矩阵
    const transform = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    // 第一行计算
    transform[0][0] = cosTheta * cosPsi;
    transform[0][1] = cosTheta * sinPsi;
    transform[0][2] = -sinTheta;

    // 使用临时变量计算第二行
    const temp = sinPhi * sinTheta;
    transform[1][0] = temp * cosPsi - cosPhi * sinPsi;
    transform[1][1] = temp * sinPsi + cosPhi * cosPsi;
    transform[1][2] = sinPhi * cosTheta;

    // 使用临时变量计算第三行
    const temp2 = cosPhi * sinTheta;
    transform[2][0] = temp2 * cosPsi + sinPhi * sinPsi;
    transform[2][1] = temp2 * sinPsi - sinPhi * cosPsi;
    transform[2][2] = cosPhi * cosTheta;

    return transform;
}

function extractEulerFromTransform(transform) {
    /**
     * 从 Z-Y-X 顺序旋转矩阵反推出欧拉角 (ψ, θ, φ)
     * 
     * 参数:
     *     transform: 3x3 旋转矩阵 (行主序)
     * 
     * 返回:
     *     Array: [psi, theta, phi]，单位为弧度
     */
    // 处理 theta（俯仰角）
    let theta = -Math.asin(transform[0][2]);  // 因为 R[0][2] = -sin(theta)

    // 为避免 cos(theta) 过小引起数值不稳定，设置阈值判断奇异情况（gimbal lock）
    const cosTheta = Math.cos(theta);
    let psi, phi;

    if (Math.abs(cosTheta) > 1e-6) {
        // 非奇异，正常计算
        psi = Math.atan2(transform[0][1], transform[0][0]);  // yaw ψ
        phi = Math.atan2(transform[1][2], transform[2][2]);  // roll φ
    } else {
        // 奇异（cos(theta) ≈ 0，pitch 接近 ±90°），使用备用公式
        psi = Math.atan2(-transform[1][0], transform[1][1]);
        phi = 0.0;  // 无法唯一确定 roll，设为0或保持上一步的值
    }

    return [psi, theta, phi];
}

function extractEulerAngles(transform, almostOne = 0.9999) {
    /**
     * 从旋转矩阵中提取欧拉角(Z-Y-X顺序)
     * 
     * 参数:
     *     transform: 3x3旋转矩阵(行主序)
     *     almostOne: 浮点精度阈值(默认0.9999)
     * 
     * 返回:
     *     Array: [psi, theta, phi] 欧拉角(弧度制)
     */
    // 定义常量
    const PI_OVER_2 = MathPI / 2;

    let psi, theta, phi;

    // 检查是否处于万向锁情况(俯仰角接近±90°)
    if (transform[0][2] >= almostOne || transform[0][2] <= -almostOne) {
        // 处理奇异点情况
        const cosVal = Math.max(Math.min(transform[1][1], 1.0), -1.0);  // 约束到[-1,1]
        psi = Math.acos(cosVal);

        // 根据sin值的符号调整psi符号
        if (transform[1][0] > 0.0) {
            psi = -psi;
        }

        // 俯仰角取±90° (符号与transform[0][2]相反)
        theta = PI_OVER_2;
        if (transform[0][2] >= 0) {  // 原代码有误，应为判断符号
            theta = -PI_OVER_2;
        }

        // 万向锁情况下滚转角设为0
        phi = 0.0;
    } else {
        // 常规情况计算
        theta = Math.asin(-transform[0][2]);
        const cosTheta = Math.cos(theta);

        // 计算偏航角psi
        const cosPsiVal = Math.max(Math.min(transform[0][0] / cosTheta, 1.0), -1.0);
        psi = Math.acos(cosPsiVal);
        if (transform[0][1] < 0.0) {
            psi = -psi;
        }

        // 计算滚转角phi
        const cosPhiVal = Math.max(Math.min(transform[2][2] / cosTheta, 1.0), -1.0);
        phi = Math.acos(cosPhiVal);
        if (transform[1][2] < 0.0) {
            phi = -phi;
        }
    }

    return [psi, theta, phi];
}

// LLA转ECEF测试
function convertLLAtoECEF(latDeg, lonDeg, alt) {
    /**实现原C++函数的JavaScript版本*/
    const latRad = radians(latDeg);
    const lonRad = radians(lonDeg);

    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);
    const sinLon = Math.sin(lonRad);
    const cosLon = Math.cos(lonRad);

    const e2 = firstEccentricitySq;
    const Rn = semiMajor / Math.sqrt(1 - e2 * sinLat * sinLat);

    const x = (Rn + alt) * cosLat * cosLon;
    const y = (Rn + alt) * cosLat * sinLon;
    const z = ((1 - e2) * Rn + alt) * sinLat;

    return [x, y, z];
}

function convertECEFtoLLA(x, y, z, tolerance = 1e-9, maxIter = 100) {
    /**
     * 将ECEF坐标转换为LLA坐标
     * 
     * 参数:
     *     x, y, z: ECEF坐标(米)
     *     tolerance: 收敛容差
     *     maxIter: 最大迭代次数
     * 
     * 返回:
     *     Array: [纬度, 经度, 海拔高度] 单位: (度, 度, 米)
     */
    const a = semiMajor;
    const e2 = firstEccentricitySq;

    // 1. 计算经度(直接求解)
    const lonRad = Math.atan2(y, x);

    // 2. 初始化纬度和高度
    const p = Math.sqrt(x * x + y * y);
    let latRad = Math.atan2(z, p * (1 - e2));  // 初始估计值
    let alt = 0.0;

    // 3. 迭代求解纬度和高度
    for (let i = 0; i < maxIter; i++) {
        const sinLat = Math.sin(latRad);
        const Rn = a / Math.sqrt(1 - e2 * sinLat * sinLat);

        // 更新高度
        const altNew = p / Math.cos(latRad) - Rn;

        // 更新纬度
        const latRadNew = Math.atan2(z, p * (1 - e2 * Rn / (Rn + altNew)));

        // 检查收敛
        if (Math.abs(latRadNew - latRad) < tolerance &&
            Math.abs(altNew - alt) < tolerance) {
            break;
        }

        latRad = latRadNew;
        alt = altNew;
    }

    // 转换为度
    const latDeg = degrees(latRad);
    const lonDeg = degrees(lonRad);

    return [latDeg, lonDeg, alt];
}

function fromwordeutonudeu(x, y, z, psi, theta, phi) {
    const [lat, lon, alt] = convertECEFtoLLA(x, y, z);
    const trans1 = computeNedTransform(lat, lon, 0);
    const trans4 = computeRotationalTransform(psi, theta, phi);

    // 计算 trans4 * inv(trans1)
    const invTrans1 = matrixInverse(trans1);
    const product = matrixMultiply(trans4, invTrans1);

    return extractEulerAngles(product);
}

// Helper functions
function radians(degrees) {
    return degrees * Math.PI / 180;
}

function degrees(radians) {
    return radians * 180 / Math.PI;
}

function matrixInverse(m) {
    // 3x3矩阵求逆
    const a = m[0][0], b = m[0][1], c = m[0][2];
    const d = m[1][0], e = m[1][1], f = m[1][2];
    const g = m[2][0], h = m[2][1], i = m[2][2];

    const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);

    if (Math.abs(det) < 1e-12) {
        throw new Error("Matrix is not invertible");
    }

    const invDet = 1.0 / det;

    return [
        [
            (e * i - f * h) * invDet,
            (c * h - b * i) * invDet,
            (b * f - c * e) * invDet
        ],
        [
            (f * g - d * i) * invDet,
            (a * i - c * g) * invDet,
            (c * d - a * f) * invDet
        ],
        [
            (d * h - e * g) * invDet,
            (g * b - a * h) * invDet,
            (a * e - b * d) * invDet
        ]
    ];
}

function matrixMultiply(a, b) {
    // 3x3矩阵乘法
    const result = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            result[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
        }
    }

    return result;
}