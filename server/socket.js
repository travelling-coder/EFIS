const dgram = require('dgram');
const DISUtils = require('./DISUtils');
const dis = require('open-dis');
const reader = require('./reader')

var utils = new DISUtils();

const useSocket = () => {
    const host = '172.16.151.29';
    const sendPort = 43210;
    const receivePort = 3225;
    // const receivePort = 43212;
    const sendClient = dgram.createSocket('udp4');
    const receiveClient = dgram.createSocket('udp4');
    const callbacks = []

    receiveClient.bind(receivePort, '0.0.0.0', () => {
        const address = receiveClient.address();
        console.log(`UDP 服务器已启动，监听 ${address.address}:${address.port}`);
    });

    receiveClient.on('message', (message) => {
        try {
            // const data = reader(message)
            // return callbacks.forEach(callback => callback(data));
            const data = utils.DISObjectFromBuffer(message);
            const { category, country, domain, entityKind, extra, spec, subcategory } = data.entityType || {}
            const str = `${category}:${domain}:${country}:${entityKind}:${subcategory}:${extra}:${spec}`
            if (str === "1:2:225:1:5:0:0") {
                return callbacks.forEach(callback => callback(data));
            }
        } catch (e) {
            console.log(e)
        }
    });

    receiveClient.on('error', (err) => {
        console.error('UDP 接收器出错:', err);
    });

    return {
        send(message) {
            try {
                const data = JSON.parse(Buffer.from(message).toString('utf8'))
                const buf = Buffer.alloc(16);
                buf.writeFloatLE(data.roll, 0);  // 从第0字节开始写入roll
                buf.writeFloatLE(data.pitch, 4); // 从第4字节开始写入pitch
                buf.writeFloatLE(data.rudder, 8); // 从第8字节开始写入rudder
                buf.writeFloatLE(data.throttle, 12); // 从第12字节开始写入throttle
                sendClient.send(buf, sendPort, host, (err) => {
                    if (err) {
                        console.error('发送消息时出错:', err);
                    } else {
                        const str = `${data.roll ? `翻滚${data.roll}` : ''}${data.pitch ? `垂直${data.pitch}` : ''}${data.rudder ? `水平${data.rudder}` : ''}${data.throttle ? `油门${data.throttle}` : ''}`
                        console.log(`发送消息：${str || '重置'}`)
                    }
                })
            } catch { }
        },
        on(callback) { callbacks.push(callback) },
        close() {
            sendClient.close()
            receiveClient.close()
        }
    }
}

module.exports = useSocket;
