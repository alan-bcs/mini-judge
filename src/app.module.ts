import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProblemsModule } from './problems/problems.module';

@Module({
  imports: [PrismaModule, ProblemsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
