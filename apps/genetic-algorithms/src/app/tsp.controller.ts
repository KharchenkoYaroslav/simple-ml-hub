import { Controller, Get, MessageEvent, Param, Post, Query, Sse } from '@nestjs/common';
import { TspService } from './tsp.service';
import { map, Observable } from 'rxjs';
import { Tsp } from '@simple-ml-hub/shared-types';

// TSP - Travelling salesman problem

@Controller('tsp')
export class TspController {
  constructor(private readonly tspService: TspService) {}

  @Get('solve')
  @Sse()
  solveTSP(
    @Query('points') pointsJson: string,
    @Query('params') paramsJson: string,
    @Query('sessionId') sessionId: string,
  ): Observable<MessageEvent> {
    const points = JSON.parse(pointsJson) as Tsp.Point[];
    const params = JSON.parse(paramsJson) as Tsp.GeneticAlgorithmParams;

    return this.tspService
    .solveTSP(points, params, sessionId).pipe(
      map(event => ({
        data: event.data,
        id: new Date().getTime().toString(),
        retry: 15000,
        type: 'message'
      }))
    );
  }

  @Post('stop/:sessionId')
  stopTSP(@Param('sessionId') sessionId: string) {
    this.tspService.stopCalculation(sessionId);
    return { status: 'stopped' };
  }
}
