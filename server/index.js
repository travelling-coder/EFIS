const WebSocket = require('ws');
const useSocket = require('./socket');

const wss = new WebSocket.Server({ port: 1234 });
const socket = useSocket();

wss.on('connection', function connection(ws) {
    console.log('客户端已连接');
    const send = (data) => {
        ws.send(JSON.stringify(data))
    }

    const time = setInterval(() => {
        send({
            boll: {
                verAng: Math.random() * 180,
                horAng: Math.random() * 180
            },
            speed: Math.random() * 180,
            height: Math.random() * 180
        })
    }, 1000);

    const onMessage = (data) => {
        send({ data })
    }

    socket.on(onMessage)

    ws.on('message', function incoming(message) {
        socket.send(message)
    });

    ws.on('close', function close() {
        console.log('客户端已关闭连接');
        clearInterval(time)
    });

    ws.on('error', function error(err) {
        console.error('发生错误:', err);
    });
});

console.log('WebSocket 服务器已启动，监听端口 1234');
