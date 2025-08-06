(function () {
    const boll = new BController('attitudeIndicator').init()
    const speed = new VController('speedIndicator', 'left', 'Speed {value}(m/s)', {
        step: 20, subCount: 4, height: 100, min: 0,
    }).init()
    const height = new VController('heightIndicator', 'right', 'Height {value}(km)', {
        step: 20, subCount: 1, height: 100,
    }).init()
    const emit = (data) => um.emit('handle', data)
    const vc = new Controller('v', ({ x, y }) => emit({
        roll: fixed4(x * rollDiff),
        pitch: 0,
        rudder: 0,
        throttle: fixed4(y * speedDiff)
    })) // 速度、翻转控制器
    const ac = new Controller('a', ({ x, y }) => emit({
        roll: 0,
        pitch: fixed4(y * pitchDiff),
        rudder: fixed4(-x * headingDiff),
        throttle: 0
    })) // 俯仰、偏航控制器
    const { parse } = new Parser('dis6')

    if (dev) {
        // 实际情况下，当发送出控制信息后，具体的控制逻辑由控制系统完成，我们仅展示接收到的数据，故此处未作一些全局的控制判断
        // 例如，机身roll 180°时，再垂直爬升应该是向地面倾斜，而不是向天空倾斜。
        em.on('w', boll.up)
        em.on('s', boll.down)
        em.on('a', boll.left)
        em.on('d', boll.right)
        em.on('e', boll.rollUp)
        em.on('q', boll.rollDown)
        em.on('ArrowUp', speed.up)
        em.on('ArrowDown', speed.down)
        em.on('ArrowLeft', height.up)
        em.on('ArrowRight', height.down)
    } else {
        em.on('w', emit.bind(null, { roll: 0, pitch: pitchDiff, rudder: 0, throttle: 0 }))
        em.on('s', emit.bind(null, { roll: 0, pitch: -pitchDiff, rudder: 0, throttle: 0 }))
        em.on('a', emit.bind(null, { roll: 0, pitch: 0, rudder: -headingDiff, throttle: 0 }))
        em.on('d', emit.bind(null, { roll: 0, pitch: 0, rudder: headingDiff, throttle: 0 }))
        em.on('ArrowUp', emit.bind(null, { roll: 0, pitch: 0, rudder: 0, throttle: speedDiff }))
        em.on('ArrowDown', emit.bind(null, { roll: 0, pitch: 0, rudder: 0, throttle: -speedDiff }))
        em.on('ArrowLeft', emit.bind(null, { roll: -rollDiff, pitch: 0, rudder: 0, throttle: 0 }))
        em.on('ArrowRight', emit.bind(null, { roll: rollDiff, pitch: 0, rudder: 0, throttle: 0 }))
    }

    em.on('w', ac.update.bind(ac, { x: 0, y: -1 }))
    em.on('s', ac.update.bind(ac, { x: 0, y: 1 }))
    em.on('a', ac.update.bind(ac, { x: -1, y: 0 }))
    em.on('d', ac.update.bind(ac, { x: 1, y: 0 }))

    em.on('ArrowUp', vc.update.bind(vc, { x: 0, y: -1 }))
    em.on('ArrowDown', vc.update.bind(vc, { x: 0, y: 1 }))
    em.on('ArrowLeft', vc.update.bind(vc, { x: -1, y: 0 }))
    em.on('ArrowRight', vc.update.bind(vc, { x: 1, y: 0 }))

    em.on('keyup', ac.reset)
    em.on('keyup', vc.reset)
    // em.on('keyup', (key) => (['w', 's', 'a', 'd'].includes(key) ? ac : vc).reset())

    const bUpdate = throttle((...args) => boll.update(...args), delay)
    const sUpdate = throttle((v) => speed.update(v), delay)
    const hUpdate = throttle((h) => height.update(h), delay)

    const update = (data) => {
        if (data.data) {

            // const { heading, pitch, roll, lat, lon, alt, kcas, ktas, mach, } = data.data
            // bUpdate(fixed4(pitch), fixed4((360 + heading) % 360), fixed4(roll), `${ddToDms(lon, true)} ${ddToDms(lat)}`)
            // sUpdate(fixed4(ktas * mach))
            // hUpdate(fixed4(alt / 1000))
            // console.log(kcas, ktas, mach);
            const { speed, height, verAng, horAng, rollAng, loc } = parse(data.data)
            const { latitude, longitude } = loc
            bUpdate(verAng, horAng, rollAng, `${longitude} ${latitude}`)
            sUpdate(speed)
            hUpdate(height)
        }
    }

    if (dev) {
        update({ data: d1 }) // 基本正北，垂直方向无明显倾斜，机身无明显倾斜
        // update({ data: d2 }) // heading: 35 pitch: 32 roll: 123
        // update({ data: d3 }) // heading: 0 pitch: 20 roll: -0
    }

    um.on('update', update)
})()

