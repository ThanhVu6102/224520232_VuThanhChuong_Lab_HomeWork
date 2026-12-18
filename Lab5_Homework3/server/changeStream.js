import { Message } from './models/Message.js';

export function startMessageChangeStream({
  pusher,
  onError = (err) => console.error('ChangeStream error:', err),
} = {}) {
  const changeStream = Message.watch(
    [{ $match: { operationType: 'insert' } }],
    { fullDocument: 'updateLookup' }
  );

  changeStream.on('change', async (change) => {
    const doc = change?.fullDocument;
    if (!doc) return;
    await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
      _id: doc._id.toString(),
      roomId: doc.roomId,
      text: doc.text,
      senderName: doc.senderName,
      role: doc.role,
      createdAt: doc.createdAt,
    });
  });

  changeStream.on('error', (err) => {
    onError(err);
  });

  return changeStream;
}
