import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('endpoint-b', () => {
    it('should return endpoint B payload when no error is simulated', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      const response = appController.getEndpointB();

      expect(response.endpoint).toBe('B');
      expect(response.message).toBe('Endpoint B responded successfully');
    });

    it('should throw InternalServerErrorException when error is simulated', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.1);

      expect(() => appController.getEndpointB()).toThrow(
        InternalServerErrorException,
      );
    });
  });
});
