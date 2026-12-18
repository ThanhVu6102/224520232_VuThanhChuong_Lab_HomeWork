import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from './models/EvidenceReel.js';
import { reelsRouter } from './routes/reels.js';

export const SEED_REELS = [
  {
    title: 'Himass M416 Spray — 60fps Handcam vs Server Tick (PGS Group Stage)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'PGS Group Stage',
    zone: 'SEA-PGS',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    banTimestampIso: '2026-09-23T14:22:10Z',
    endorsements: 142,
  },
  {
    title: 'TanVuu Beryl 6x Micro-Adjustment — Handcam Telemetry Proof',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'PGS Grand Finals',
    zone: 'APAC-LAN',
    fps: 59.7,
    verticalRecoilDeg: 16.8,
    syncOffsetMs: 2,
    banTimestampIso: '2026-09-23T14:25:44Z',
    endorsements: 118,
  },
  {
    title: 'Himass AUG Miramar Ridge — Frame Jitter Audit',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'PGS Grand Finals',
    zone: 'SEA-PGS',
    fps: 57.2,
    verticalRecoilDeg: 15.1,
    syncOffsetMs: 14,
    banTimestampIso: '2026-09-23T14:30:02Z',
    endorsements: 64,
  },
  {
    title: 'TanVuu Mini-14 Erangel — Low-FPS Desync Flagged Segment',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'PGS Qualifiers',
    zone: 'VN-LOCAL',
    fps: 52.4,
    verticalRecoilDeg: 11.4,
    syncOffsetMs: 42,
    banTimestampIso: '2026-09-23T14:38:19Z',
    endorsements: 49,
  },
];

export function createApp() {
  const app = express();
  const origin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  app.use(cors({ origin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, dbState: mongoose.connection.readyState });
  });

  app.use(reelsRouter);

  app.use((err, _req, res, _next) => {
    const status = err?.status || 500;
    res.status(status).json({ error: err?.message || 'Internal server error' });
  });

  return app;
}

export async function connectDatabase(mongoUri = process.env.MONGODB_URI) {
  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is required');
  }
  await mongoose.connect(mongoUri);
  const count = await EvidenceReel.countDocuments();
  if (count === 0) {
    await EvidenceReel.insertMany(SEED_REELS);
  }
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 4011);
  connectDatabase()
    .then(() => {
      const app = createApp();
      app.listen(port, () => {
        console.log(`HW1 Telemetry Reels API listening on http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error('Startup failed:', err);
      process.exit(1);
    });
}
