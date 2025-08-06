function EventManager() {
    this.map = new Map()

    this.on = (key, callback) => {
        if (this.map.has(key)) {
            const tempMap = this.map.get(key)
            tempMap.includes(callback) || tempMap.push(callback)
        } else {
            this.map.set(key, [callback])
        }
    }

    this.off = (key, callback) => {
        if (!callback) {
            this.map.remove(key)
        } else {
            const tempMap = this.map.get(key)
            this.map.set(key, tempMap.filter(cb => cb !== callback))
        }
    }

    document.addEventListener('keydown', (e) => {
        const { key } = e
        if (this.map.has(key)) {
            const tempMap = this.map.get(key)
            tempMap.forEach(cb => cb())
        }
    })

    document.addEventListener('keyup', (e) => {
        const { key } = e
        if (this.map.has('keyup') && [...this.map.keys()].find(item => item === key)) {
            const tempMap = this.map.get('keyup')
            tempMap.forEach(cb => cb(key))
        }
    })
}

const em = new EventManager()

function CusEventManager() {
    this.map = new Map()

    this.on = (key, callback) => {
        if (this.map.has(key)) {
            const tempMap = this.map.get(key)
            tempMap.includes(callback) || tempMap.push(callback)
        } else {
            this.map.set(key, [callback])
        }
    }

    this.off = (key, callback) => {
        if (!callback) {
            this.map.remove(key)
        } else {
            const tempMap = this.map.get(key)
            this.map.set(key, tempMap.filter(cb => cb !== callback))
        }
    }

    this.emit = (key, data) => {
        if (this.map.has(key)) {
            const tempMap = this.map.get(key) || []
            tempMap.forEach(cb => cb(data))
        }
    }
}

const um = new CusEventManager()