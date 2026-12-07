import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    profileId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 18 },
    vibe: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true },
    rule: { type: String, required: true, trim: true },
    accent: { type: String, required: true },
  },
  { timestamps: true },
);

const swipeSchema = new mongoose.Schema(
  {
    profileId: { type: String, required: true },
    profileName: { type: String, required: true },
    direction: { type: String, enum: ['left', 'right', 'up'], required: true },
    type: { type: String, enum: ['PASS', 'LIKE', 'SUPER_LIKE'], required: true },
    scoreDelta: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const Profile = mongoose.models.Profile ?? mongoose.model('Profile', profileSchema);
export const Swipe = mongoose.models.Swipe ?? mongoose.model('Swipe', swipeSchema);
