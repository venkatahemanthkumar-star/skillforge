import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from './server.js';
import { connectDatabase } from './config/db.js';
import { User } from './models/index.js';

const email = `skillforge-auth-${Date.now()}@example.test`;
const password = 'Arena-Test-Password-123!';
const username = 'Test Player';

beforeAll(async () => {
  await connectDatabase();
}, 30_000);
afterEach(async () => {
  await User.deleteMany({ email: email.toLowerCase() });
});
afterAll(async () => {
  await mongoose.disconnect();
});

describe('Authentication integration', () => {
  it('registers safely, rejects duplicate email, supports login/session/logout', async () => {
    const client = request.agent(app);
    const registration = await client.post('/api/auth/register').send({ username, email, password }).expect(201);

    expect(registration.body).toMatchObject({ success: true, data: { user: { username, email: email.toLowerCase(), xp: 0, level: 1 } } });
    expect(registration.body.data.user).not.toHaveProperty('password');
    expect(registration.headers['set-cookie']?.[0]).toMatch(/HttpOnly/i);

    const stored = await User.findOne({ email: email.toLowerCase() }).select('+password');
    expect(stored?.password).not.toBe(password);
    expect(await import('bcryptjs').then(({ default: bcrypt }) => bcrypt.compare(password, stored!.password))).toBe(true);

    const duplicate = await request(app).post('/api/auth/register').send({ username, email: email.toUpperCase(), password }).expect(409);
    expect(duplicate.body.success).toBe(false);

    await client.get('/api/auth/me').expect(200).expect(response => {
      expect(response.body.data.user.email).toBe(email.toLowerCase());
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    await request(app).post('/api/auth/login').send({ email: email.toUpperCase(), password: 'wrong-password' }).expect(401);
    await client.post('/api/auth/logout').expect(200);
    await client.get('/api/auth/me').expect(401);

    const login = await request.agent(app).post('/api/auth/login').send({ email: email.toUpperCase(), password }).expect(200);
    expect(login.body.data.user.username).toBe(username);
    expect(login.body.data.user).not.toHaveProperty('password');
  });

  it('rejects invalid registration payloads and forged/expired session tokens', async () => {
    await request(app).post('/api/auth/register').send({ username: 'x', email: 'not-an-email', password: 'short' }).expect(400);
    const forged = jwt.sign({ sub: new mongoose.Types.ObjectId().toString() }, process.env.JWT_SECRET ?? 'test-secret');
    await request(app).get('/api/auth/me').set('Cookie', `skillforge_token=${forged}`).expect(401);

    const expired = jwt.sign({ sub: new mongoose.Types.ObjectId().toString() }, process.env.JWT_SECRET ?? 'test-secret', {
      algorithm: 'HS256', issuer: 'skillforge-api', audience: 'skillforge-web', expiresIn: -1
    });
    await request(app).get('/api/auth/me').set('Cookie', `skillforge_token=${expired}`).expect(401);
  });
});
