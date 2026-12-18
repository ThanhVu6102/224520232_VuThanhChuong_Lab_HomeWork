import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import { startMessageChangeStream } from './changeStream.js';
import { verifyFirebaseToken } from './middleware/verifyFirebaseToken.js';
import { Message } from './models/Message.js';

const VALID_ROOMS = new Set(['community-appeal-hub', 'hen-ho-nhung-khong-yeu']);

export function createApp({ authMiddleware = verifyFirebaseToken } = {}) {
  const app = express();
  const origin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  app.use(cors({ origin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, dbState: mongoose.connection.readyState });
  });

  app.get('/api/rooms/:roomId/messages', async (req, res) => {
    const { roomId } = req.params;
    if (!VALID_ROOMS.has(roomId)) {
      return res.status(404).json({ error: 'Unknown room' });
    }
    const messages = await Message.find({ roomId }).sort({ createdAt: 1 }).limit(100).lean();
    return res.json(messages);
  });

  app.post('/api/rooms/:roomId/messages', authMiddleware, async (req, res) => {
    const { roomId } = req.params;
    if (!VALID_ROOMS.has(roomId)) {
      return res.status(404).json({ error: 'Unknown room' });
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({ error: 'Message text is required' });
    }

    const doc = await Message.create({
      roomId,
      senderUid: req.user?.uid || 'anonymous',
      senderName: req.user?.name || req.user?.email || 'Verified User',
      role: req.body?.role || 'member',
      text,
    });

    return res.status(201).json(doc);
  });

  return app;
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }
  const port = Number(process.env.PORT || 4013);
  mongoose
    .connect(mongoUri)
    .then(() => {
      if (process.env.PUSHER_APP_ID && process.env.PUSHER_KEY && process.env.PUSHER_SECRET) {
        const pusher = new Pusher({
          appId: process.env.PUSHER_APP_ID,
          key: process.env.PUSHER_KEY,
          secret: process.env.PUSHER_SECRET,
          cluster: process.env.PUSHER_CLUSTER || 'ap1',
          useTLS: true,
        });
        startMessageChangeStream({ pusher });
      }
      const app = createApp();
      app.listen(port, () => {
        console.log(`HW3 Multi-Room Chat API listening on http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error('Startup failed:', err);
      process.exit(1);
    });
}
