import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('App (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /users is refused without a token', () => {
    return request(app.getHttpServer()).get('/users').expect(401);
  });

  it('PUT /users/:id/password is refused without a token', () => {
    return request(app.getHttpServer()).put('/users/1/password').send({ password: 'newpass123' }).expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});
