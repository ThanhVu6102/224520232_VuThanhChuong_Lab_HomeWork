import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true, trim: true },
    player: { type: String, required: true, enum: ['Himass', 'TanVuu'] },
    stage: { type: String, required: true, trim: true },
    zone: { type: String, default: 'SEA-PGS' },
    fps: { type: Number, required: true, default: 60, min: 0 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true, default: 0 },
    banTimestampIso: { type: String, required: true },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel =
  mongoose.models.EvidenceReel || mongoose.model('EvidenceReel', evidenceReelSchema);
