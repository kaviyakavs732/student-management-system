const request = require('supertest');
const app = require('../src/app');

describe('API health', () => {
  test('returns API status', async () => {
    const response = await request(app).get('/api/health');
    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });
  test('unknown route returns 404', async () => {
    const response = await request(app).get('/not-a-route');
    expect(response.statusCode).toBe(404);
  });
});
