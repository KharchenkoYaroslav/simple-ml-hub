import { Module } from '@nestjs/common';
import { QLearningController } from './q-learning.controller';
import { QLearningService } from './q-learning.service';

@Module({
  imports: [],
  controllers: [QLearningController],
  providers: [QLearningService],
})
export class AppModule {}
