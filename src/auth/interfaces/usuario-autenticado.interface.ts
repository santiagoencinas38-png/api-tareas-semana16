export interface UsuarioAutenticado {
  sub: number;
  email: string;
  iat?: number;
  exp?: number;
}
