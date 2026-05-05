import { Controller, Get, Post, Body, Param, Query, Sse, MessageEvent } from '@nestjs/common';
import { QLearningService } from './q-learning.service';
import { map, Observable } from 'rxjs';
import { QLearning } from '@simple-ml-hub/shared-types';

@Controller('q-learning')
export class QLearningController {
  constructor(private readonly qLearningService: QLearningService) {}

  @Post('init')
  initSimulation(@Body() body: { sessionId: string; config: QLearning.SimulationConfig }) {
    this.qLearningService.initSimulation(body.sessionId, body.config);
    return { status: 'initialized' };
  }

  @Get('run')
  @Sse()
  runSimulation(
    @Query('sessionId') sessionId: string,
  ): Observable<MessageEvent> {
    return this.qLearningService
      .runSimulation(sessionId)
      .pipe(
        map(event => ({
          data: event.data,
          id: new Date().getTime().toString(),
          retry: 15000,
          type: 'message'
        }))
      );
  }

  @Post('stop/:sessionId')
  stopSimulation(@Param('sessionId') sessionId: string) {
    this.qLearningService.stopCalculation(sessionId);
    return { status: 'stopped' };
  }
}
