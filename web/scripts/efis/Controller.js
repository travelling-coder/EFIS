function Controller(type, cb) {
    this.handler = $('<div class="handler"></div>')
    const dis = 200;
    const text = type === 'v' ? {
        up: '油门+(↑)',
        down: '油门-(↓)',
        left: '翻滚-(←)',
        right: '翻滚+(→)'
    } : {
        up: '俯仰+(W)',
        down: '俯仰-(S)',
        left: '偏航-(A)',
        right: '偏航+(D)'
    }
    const dom = $('<div class="handler-box"></div>')
        .appendTo(getDom('handlerContainer'))
        // .css(type === 'v' ? 'right' : 'left', `-${dis * 1.5}px`)
        // .css(type === 'v' ? 'bottom' : 'top', `${dis * 0.2}px`)
        // .css('left', `-${dis * 2}px`)
        .css('--width', `${dis}px`)
        .css('--handler-width', `${dis / 2}px`)
        .append([
            $('<div class="handler-text up">' + text.up + '</div>'),
            $('<div class="handler-text down">' + text.down + '</div>'),
            $('<div class="handler-text left">' + text.left + '</div>'),
            $('<div class="handler-text right">' + text.right + '</div>')
        ])
    const handlerContainer = $('<div class="handler-container"></div>')
        .append(this.handler)
        .appendTo(dom)

    let mousedown = false
    let startX = 0
    let startY = 0
    let x = 0
    let y = 0
    let timer

    this.reset = () => {
        x = 0
        y = 0
        updateHandler()
        dev || cb?.({ x: 0, y: 0 })
    }

    const updateHandler = () => {
        handlerContainer.css('transform', `translate(${x}px, ${y}px)`)
    }

    // const onChange = throttle((params) => {
    //     cb?.(params)
    // }, delay)

    const onChange = (params) => {
        dev || params.x && params.y && cb?.(params)
    }

    const onmousemove = (e) => {
        if (mousedown) {
            const maxDis = dis / 2
            const tx = (e.clientX - startX);
            const ty = (e.clientY - startY);

            const rd = Math.sqrt(tx * tx + ty * ty)
            if (rd > maxDis) {
                const angle = Math.atan2(ty, tx)
                x = Math.cos(angle) * maxDis
                y = Math.sin(angle) * maxDis
            } else {
                x = tx
                y = ty
            }
            updateHandler()
        }
    }

    const onmousedown = (e) => {
        mousedown = true
        startX = e.clientX
        startY = e.clientY
        $('body').on('mousemove', onmousemove)
        timer = setInterval(() => {
            onChange({ x: x * 2 / dis, y: -y * 2 / dis })
        }, mouseDelay);
    }

    const onmouseup = () => {
        if (mousedown) {
            mousedown = false
            this.reset()
            $('body').off('mousemove')
            clearInterval(timer)
        }
    }

    this.handler.on('mousedown', onmousedown)
    $('body').on('mouseup', onmouseup)

    this.update = ({ x: tx, y: ty }) => {
        x = tx * dis / 2
        y = ty * dis / 2
        updateHandler()
    }
}