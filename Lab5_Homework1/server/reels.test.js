// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppealSignature } from './models/AppealSignature.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { createApp } from './server.js';

describe('PATCH /api/v2/reels/:id/endorse — Idempotent Atomic $inc', () => {
  const validId = '66f1a0000000000000000101';

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('increments endorsements atomically on first vote and returns 409 on E11000 duplicate', async () => {
    const app = createApp();

    vi.spyOn(EvidenceReel, 'exists').mockResolvedValue({ _id: validId });
    const createSigSpy = vi
      .spyOn(AppealSignature, 'create')
      .mockResolvedValueOnce({ reelId: validId, voterHash: 'abc' })
      .mockRejectedValueOnce(Object.assign(new Error('Duplicate'), { code: 11000 }));

    const incSpy = vi.spyOn(EvidenceReel, 'findByIdAndUpdate').mockResolvedValue({
      _id: validId,
      endorsements: 143,
    });

    const firstRes = await request(app)
      .patch(`/api/v2/reels/${validId}/endorse`)
      .send({ voterId: 'user-1' });

    expect(firstRes.status).toBe(200);
    expect(firstRes.body.endorsements).toBe(143);
    expect(incSpy).toHaveBeenCalledWith(
      validId,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );

    const secondRes = await request(app)
      .patch(`/api/v2/reels/${validId}/endorse`)
      .send({ voterId: 'user-1' });

    expect(secondRes.status).toBe(409);
    expect(secondRes.body.code).toBe('E11000');
    expect(createSigSpy).toHaveBeenCalledTimes(2);
    expect(incSpy).toHaveBeenCalledTimes(1);
  });
});
