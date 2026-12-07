import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { Profile, Swipe } from './models.js';
import { SEED_PROFILES } from './seed.js';

const SCORE_BY_TYPE = {
  LIKE: 10,
  SUPER_LIKE: 20,
  PASS: -5,
};

export function createApp() {
  const app = express();
  const origin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  app.use(cors({ origin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, dbState: mongoose.connection.readyState });
  });

  app.get('/api/profiles', async (_req, res) => {
    try {
      const profiles = await Profile.find().sort({ profileId: 1 }).lean();
      res.json(profiles);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load profiles' });
    }
  });

  app.get('/api/swipes', async (_req, res) => {
    try {
      const swipes = await Swipe.find().sort({ createdAt: 1 }).lean();
      res.json(swipes);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load swipes' });
    }
  });

  app.post('/api/swipe', async (req, res) => {
    try {
      const { profileId, profileName, direction, type } = req.body ?? {};
      if (!profileId || !profileName || !direction || !type || !(type in SCORE_BY_TYPE)) {
        return res.status(400).json({ error: 'Invalid swipe payload' });
      }

      const record = await Swipe.create({
        profileId,
        profileName,
        direction,
        type,
        scoreDelta: SCORE_BY_TYPE[type],
      });
      return res.status(201).json(record);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Swipe failed' });
    }
  });

  app.delete('/api/swipe/last', async (_req, res) => {
    try {
      const latest = await Swipe.findOneAndDelete({}, { sort: { createdAt: -1 } }).lean();
      if (!latest) {
        return res.status(404).json({ error: 'No swipe to undo' });
      }
      return res.json({ undone: latest });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Undo failed' });
    }
  });

  return app;
}

export async function connectAndSeed(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGODB_URI missing');
  }

  // Modern Mongoose 8 connection syntax (zero deprecated flags)
  await mongoose.connect(mongoUri);

  const count = await Profile.countDocuments();
  if (count === 0) {
    await Profile.insertMany(SEED_PROFILES);
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isMain) {
  const port = Number(process.env.PORT || 4001);
  await connectAndSeed(process.env.MONGODB_URI);
  const app = createApp();
  app.listen(port, () => {
    console.log(`Swipe Deck API listening on http://localhost:${port}`);
  });
}
