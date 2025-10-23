import express from 'express';
import http from 'http';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

// Раздаём файлы из папки public
app.use(express.static('public'));

// Игровое состояние
let players = [250, 250];
let ball = { x: 400, y: 250, dx: 4, dy: 3 };

// Главный игровой цикл
setInterval(() => {
  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.y < 10 || ball.y > 490) ball.dy *= -1;

  if (ball.x <= 20 && ball.y > players[0] && ball.y < players[0] + 100)
    ball.dx *= -1;

  if (ball.x >= 780 && ball.y > players[1] && ball.y < players[1] + 100)
    ball.dx *= -1;

  if (ball.x < 0 || ball.x > 800)
    ball = { x: 400, y: 250, dx: 4, dy: 3 };

  io.emit('state', { player: players[0], opponent: players[1], ball });
}, 1000 / 60);

io.on('connection', socket => {
  console.log('Игрок подключился');
  socket.on('move', ({ y }) => { players[0] = y; });
  socket.on('disconnect', () => console.log('Игрок отключился'));
});

// 👇 Это важно! Без этой строки не будет видно, что сервер запущен
server.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
