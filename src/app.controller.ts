import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('endpoint-a')
  getEndpointA() {
    return this.appService.getEndpointA();
  }

  @Get('endpoint-b')
  getEndpointB() {
    return this.appService.getEndpointB();
  }

  @Get('endpoint-c')
  getEndpointC() {
    return this.appService.getEndpointC();
  }
}
