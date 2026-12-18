import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import { AppealSignature } from '../models/AppealSignature.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

export const reelsRouter = express.Router();

function computeVoterHash(req) {
  const voterIdentity =
    (typeof req.body?.voterId === 'string' && req.body.voterId.trim()) ||
    (typeof req.headers['x-voter-id'] === 'string' && req.headers['x-voter-id'].trim()) ||
    req.user?.uid ||
    'anonymous';
  const ip = req.ip || req.socket?.remoteAddress || '0.0.0.0';
  return crypto.createHash('sha256').update(`${ip}:${voterIdentity}`).digest('hex');
}

async function handleIdempotentEndorse(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid reel id' });
  }

  const reelExists = await EvidenceReel.exists({ _id: id });
  if (!reelExists) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  const voterHash = computeVoterHash(req);

  try {
    await AppealSignature.create({ reelId: id, voterHash });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        error: 'Duplicate endorsement rejected (E11000)',
        code: 'E11000',
      });
    }
    throw err;
  }

  const updated = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );

  if (!updated) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  return res.status(200).json(updated);
}

reelsRouter.get('/api/v2/reels', async (req, res) => {
  const filter = {};
  if (typeof req.query.player === 'string' && req.query.player !== 'All') {
    filter.player = req.query.player;
  }
  if (typeof req.query.stage === 'string' && req.query.stage !== 'All') {
    filter.stage = req.query.stage;
  }

  const reels = await EvidenceReel.find(filter)
    .sort({ createdAt: -1, endorsements: -1 })
    .lean();
  res.json(reels);
});

reelsRouter.patch('/api/v2/reels/:id/endorse', handleIdempotentEndorse);
reelsRouter.post('/api/v2/reels/:id/signatures', handleIdempotentEndorse);
