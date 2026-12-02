import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from './server.js';

describe('SkillForge API smoke checks', () => {
  it('serves the health endpoint without exposing environment details', async () => {
    const response = await request(app).get('/api/health').expect(200);
    expect(response.body).toMatchObject({ success: true, service: 'SkillForge API' });
    expect(response.body).not.toHaveProperty('uri');
  });
  it('rejects private endpoints without a session', async () => {
    await request(app).get('/api/users/profile').expect(401);
  });
  it('returns a safe not-found response for unknown endpoints', async () => {
    const response = await request(app).get('/api/not-a-route').expect(404);
    expect(response.body).toMatchObject({ success: false });
  });
});
