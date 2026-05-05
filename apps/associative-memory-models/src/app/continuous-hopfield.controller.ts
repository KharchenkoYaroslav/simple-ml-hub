import { Controller, Sse, MessageEvent, Post, Param, Body, Get, Query, BadRequestException } from '@nestjs/common';
import { ContinuousHopfieldService } from './continuous-hopfield.service';
import { map, Observable } from 'rxjs';
import { Hopfield } from '@simple-ml-hub/shared-types';

@Controller('continuous-hopfield')
export class ContinuousHopfieldController {
  private sessionsData = new Map<string, Hopfield.RecallPayload>();

  constructor(private readonly continuousHopfieldService: ContinuousHopfieldService) {}

  @Post('init-recall')
  initRecall(@Body() payload: Hopfield.RecallPayload) {
    this.sessionsData.set(payload.sessionId, payload);
    return { status: 'initialized', sessionId: payload.sessionId };
  }

  @Get('recall')
  @Sse()
  recallPattern(@Query('sessionId') sessionId: string): Observable<MessageEvent> {
    const payload = this.sessionsData.get(sessionId);
    if (!payload) {
      throw new BadRequestException('Session data not found. Please call /init-recall first.');
    }

    this.sessionsData.delete(sessionId);

    return this.continuousHopfieldService.recallPattern(
      payload.dimension,
      payload.memories,
      payload.inputPattern,
      payload.beta,
      payload.alpha,
      payload.sessionId,
      payload.delay
    ).pipe(
      map(event => ({
        data: event.data,
        id: new Date().getTime().toString(),
        retry: 15000,
        type: 'message'
      }))
    );
  }

  @Post('stop/:sessionId')
  stopContinuousHopfield(@Param('sessionId') sessionId: string) {
    this.continuousHopfieldService.stopCalculation(sessionId);
    return { status: 'stopped' };
  }
}
