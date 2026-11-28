import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { RegistrarDto } from './dto/registrar.dto.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('registro')
  @ApiOperation({ summary: 'Registrar una cuenta de usuario' })
  @ApiCreatedResponse({ description: 'Cuenta creada. La contraseña nunca se devuelve.' })
  @ApiConflictResponse({ description: 'El correo ya está registrado.' })
  registrar(@Body() dto: RegistrarDto) {
    return this.auth.registrar(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión y obtener un JWT' })
  @ApiUnauthorizedResponse({ description: 'Credenciales incorrectas.' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
}
