import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it.each([
    ['/endpoint-a', 'A'],
    ['/endpoint-b', 'B'],
    ['/endpoint-c', 'C'],
  ])('%s returns its endpoint identifier', async (path, endpoint) => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const response = await request(app.getHttpServer())
      .get(path)
      .expect(200);

    expect(response.body.endpoint).toBe(endpoint);
    expect(response.body.message).toBe(`Endpoint ${endpoint} responded successfully`);
    expect(Number.isNaN(Date.parse(response.body.timestamp))).toBe(false);
  });

  it('/endpoint-b returns 500 when simulated error triggers', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);

    await request(app.getHttpServer()).get('/endpoint-b').expect(500);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });
});
