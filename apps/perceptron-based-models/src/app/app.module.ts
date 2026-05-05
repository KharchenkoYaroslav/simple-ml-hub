import { Module } from '@nestjs/common';
import { SupervisedLearningController } from './supervised-learning.controller';
import {  SupervisedLearningService } from './supervised-learning.service';

@Module({
  imports: [],
  controllers: [SupervisedLearningController],
  providers: [SupervisedLearningService],
})
export class AppModule {}
