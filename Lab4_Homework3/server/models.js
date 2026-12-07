import mongoose from 'mongoose';

const appealSchema = new mongoose.Schema(
  {
    appealId: { type: String, required: true, unique: true },
    playerId: { type: String, required: true, index: true },
    caseCode: { type: String, required: true },
    appellantName: { type: String, required: true, trim: true },
    evidenceUrl: { type: String, required: true, trim: true },
    rationale: { type: String, required: true, trim: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const Appeal = mongoose.models.Appeal ?? mongoose.model('Appeal', appealSchema);
