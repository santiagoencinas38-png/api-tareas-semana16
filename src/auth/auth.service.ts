import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegistrarDto } from './dto/registrar.dto.js';
import { PasswordService } from './password.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly jwt: JwtService,
  ) {}

  async registrar(dto: RegistrarDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.usuario.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('Ya existe una cuenta con ese correo.');
    }

    // El rol se decide en el servidor; nunca se recibe desde el DTO.
    const rolUsuario = await this.prisma.rol.findUnique({
      where: { nombre: 'USUARIO' },
      select: { id: true },
    });

    if (!rolUsuario) {
      throw new InternalServerErrorException(
        'No existe el rol USUARIO. Ejecuta el seed de la base de datos.',
      );
    }

    const passwordHash = await this.passwords.hash(dto.password);

    try {
      const user = await this.prisma.usuario.create({
        data: {
          email,
          passwordHash,
          rolId: rolUsuario.id,
        },
        select: { id: true, email: true, createdAt: true },
      });
      return { mensaje: 'Cuenta creada correctamente.', usuario: user };
    } catch (error: unknown) {
      // La restricción UNIQUE también protege ante registros concurrentes.
      if (this.isPrismaCode(error, 'P2002')) {
        throw new ConflictException('Ya existe una cuenta con ese correo.');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.usuario.findUnique({ where: { email } });
    const valid = user ? await this.passwords.verify(dto.password, user.passwordHash) : false;
    if (!user || !valid) throw new UnauthorizedException('Correo o contraseña incorrectos.');

    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 3600,
      usuario: { id: user.id, email: user.email },
    };
  }

  private isPrismaCode(error: unknown, code: string): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
  }
}
