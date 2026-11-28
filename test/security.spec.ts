import { describe, expect, it } from 'vitest';
import { PasswordService } from '../src/auth/password.service.js';

describe('PasswordService', () => {
  const service = new PasswordService();

  it('crea un hash distinto para la misma contraseña por usar una sal aleatoria', async () => {
    const first = await service.hash('Clave-segura-para-pruebas-123');
    const second = await service.hash('Clave-segura-para-pruebas-123');
    expect(first).not.toBe(second);
    expect(await service.verify('Clave-segura-para-pruebas-123', first)).toBe(true);
  }, 15000);

  it('rechaza una contraseña incorrecta y un hash inválido', async () => {
    const hash = await service.hash('Clave-segura-para-pruebas-123');
    expect(await service.verify('otra-clave-distinta-456', hash)).toBe(false);
    expect(await service.verify('cualquier-clave', '!DISABLED_LEGACY_ACCOUNT!')).toBe(false);
  }, 15000);
});
