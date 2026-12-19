import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Report } from '../src/models/Report.js';

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
});

beforeEach(async () => {
  await Report.deleteMany({});
});

afterAll(async () => {
  await disconnectDatabase();
  await mongo.stop();
});

const validReport = {
  itemName: 'Blue water bottle',
  reportType: 'lost',
  location: 'Main library',
  date: '2025-02-01',
  description: 'Blue steel bottle with a sticker.',
  contactPhone: '+15551234567',
};

describe('reports API', () => {
  it('reports database health', async () => {
    const response = await request(app).get('/api/v1/health').expect(200);
    expect(response.body).toMatchObject({ status: 'ok', db: 'connected' });
    expect(response.body.timestamp).toBeTruthy();
  });

  it('creates a validated report', async () => {
    const response = await request(app).post('/api/v1/reports').send(validReport).expect(201);
    expect(response.body.itemName).toBe(validReport.itemName);
    expect(response.body.contactPhone).toBe(validReport.contactPhone);
    expect(response.body._id).toBeTruthy();
  });

  it('updates a report and refreshes updatedAt', async () => {
    const report = await Report.create(validReport);
    const oldUpdatedAt = new Date('2020-01-01T00:00:00.000Z');
    await Report.collection.updateOne({ _id: report._id }, { $set: { updatedAt: oldUpdatedAt } });

    const response = await request(app)
      .put(`/api/v1/reports/${report.id}`)
      .send({ ...validReport, itemName: 'Updated water bottle' })
      .expect(200);

    expect(response.body.itemName).toBe('Updated water bottle');
    expect(new Date(response.body.updatedAt).getTime()).toBeGreaterThan(oldUpdatedAt.getTime());
    expect((await Report.findById(report.id)).itemName).toBe('Updated water bottle');
  });

  it('rejects invalid update IDs and missing reports', async () => {
    await request(app).put('/api/v1/reports/not-an-id').send(validReport).expect(400);
    await request(app).put(`/api/v1/reports/${new mongoose.Types.ObjectId().toString()}`).send(validReport).expect(404);
  });

  it('rejects invalid input and a future date', async () => {
    await request(app).post('/api/v1/reports').send({ ...validReport, itemName: 'x' }).expect(400);
    await request(app).post('/api/v1/reports').send({ ...validReport, date: '2999-01-01' }).expect(400);
    await request(app).post('/api/v1/reports').send({ ...validReport, contactPhone: 'not a phone' }).expect(400);
  });

  it('lists newest first and safely searches regex characters', async () => {
    await Report.create([
      { ...validReport, createdAt: new Date('2025-02-01T10:00:00.000Z') },
      {
        ...validReport,
        itemName: 'C++ charger',
        location: 'Engineering lab',
        description: 'Charger cable in a protective case.',
        contactPhone: undefined,
        date: '2025-02-02',
        createdAt: new Date('2025-02-02T10:00:00.000Z'),
      },
    ]);
    const all = await request(app).get('/api/v1/reports').expect(200);
    expect(all.body).toHaveLength(2);
    expect(all.body[0].itemName).toBe('C++ charger');
    const searched = await request(app).get('/api/v1/reports?search=C%2B%2B').expect(200);
    expect(searched.body.map((item) => item.itemName)).toEqual(['C++ charger']);
    const descriptionSearch = await request(app).get('/api/v1/reports?search=sticker').expect(200);
    expect(descriptionSearch.body.map((item) => item.itemName)).toEqual(['Blue water bottle']);
    const locationSearch = await request(app).get('/api/v1/reports?search=library').expect(200);
    expect(locationSearch.body.map((item) => item.itemName)).toEqual(['Blue water bottle']);
    const phoneSearch = await request(app).get('/api/v1/reports?search=%2B15551234567').expect(200);
    expect(phoneSearch.body.map((item) => item.itemName)).toEqual(['Blue water bottle']);
    const dateSearch = await request(app).get('/api/v1/reports?search=2025-02-01').expect(200);
    expect(dateSearch.body.map((item) => item.itemName)).toEqual(['Blue water bottle']);
    const dateRange = await request(app).get('/api/v1/reports')
      .query({ from: '2025-02-01T00:00:00.000Z', to: '2025-02-01T23:59:59.999Z' })
      .expect(200);
    expect(dateRange.body.map((item) => item.itemName)).toEqual(['Blue water bottle']);
    await request(app).get('/api/v1/reports')
      .query({ from: '2025-02-02T00:00:00.000Z', to: '2025-02-01T00:00:00.000Z' })
      .expect(400);
  });

  it('filters by report type', async () => {
    await Report.create([validReport, { ...validReport, reportType: 'found', itemName: 'Found keys' }]);
    const response = await request(app).get('/api/v1/reports?type=found').expect(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].reportType).toBe('found');
    await request(app).get('/api/v1/reports?type=unknown').expect(400);
  });

  it('deletes an existing report and rejects invalid or missing IDs', async () => {
    const report = await Report.create(validReport);
    await request(app).delete(`/api/v1/reports/${report.id}`).expect(200);
    await request(app).delete('/api/v1/reports/not-an-id').expect(400);
    await request(app).delete(`/api/v1/reports/${new mongoose.Types.ObjectId().toString()}`).expect(404);
  });
});
