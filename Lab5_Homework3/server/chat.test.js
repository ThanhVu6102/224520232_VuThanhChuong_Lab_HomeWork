// @vitest-environment node
import { EventEmitter } from 'node:events';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { startMessageChangeStream } from './changeStream.js';
import { verifyFirebaseToken } from './middleware/verifyFirebaseToken.js';
import { Message } from './models/Message.js';
import { createApp } from './server.js';

describe('Lab5 Homework 3 — Express 5 Auth Guard & Change Stream', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 401 on missing or invalid Firebase Bearer token and allows valid token', async () => {
    const authGuard = (req, res, next) =>
      verifyFirebaseToken(req, res, next, () => ({
        verifyIdToken: async (token) => {
          if (token === 'valid-token') return { uid: 'uid-123', name: 'Khiem' };
          throw new Error('Invalid token');
        },
      }));

    vi.spyOn(Message, 'create').mockResolvedValue({
      _id: 'msg-1',
      roomId: 'community-appeal-hub',
      senderUid: 'uid-123',
      senderName: 'Khiem',
      text: 'Verified frame',
    });

    const app = createApp({ authMiddleware: authGuard });

    const noAuthRes = await request(app)
      .post('/api/rooms/community-appeal-hub/messages')
      .send({ text: 'Hello' });
    expect(noAuthRes.status).toBe(401);

    const badAuthRes = await request(app)
      .post('/api/rooms/community-appeal-hub/messages')
      .set('Authorization', 'Bearer bad-token')
      .send({ text: 'Hello' });
    expect(badAuthRes.status).toBe(401);

    const okRes = await request(app)
      .post('/api/rooms/community-appeal-hub/messages')
      .set('Authorization', 'Bearer valid-token')
      .send({ text: 'Verified frame' });
    expect(okRes.status).toBe(201);
    expect(okRes.body.senderUid).toBe('uid-123');
  });

  it('broadcasts MongoDB Change Stream insert events via Pusher', async () => {
    const fakeStream = new EventEmitter();
    vi.spyOn(Message, 'watch').mockReturnValue(fakeStream);
    const trigger = vi.fn().mockResolvedValue(undefined);

    startMessageChangeStream({ pusher: { trigger } });

    fakeStream.emit('change', {
      operationType: 'insert',
      fullDocument: {
        _id: { toString: () => '66f1b0000000000000000001' },
        roomId: 'hen-ho-nhung-khong-yeu',
        text: 'Tactical update',
        senderName: 'Huong Giang',
        role: 'moderator',
        createdAt: '2026-09-23T15:00:00Z',
      },
    });

    await new Promise((r) => setTimeout(r, 10));
    expect(trigger).toHaveBeenCalledWith('room-hen-ho-nhung-khong-yeu', 'chat-message', {
      _id: '66f1b0000000000000000001',
      roomId: 'hen-ho-nhung-khong-yeu',
      text: 'Tactical update',
      senderName: 'Huong Giang',
      role: 'moderator',
      createdAt: '2026-09-23T15:00:00Z',
    });
  });
});
