const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

let messages = [];

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.emit('initial_messages', messages);
  
  socket.on('send_message', (data) => {
    const messageData = {
      ...data,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    };
    messages.push(messageData);
    
    if (messages.length > 100) {
      messages.shift();
    }
    
    io.emit('receive_message', messageData);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
