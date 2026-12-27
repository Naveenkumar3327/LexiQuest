import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedAllData } from '../seeders/seed.js';
import { Quiz } from '../models/Quiz.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { env } from '../config/env.js';

const TEST_DB_URI = 'mongodb://127.0.0.1:27017/gamified_english_learning_test';
const app = createApp();

let studentToken = '';
let adminToken = '';
let studentId = '';

beforeAll(async () => {
  await connectDatabase(TEST_DB_URI);
  await mongoose.connection.dropDatabase();
  await seedAllData();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('Gamified English Learning API (Local MongoDB)', () => {
  it('GET /api/health confirms local MongoDB connection', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.database).toBe('connected');
  });

  it('allows the local Vite fallback origin for credentialed auth requests', async () => {
    const res = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'http://localhost:5174')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5174');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/gamification/dashboard');
    expect(res.status).toBe(401);
  });

  it('validates registration payload with Zod', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('registers a new student, hashes password, and sets refresh cookie', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Student',
      email: 'test.student@local.dev',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.user.email).toBe('test.student@local.dev');
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();

    studentToken = res.body.accessToken;
    studentId = res.body.user._id;
  });

  it('logs in a registered student and the single seeded admin account', async () => {
    const studentLogin = await request(app).post('/api/auth/login').send({
      email: 'test.student@local.dev',
      password: 'Password123!',
    });
    expect(studentLogin.status).toBe(200);
    studentToken = studentLogin.body.accessToken;

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: env.adminUsername,
      password: env.adminPassword,
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');
    expect(adminLogin.body.user.username).toBeUndefined();
    adminToken = adminLogin.body.accessToken;
  });

  it('does not seed sample learner accounts', async () => {
    const demoUsers = await mongoose.connection.collection('users').find({
      email: { $in: ['student@local.dev', 'liam.learner@local.dev', 'admin@local.dev'] },
    }).toArray();
    expect(demoUsers).toHaveLength(0);
  });

  it('scores a quiz, awards XP once, updates adaptive difficulty, and prevents duplicate XP', async () => {
    const quiz = await Quiz.findOne({ slug: 'quiz-beg-animals-1' }).lean();
    expect(quiz).toBeTruthy();

    const answers = quiz!.questions.map((q, idx) => ({
      questionIndex: idx,
      selectedAnswer: q.correctAnswer,
    }));

    const firstSubmit = await request(app)
      .post(`/api/quizzes/${String(quiz!._id)}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers, timeTakenSeconds: 45 });

    expect(firstSubmit.status).toBe(200);
    expect(firstSubmit.body.score).toBe(100);
    expect(firstSubmit.body.reward.awarded).toBe(true);
    expect(firstSubmit.body.reward.xp).toBe(quiz!.xpReward);
    expect(firstSubmit.body.adaptiveDecision.action).toBe('increase');
    expect(firstSubmit.body.adaptiveDecision.nextDifficulty).toBe('medium');

    const xpAfterFirst = firstSubmit.body.user.xp;

    // Submit exact same quiz a second time -> duplicate reward must be prevented
    const secondSubmit = await request(app)
      .post(`/api/quizzes/${String(quiz!._id)}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers, timeTakenSeconds: 25 });

    expect(secondSubmit.status).toBe(200);
    expect(secondSubmit.body.reward.awarded).toBe(false);
    expect(secondSubmit.body.reward.xp).toBe(0);
    expect(secondSubmit.body.user.xp).toBe(xpAfterFirst);
  });

  it('tracks vocabulary mastery and prevents duplicate mastery rewards', async () => {
    const word = await Vocabulary.findOne({ slug: 'elephant' }).lean();
    expect(word).toBeTruthy();

    const first = await request(app)
      .post(`/api/vocabulary/${String(word!._id)}/master`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(first.status).toBe(200);
    expect(first.body.reward.awarded).toBe(true);

    const second = await request(app)
      .post(`/api/vocabulary/${String(word!._id)}/master`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(second.status).toBe(200);
    expect(second.body.reward.awarded).toBe(false);
    expect(second.body.reward.xp).toBe(0);
  });

  it('enforces Treasure Hunt stage locking and awards stage 1 once', async () => {
    // Stage 2 must be locked before Stage 1 is solved
    const lockedRes = await request(app)
      .post('/api/treasure-hunt/2/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answer: 'Mango' });
    expect(lockedRes.status).toBe(403);

    // Solve Stage 1
    const stage1Res = await request(app)
      .post('/api/treasure-hunt/1/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answer: 'Dolphin' });

    expect(stage1Res.status).toBe(200);
    expect(stage1Res.body.correct).toBe(true);
    expect(stage1Res.body.reward.awarded).toBe(true);
    expect(stage1Res.body.user.treasureHuntProgress.currentStageNumber).toBe(2);

    // Re-submit Stage 1 -> no duplicate reward
    const replayRes = await request(app)
      .post('/api/treasure-hunt/1/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answer: 'Dolphin' });
    expect(replayRes.body.reward.awarded).toBe(false);
  });

  it('persists student learning progress in MongoDB across requests', async () => {
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user._id).toBe(studentId);
    expect(meRes.body.user.xp).toBeGreaterThan(0);
    expect(meRes.body.user.stats.quizzesCompleted).toBe(1);
    expect(meRes.body.user.stats.wordsMastered).toBe(1);
    expect(meRes.body.user.treasureHuntProgress.completedStages.length).toBe(1);
  });

  it('blocks students from admin endpoints and allows admin CRUD', async () => {
    const forbiddenRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(forbiddenRes.status).toBe(403);

    const analyticsRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.overview.totalVocabulary).toBeGreaterThanOrEqual(108);

    const createVocabRes = await request(app)
      .post('/api/admin/vocabulary')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        word: 'Telescope',
        category: 'Education',
        level: 'Intermediate',
        difficulty: 'medium',
        meaning: 'An optical instrument for viewing distant stars.',
        exampleSentence: 'We spotted Saturn through the telescope.',
      });
    expect(createVocabRes.status).toBe(201);
    const createdId = createVocabRes.body.vocabulary._id;

    const deleteVocabRes = await request(app)
      .delete(`/api/admin/vocabulary/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteVocabRes.status).toBe(200);
  });
});
