const PI = Math.PI
const pi = 180 / PI
const delay = 100 // 画面更新间隔
const mouseDelay = 30 // 鼠标interval更新间隔
const speedDiff = 1 // 操作幅度
const pitchDiff = 0.6
const headingDiff = 0.6
const rollDiff = 0.4
const dev = false // 开发模式
window.dev = dev

function getDom(id, className) {
    const dom = $('#' + id)
    const realDom = (dom.length ? dom : $(`<div id="${id}"></div>`))
    realDom.addClass(className)
    return realDom
}

function debounce(func, wait, immediate) {
    let timeout;
    return function () {
        const context = this;
        const args = arguments;
        const later = function () {
            timeout = null;
            if (!immediate) func.apply(context, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(context, args);
    }
}

function throttle(func, wait) {
    let timeout;
    return function () {
        const context = this;
        const args = arguments;
        if (!timeout) {
            timeout = setTimeout(function () {
                timeout = null;
                func.apply(context, args);
            }, wait);
        }
    }
}

const fixed4 = (num) => Number(num.toFixed(4))
const mins = (...args) => Math.min(...args)
const maxs = (...args) => Math.max(...args)

function ddToDms(decimalDeg, isLongitude) {
    const dir = decimalDeg >= 0
        ? (isLongitude ? 'E' : 'N')
        : (isLongitude ? 'W' : 'S');
    const absDeg = Math.abs(decimalDeg);

    const degrees = Math.floor(absDeg);
    const remainingMinutes = (absDeg - degrees) * 60;
    const minutes = Math.floor(remainingMinutes);
    const seconds = (remainingMinutes - minutes) * 60;

    // 格式化为 "DD°MM'SS.ssH"
    return `${degrees}°${minutes.toString().padStart(2, '0')}'${seconds.toFixed(2).padStart(5, '0')}''${dir}`;
}

// 以下代码改写自 OPEN-DIS-CPP-1.1.0\src\dis7\utils\ConversionUtils.cpp
function radToDeg(radians) {
    return fixed4(radians * pi);
}

function ecefToLatLon(position) {
    var x = position.x;
    var y = position.y;
    var z = position.z;
    var answer = [];
    answer[0] = 0.0;
    answer[1] = 0.0;
    answer[2] = 0.0;

    var eSquared;      //first eccentricity squared
    var rSubN;         //radius of the curvature of the prime vertical
    var ePrimeSquared; //second eccentricity squared
    var W = Math.sqrt((x * x + y * y));
    var a = 6378137.0;    // shorter variable names
    var b = 6356752.3142;

    eSquared = (a * a - b * b) / (a * a);
    ePrimeSquared = (a * a - b * b) / (b * b);

    /**
     * Get the longitude.
     */
    if (x >= 0) {
        answer[1] = Math.atan(y / x);
    }
    else if (x < 0 && y >= 0) {
        answer[1] = Math.atan(y / x) + Math.PI;
    }
    else {
        answer[1] = Math.atan(y / x) - Math.PI;
    }

    /**
     * Longitude calculation done. Now calculate latitude.
     * NOTE: The handbook mentions using the calculated phi (latitude) value to recalculate B
     * using tan B = (1-f) tan phi and then performing the entire calculation again to get more accurate values.
     * However, for terrestrial applications, one iteration is accurate to .1 millimeter on the surface  of the
     * earth (Rapp, 1984, p.124), so one iteration is enough for our purposes
     */

    var tanBZero = (a * z) / (b * W);
    var BZero = Math.atan((tanBZero));
    var tanPhi = (z + (ePrimeSquared * b * (Math.pow(Math.sin(BZero), 3)))) / (W - (a * eSquared * (Math.pow(Math.cos(BZero), 3))));
    var phi = Math.atan(tanPhi);
    answer[0] = phi;
    /**
     * Latitude done, now get the elevation. Note: The handbook states that near the poles, it is preferable to use
     * h = (Z / sin phi ) - rSubN + (eSquared * rSubN). Our applications are never near the poles, so this formula
     * was left unimplemented.
     */
    rSubN = (a * a) / Math.sqrt(((a * a) * (Math.cos(phi) * Math.cos(phi)) + ((b * b) * (Math.sin(phi) * Math.sin(phi)))));

    answer[2] = (W / Math.cos(phi)) - rSubN;

    var result = { latitude: answer[0] * 180.0 / Math.PI, longitude: answer[1] * 180.0 / Math.PI, altitude: answer[2] };
    return result;
}