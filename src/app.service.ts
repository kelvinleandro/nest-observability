import { Injectable, InternalServerErrorException } from '@nestjs/common';

const ENDPOINT_B_ERROR_RATE = 0.3;

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  getEndpointA() {
    return {
      endpoint: 'A',
      message: 'Endpoint A responded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  getEndpointB() {
    if (Math.random() < ENDPOINT_B_ERROR_RATE) {
      throw new InternalServerErrorException(
        'Simulated intermittent error on endpoint B',
      );
    }

    return {
      endpoint: 'B',
      message: 'Endpoint B responded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  getEndpointC() {
    return {
      endpoint: 'C',
      message: 'Endpoint C responded successfully',
      timestamp: new Date().toISOString(),
    };
  }
}
