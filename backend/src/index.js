import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import jwt from "jsonwebtoken";
import routes from './routes/index.js';
import Store from './models/Store.js';
import { errorHandler } from './utils/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Cria servidor HTTP para usar com Socket.io
const server = http.createServer(app);

// Origens permitidas: env ou fallback dev (CORS e Socket.io)
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
  : ['http://localhost:5173', 'http://localhost:3000'];

if (process.env.NODE_ENV === 'development') {
  console.log('CORS origens:', corsOrigins);
}

// Configuração do Socket.io (com CORS para o frontend)
const io = new Server(server, {
  cors: {
    origin: corsOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Conectar ao banco antes de iniciar o servidor
connectDB();

// Middlewares
app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);
app.use(
  cors({
    origin: (origin, cb) => {
      // Sem origin (ex: Postman, mesma origem) → permitir
      if (!origin) return cb(null, true);
      if (corsOrigins.includes(origin)) return cb(null, true);
      // Dev: aceitar localhost em HTTP ou HTTPS em qualquer porta comum
      if (process.env.NODE_ENV === 'development' && /^https?:\/\/localhost(:\d+)?$/.test(origin))
        return cb(null, true);
      cb(new Error('CORS não permitido'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limit geral para API (proteção contra abuso; auth tem limites mais rígidos)
const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_API_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_API_MAX) || 150,
  message: { message: 'Muitas requisições. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Health check (ping DB)
app.get('/health', async (_req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'error', db: 'disconnected', message: err.message });
  }
});

// Rotas
app.use('/api', routes);

// Middleware de erro padronizado (DEVE ser o último)
app.use(errorHandler);

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.userId = decoded.id; // 👈 agora userId existe
    next();
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.log("Socket auth failed");
    }
    next();
  }
});

// Socket.io: eventos de conexão e salas por usuário
io.on("connection", async (socket) => {
  if (process.env.NODE_ENV === 'development') {
    console.log("Novo cliente conectado:", socket.id);
  }

  if (!socket.userId) return;

  // 🔥 entra na sala do usuário (notificações)
  socket.join(`user_${socket.userId}`);

  // 🔥 entra automaticamente na sala da loja
  const store = await Store.findOne({ owner: socket.userId });

  if (store) {
    const room = `store_${store._id}`;
    socket.join(room);
    if (process.env.NODE_ENV === 'development') {
      console.log(`Loja conectada na sala: ${room}`);
    }
  }

  socket.on("disconnect", () => {
    if (process.env.NODE_ENV === 'development') {
      console.log("Cliente desconectado:", socket.id);
    }
  });
});

// Exporta o io para usar em outros arquivos (ex: controllers de orders/notifications)
export { io };

// Inicia o servidor
server.listen(PORT, () => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`Socket.io pronto para conexões`);
  }
});
