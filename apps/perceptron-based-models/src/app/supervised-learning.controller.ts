import { Controller, Post, Body } from '@nestjs/common';
import { SupervisedLearningService } from './supervised-learning.service';
import { SupervisedLearning } from '@simple-ml-hub/shared-types';

@Controller('supervised-learning')
export class SupervisedLearningController {
  constructor(private readonly supervisedLearningService: SupervisedLearningService) {}

  @Post('train')
  train(@Body() payload: SupervisedLearning.TrainPayload): SupervisedLearning.FitInfo {
    return this.supervisedLearningService.train(payload);
  }

  @Post('predict')
  predict(@Body() payload: SupervisedLearning.PredictPayload): { prediction: number[] } {
    const prediction = this.supervisedLearningService.predict(payload);
    return { prediction };
  }
}
