const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store (swap for Redis/PostgreSQL in multi-instance production)
const rooms = new Map();
const chatHistoryStore = new Map();

app.get('/health', (_req, res) => res.json({ ok: true, rooms: rooms.size }));

app.post('/api/invite', (req, res) => {
  const { hostPhone, partnerPhone, roomCode } = req.body || {};
  if (!hostPhone || !partnerPhone || !roomCode) {
    return res.status(400).json({ error: 'hostPhone, partnerPhone, and roomCode are required' });
  }
  if (!rooms.has(roomCode)) {
    rooms.set(roomCode, { players: [], createdAt: Date.now() });
  }
  return res.json({ ok: true, roomCode, inviteUrl: `/#room=${roomCode}&invite=${partnerPhone}` });
});

app.get('/api/chat/:roomCode', (req, res) => {
  res.json({ messages: chatHistoryStore.get(req.params.roomCode) || [] });
});

io.on('connection', (socket) => {
  socket.on('join-room', ({ roomCode, user }) => {
    if (!roomCode) return;
    socket.join(roomCode);
    if (!rooms.has(roomCode)) rooms.set(roomCode, { players: [], createdAt: Date.now() });
    const room = rooms.get(roomCode);
    if (user && !room.players.some(p => p.phone === user.phone)) {
      room.players.push(user);
    }
    io.to(roomCode).emit('room-update', room.players);
  });

  socket.on('game-action', ({ roomCode, action }) => {
    if (roomCode) socket.to(roomCode).emit('game-action', action);
  });

  socket.on('chat-message', ({ roomCode, message }) => {
    if (!roomCode || !message) return;
    const history = chatHistoryStore.get(roomCode) || [];
    history.push(message);
    if (history.length > 200) history.shift();
    chatHistoryStore.set(roomCode, history);
    io.to(roomCode).emit('chat-message', message);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Ludo Partner server running on port ${PORT}`));
