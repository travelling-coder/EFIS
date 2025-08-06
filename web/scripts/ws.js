const ws = new WebSocket('ws://localhost:1234');
ws.onopen = (event) => {
    console.log(`WebSocket 已连接`);
};

ws.onerror = (event) => {
    console.log(`WebSocket 链接失败`);
};


ws.onmessage = (event) => {
    um.emit('update', JSON.parse(event.data))
};

ws.onclose = () => {
    console.log(`WebSocket 已关闭`);
};

um.on('handle', (data) => {
    ws.send(JSON.stringify(data));
})