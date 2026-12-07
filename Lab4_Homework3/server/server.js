import 'dotenv/config';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { Appeal } from './models.js';

const VALID_PLAYERS = new Set(['himass', 'tanvuu']);

export function createApp() {
  const app = express();
  const origin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  app.use(cors({ origin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, dbState: mongoose.connection.readyState });
  });

  app.get('/api/clock', (_req, res) => {
    res.json({ serverNowMs: Date.now(), iso: new Date().toISOString() });
  });

  app.get('/api/appeals/:playerID', async (req, res) => {
    const playerId = req.params.playerID.toLowerCase();
    if (!VALID_PLAYERS.has(playerId)) {
      return res.status(404).json({ error: 'Unknown player dossier' });
    }
    try {
      const appeals = await Appeal.find({ playerId }).sort({ submittedAt: -1 }).lean();
      return res.json(appeals);
    } catch (err) {
      return res
        .status(500)
        .json({ error: err instanceof Error ? err.message : 'Failed to load appeals' });
    }
  });

  app.post('/api/appeals', async (req, res) => {
    const { playerId, caseCode, appellantName, evidenceUrl, rationale } = req.body ?? {};
    const normalizedPlayer = typeof playerId === 'string' ? playerId.toLowerCase() : '';

    if (
      !VALID_PLAYERS.has(normalizedPlayer) ||
      typeof caseCode !== 'string' ||
      !caseCode.trim() ||
      typeof appellantName !== 'string' ||
      appellantName.trim().length < 2 ||
      typeof evidenceUrl !== 'string' ||
      !/^https?:\/\/.+/i.test(evidenceUrl.trim()) ||
      typeof rationale !== 'string' ||
      rationale.trim().length < 20
    ) {
      return res.status(400).json({ error: 'Invalid appeal payload' });
    }

    try {
      const record = await Appeal.create({
        appealId: crypto.randomUUID(),
        playerId: normalizedPlayer,
        caseCode: caseCode.trim(),
        appellantName: appellantName.trim(),
        evidenceUrl: evidenceUrl.trim(),
        rationale: rationale.trim(),
        submittedAt: new Date(),
      });
      return res.status(201).json(record);
    } catch (err) {
      return res
        .status(400)
        .json({ error: err instanceof Error ? err.message : 'Could not submit appeal' });
    }
  });

  return app;
}

export async function connectDatabase(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGODB_URI missing');
  }
  await mongoose.connect(mongoUri);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isMain) {
  const port = Number(process.env.PORT || 4002);
  await connectDatabase(process.env.MONGODB_URI);
  const app = createApp();
  app.listen(port, () => {
    console.log(`Esports Appeal Tribunal API listening on http://localhost:${port}`);
  });
}
