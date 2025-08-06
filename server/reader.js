



const isLittleEndian = (function () {
    const uint8Array = new Uint8Array([0x12, 0x34, 0x56, 0x78]);
    const uint32 = new Uint32Array(uint8Array.buffer)[0];
    return uint32 === 0x78563412;
})()

function readBuffer(buf) {
    var ab = new Float64Array(buf.buffer);
    /**
     * 最开始的三个是航向角
     * 然后是经纬度，高度，最后是速度
     * 他这个里面速度有三个值
     * KCAS 飞机在空气中的前向速度 
     * ktas 飞机相对于空气质量的真实速度，与高度和气温有关
     * Mach 数：飞机速度与当地音速之比，mach最接近真实的显示值，mach换算需要乘一个音速
     */
    const heading = ab[0];
    const pitch = ab[1];
    const roll = ab[2];

    const lat = ab[3];
    const lon = ab[4];
    const alt = ab[5];

    const kcas = ab[6];
    const ktas = ab[7];
    const mach = ab[8];
    return {
        heading,
        pitch,
        roll,
        lat,
        lon,
        alt,
        kcas,
        ktas,
        mach,
    };
}

module.exports = readBuffer