const webSocketServer = require('websocket').server;
const http = require('http');

const server = http.createServer();
server.listen(55455);
const wsServer = new webSocketServer({ httpServer: server });

wsServer.on('request', function (request) {
    console.log('establishing a new connection with client');
    var connection = request.accept(null, request.origin);
    const timer = setInterval(() => {
        if (connection.connected) connection.sendUTF(String(Date.now()));
    }, 100);
    const stop = () => clearInterval(timer);
    connection.once('close', stop);
    connection.once('error', stop);
});