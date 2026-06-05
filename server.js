const WebSocket = require('ws');

const server = new WebSocket.Server({ port: process.env.PORT || 3000 });

const clients = new Map();

server.on('connection', (ws, req) => {
  const clientId = Math.random().toString(36).substring(2, 10);
  ws.clientId = clientId;
  clients.set(clientId, ws);
  
  console.log(`Client connected: ${clientId}`);
  
  ws.on('message', (message) => {
    const data = JSON.parse(message);
    console.log(`Received from ${clientId}:`, data);
    
    // Broadcast to all other clients
    for (const [id, client] of clients) {
      if (id !== clientId && client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          from: clientId,
          ...data
        }));
      }
    }
  });
  
  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`Client disconnected: ${clientId}`);
  });
});

console.log('WebSocket relay server running');