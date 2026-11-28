import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TareasController } from './tareas.controller.js';
import { TareasService } from './tareas.service.js';

@Module({
  imports: [AuthModule],
  controllers: [TareasController],
  providers: [TareasService],
})
export class TareasModule {}
