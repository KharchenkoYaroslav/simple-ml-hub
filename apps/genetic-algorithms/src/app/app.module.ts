import { Module } from '@nestjs/common';
import { TspController } from './tsp.controller';
import { TspService } from './tsp.service';

@Module({
  imports: [],
  controllers: [TspController],
  providers: [TspService],
})
export class AppModule {}
