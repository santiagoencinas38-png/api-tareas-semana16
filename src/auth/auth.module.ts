import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { PasswordService } from './password.service.js';

@Module({
  imports: [
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: (() => {
          const secret = config.getOrThrow<string>('JWT_SECRET');
          if (secret.length < 32 || secret.startsWith('CAMBIAR_')) {
            throw new Error('JWT_SECRET debe tener al menos 32 caracteres aleatorios. Revisa el archivo .env.');
          }
          return secret;
        })(),
        signOptions: { expiresIn: '1h', issuer: 'tw1-api-tareas', audience: 'tw1-client' },
        verifyOptions: { issuer: 'tw1-api-tareas', audience: 'tw1-client' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, PasswordService, JwtAuthGuard],
  exports: [JwtAuthGuard, JwtModule],
})
export class AuthModule {}
