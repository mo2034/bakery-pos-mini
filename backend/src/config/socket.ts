import { Server as HttpServer } from 'http';
import { Server as IOServer } from 'socket.io';

let io: IOServer | null = null;

export const initSocket = (httpServer: HttpServer): IOServer => {
  io = new IOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PATCH'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 client connected: ${socket.id}`);
    socket.on('disconnect', () => {
      console.log(`🔌 client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = (): IOServer => {
  if (!io) throw new Error('Socket.IO not initialized. Call initSocket first.');
  return io;
};
