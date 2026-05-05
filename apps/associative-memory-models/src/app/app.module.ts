import { Module } from '@nestjs/common';
import { ContinuousHopfieldController } from './continuous-hopfield.controller';
import { ContinuousHopfieldService } from './continuous-hopfield.service';

@Module({
  imports: [],
  controllers: [ContinuousHopfieldController],
  providers: [ContinuousHopfieldService],
})
export class AppModule {}
