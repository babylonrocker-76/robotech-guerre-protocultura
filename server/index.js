// Server HTTP + WebSocket per Robotech: Guerre della Protocultura
import express from 'express';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import { createRoom, addPlayer, removePlayer, applyAction, addChat, GameError } from './game.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5001;
const ROOM_TTL_MS = 6 * 60 * 60 * 1000; // stanze inattive eliminate dopo 6 ore

const app = express();
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/shared', express.static(path.join(__dirname, '..', 'shared')));
app.get('/health', (_req, res) => res.json({ ok: true, rooms: rooms.size }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const rooms = new Map(); // code -> { state, tokens: Map(token -> playerId), sockets: Set, touched }

function newCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code;
  do {
    code = Array.from({ length: 4 }, () => letters[crypto.randomInt(letters.length)]).join('');
  } while (rooms.has(code));
  return code;
}

const send = (ws, msg) => { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); };

function broadcast(room) {
  room.touched = Date.now();
  const msg = JSON.stringify({ t: 'state', state: room.state });
  for (const ws of room.sockets) if (ws.readyState === 1) ws.send(msg);
}

function attach(ws, room, playerId) {
  ws.room = room; ws.playerId = playerId;
  room.sockets.add(ws);
  const p = room.state.players.find((x) => x.id === playerId);
  if (p) p.connected = true;
}

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    try {
      handle(ws, msg);
    } catch (e) {
      if (e instanceof GameError) send(ws, { t: 'error', msg: e.message });
      else { console.error(e); send(ws, { t: 'error', msg: 'Errore interno del server' }); }
    }
  });

  ws.on('close', () => {
    const room = ws.room;
    if (!room) return;
    room.sockets.delete(ws);
    const stillHere = [...room.sockets].some((s) => s.playerId === ws.playerId);
    const p = room.state.players.find((x) => x.id === ws.playerId);
    if (p && !stillHere) {
      p.connected = false;
      if (room.state.phase === 'lobby') {
        // in lobby un giocatore disconnesso da più di 60 s viene rimosso
        setTimeout(() => {
          const pp = room.state.players.find((x) => x.id === ws.playerId);
          if (pp && !pp.connected && room.state.phase === 'lobby') { removePlayer(room.state, pp.id); broadcast(room); }
        }, 60_000);
      }
      broadcast(room);
    }
  });
});

function handle(ws, msg) {
  switch (msg.t) {
    case 'create': {
      const code = newCode();
      const room = { state: createRoom(code), tokens: new Map(), sockets: new Set(), touched: Date.now() };
      rooms.set(code, room);
      joinRoom(ws, room, msg.name);
      break;
    }
    case 'join': {
      const room = rooms.get(String(msg.code || '').toUpperCase().trim());
      if (!room) throw new GameError('Stanza non trovata');
      joinRoom(ws, room, msg.name);
      break;
    }
    case 'rejoin': {
      const room = rooms.get(String(msg.code || '').toUpperCase());
      const playerId = room?.tokens.get(msg.token);
      if (!room || !playerId || !room.state.players.some((p) => p.id === playerId)) {
        send(ws, { t: 'rejoinFailed' });
        return;
      }
      attach(ws, room, playerId);
      send(ws, { t: 'welcome', code: room.state.code, playerId, token: msg.token });
      broadcast(room);
      break;
    }
    case 'leave': {
      const room = ws.room;
      if (!room) return;
      room.sockets.delete(ws);
      if (room.state.phase === 'lobby') removePlayer(room.state, ws.playerId);
      ws.room = null; ws.playerId = null;
      broadcast(room);
      break;
    }
    case 'action': {
      const room = ws.room;
      if (!room) throw new GameError('Non sei in una stanza');
      applyAction(room.state, ws.playerId, msg.action || {});
      broadcast(room);
      break;
    }
    case 'chat': {
      const room = ws.room;
      if (!room) return;
      addChat(room.state, ws.playerId, msg.text);
      broadcast(room);
      break;
    }
    default: break;
  }
}

function joinRoom(ws, room, name) {
  const playerId = 'p' + crypto.randomBytes(4).toString('hex');
  addPlayer(room.state, playerId, String(name || '').trim());
  const token = crypto.randomBytes(16).toString('hex');
  room.tokens.set(token, playerId);
  attach(ws, room, playerId);
  send(ws, { t: 'welcome', code: room.state.code, playerId, token });
  broadcast(room);
}

// heartbeat e pulizia stanze
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false; ws.ping();
  }
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (room.sockets.size === 0 && now - room.touched > ROOM_TTL_MS) rooms.delete(code);
  }
}, 30_000);

server.listen(PORT, () => console.log(`Robotech: Guerre della Protocultura in ascolto su http://0.0.0.0:${PORT}`));
