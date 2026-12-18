import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      enum: ['community-appeal-hub', 'hen-ho-nhung-khong-yeu'],
    },
    senderUid: { type: String, required: true, trim: true },
    senderName: { type: String, required: true, trim: true },
    role: { type: String, default: 'member', enum: ['member', 'moderator', 'analyst'] },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: 1 });

export const Message =
  mongoose.models.Message || mongoose.model('Message', messageSchema);
