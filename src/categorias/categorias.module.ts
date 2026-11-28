import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PermissionsGuard } from '../authorization/permissions.guard.js';
import { CategoriasController } from './categorias.controller.js';
import { CategoriasService } from './categorias.service.js';

@Module({
  imports: [AuthModule],
  controllers: [CategoriasController],
  providers: [CategoriasService, PermissionsGuard],
})
export class CategoriasModule {}
