function BController(id) {
    this.id = id
    this.dom = getDom(id, 'b-indicator')

    this.verAng = 0 // 垂直角度
    this.vCount = 9 // 垂直方向上下角标总数
    this.vSCount = 1 // 垂直方向两个角标之间的小角标数量
    this.vStep = 20 // 垂直方向角标步长

    this.horAng = 0 // 水平角度
    this.HLS = 30 // 大图标角度
    this.HSS = 10 // 小图标角度

    this.rollAng = 0 // 滚动角度

    this.init = () => {
        this.horDom = getDom('h-angle', 'h-angle')
        this.verDom = getDom('v-angle', 'v-angle')
        this.horContainer = getDom('h-container', 'h-container')
        this.dom.append(this.horDom)
        this.dom.append(this.verDom)
        this.horDom.append(this.horContainer)
        const upDown = getDom('up-down').css('background-color', '#4A5100')
        const up = getDom('up').css('background-color', '#2E6ABE').addClass('main')
        const down = getDom('down').css('background-color', '#4A5100').addClass('main')
        const downUp = getDom('down-up').css('background-color', '#2E6ABE')
        this.horContainer.append(upDown)
        this.horContainer.append(up)
        this.horContainer.append(down)
        this.horContainer.append(downUp)
        this.dom.append(getDom('h-line', 'h-line'))
        this.vText = $('<div></div>').addClass('v-text')
        this.hText = $('<div></div>').addClass('h-text')
        this.rText = $('<div></div>').addClass('r-text')
        this.local = $('<div></div>').addClass('location')
        this.dom.append([this.vText, this.rText])
        this.dom.append(this.local)
        this.dom.append(
            $('<div><div class="arrow">➤</div></div>')
                .addClass('h-text-arrow')
                .prepend(this.hText)
        )

        let vc = 1
        const doms = [$('<div></div>').css('opacity', 0.5)]
        while (vc <= (this.vCount)) {
            for (let i = 0; i < this.vSCount; i++) {
                doms.push($('<div></div>').addClass('h-line-small'))
            }
            const tmpV = vc * this.vStep
            const value = tmpV > 90 ? 180 - tmpV : tmpV
            doms.push($('<div></div>')
                .addClass('h-line-large')
                .addClass(vc * this.vStep === 180 ? 'h-line-hidden' : '')
                .append([
                    $('<span class="h-text-deg left"></span>').text(value + '°'),
                    $('<span class="h-text-deg right"></span>').text(value + '°')
                ]))
            vc++
        }

        for (let dom of doms) {
            upDown.append(dom.clone())
            down.append(dom)
            up.prepend(dom.clone())
            downUp.prepend(dom.clone())
        }

        let deg = 0
        while (deg < 360) {
            const isLarge = deg % this.HLS === 0
            const cssDeg = deg - 90
            let label = `${deg}°`
            switch (deg) {
                case 0:
                    label = 'N'
                    break
                case 90:
                    label = 'E'
                    break
                case 180:
                    label = 'S'
                    break
                case 270:
                    label = 'W'
                    break
            }
            const dom = getDom(`h-icon-${deg}`, 'h-icon')
                .addClass(isLarge ? 'large' : 'small')
                .append($('<span class="v-text-deg"></span>')
                    .text(isLarge ? label : '')
                    .css('transform', `translateY(-50%) translateX(-50%) rotate(${-cssDeg}deg) `)
                    .attr('data-deg', -cssDeg))
                .css('transform', `rotate(${cssDeg}deg) translateY(-50%)`)
                .css('transform-origin', `0 0`)
            this.verDom.append(dom)
            deg += this.HSS
        }

        this.update()

        return this
    }

    this.update = (v, h, r, l) => {
        this.verAng = v === undefined ? this.verAng : v
        this.horAng = h === undefined ? this.horAng : h
        this.rollAng = r === undefined ? this.rollAng : r
        this.horDom.css('transform', `rotate(${this.rollAng}deg)`)
        this.verDom.css('transform', `rotate(${-this.horAng}deg)`)
        $('.v-text-deg').filter((index, dom) => dom.innerText).each((index, dom) => {
            const $dom = $(dom)
            const deg = parseInt($dom.attr('data-deg'))
            $dom.css('transform', `translateY(-50%) translateX(-50%) rotate(${deg + this.horAng}deg) `)
        })
        $('.h-text-deg').filter((index, dom) => dom.innerText).each((index, dom) => {
            const $dom = $(dom)
            $dom.css('transform', `${$dom.hasClass('left') ? 'translate(calc(-100% - 5px), -50%)' : 'translate(5px, -50%)'} rotate(${-this.rollAng}deg) `)
        })
        const percent = this.verAng / this.vStep / this.vCount
        this.horContainer.css('transform', `translateY(${percent * 100}%)`)
        this.vText.text(`Pitch: ${this.verAng > 90 ? 180 - this.verAng : this.verAng < -90 ? -180 - this.verAng : this.verAng}°`)
        this.hText.text(`Heading: ${this.horAng}°`)
        this.rText.text(`Roll: ${this.rollAng}°`)
        this.local.text(l)
    }

    this.updateTempClass = (shouldRemoveAnimate) => {
        if (shouldRemoveAnimate) {
            this.horDom.removeClass('translation')
            this.verDom.removeClass('translation')
            this.horContainer.removeClass('translation')
        } else {
            this.horDom.addClass('translation')
            this.verDom.addClass('translation')
            this.horContainer.addClass('translation')
        }
    }

    this.up = () => {
        const temp = this.verAng + 1
        const verAng = temp >= 180 ? -temp : temp;
        this.updateTempClass(temp >= 180)
        this.update(verAng)
    }

    this.down = () => {
        const temp = this.verAng - 1
        let verAng = temp <= -180 ? -temp : temp
        this.updateTempClass(temp <= -180)
        this.update(verAng)
    }

    this.rollUp = () => {
        const temp = this.rollAng + 1
        const rollAng = temp >= 180 ? -temp : temp;
        this.updateTempClass(temp >= 180)
        this.update(undefined, undefined, rollAng)
    }

    this.rollDown = () => {
        const temp = this.rollAng - 1
        let rollAng = temp <= -180 ? -temp : temp
        this.updateTempClass(temp <= -180)
        this.update(undefined, undefined, rollAng)
    }


    this.left = () => {
        const temp = this.horAng - 1
        const horAng = temp < 0 ? temp + 360 : temp
        this.updateTempClass(temp < 0)
        this.update(undefined, horAng)
    }

    this.right = () => {
        const temp = this.horAng + 1
        const horAng = temp >= 360 ? temp - 360 : temp
        this.updateTempClass(temp >= 360)
        this.update(undefined, horAng)
    }
}