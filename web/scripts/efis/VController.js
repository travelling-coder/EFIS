function VController(id, type, title, config = {
    step: 20, // 刻度线意义间隔
    subCount: 4, // 子刻度线数量
    height: 100, // 刻度线物理高度
    // min: 0, // 最小值
}) {
    const fillColor = '#fff'
    const bgColor = '#656565'
    const dom = getDom(id, 'v-indicator')
    const shouldUpdateTitle = title.includes('{value}')
    const min = config.min === undefined ? -Infinity : config.min

    this.value = 0
    this.canvas = $('<canvas width="50px" height="500px" ></canvas>').css('background-color', bgColor)
    this.title = $(`<div class="v-indicator-title">${title}</div>`)
    this.valueDom = $('<span></span>').text(this.value)
    this.valueContainer = $(`<div class="value-container ${type}"></div>`).append(this.valueDom)
    dom.append($('<div style="width: 100%; height: 100%; overflow: hidden; position: relative;"></div>').append(this.canvas))
    dom.append(this.valueContainer)
    dom.append(this.title)

    const genTicks = () => {
        const { step, subCount, height, min = -Infinity } = config
        const canvasHeight = this.canvas[0].height
        const subStep = step / (subCount + 1)
        const subHeight = height / (subCount + 1)
        const startV = maxs(this.value - canvasHeight / 2 / height * step, min)
        const startY = 500
        const ticks = []

        let v = startV - startV % subStep
        let h = startY - subHeight * (-startV % subStep) / subStep
        while (h > 0) {
            const isSub = Boolean(v % step)
            ticks.push({ y: h, v: isSub ? undefined : v })
            v += subStep
            h -= subHeight
        }

        const { v: sv, y: sh } = ticks.find(i => i.v !== undefined) || { v: 0, y: 0 }
        const mv = this.value
        const mh = parseInt(sh - (mv - sv) / step * height)
        const mainPoint = {
            v: mv,
            y: mh,
        }

        return { mainPoint, ticks }
    }

    const drawRuler = () => {
        const canvas = this.canvas[0]
        const ctx = canvas.getContext('2d');
        const canvasWidth = canvas.width;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '12px Arial';
        ctx.fillStyle = fillColor;
        const { mainPoint, ticks } = genTicks()

        for (let tick of ticks) {
            const value = tick.v;
            const y = tick.y;
            const tickHeight = tick.value === undefined ? 5 : 10;
            ctx.beginPath();
            if (type === 'left') {
                ctx.moveTo(canvasWidth, y); // 从右侧开始
                ctx.lineTo(canvasWidth - tickHeight, y);
            } else {
                ctx.moveTo(0, y);
                ctx.lineTo(tickHeight, y);
            }
            ctx.strokeStyle = fillColor;
            ctx.stroke();
            value !== undefined && ctx.fillText(value, tickHeight + 5, y + 5);
        }

        this.valueDom.text(this.value)
        this.valueContainer.css('top', mainPoint.y)
        shouldUpdateTitle && this.title.text(title.replace('{value}', this.value))
    }


    this.init = () => {
        drawRuler()
        return this
    }

    this.up = () => {
        this.value++
        drawRuler()
    }
    this.down = () => {
        this.value = maxs(this.value - 1, min)
        drawRuler()
    }
    this.update = (value) => {
        this.value = maxs(min, value === undefined ? this.value : value)
        drawRuler()
    }
}