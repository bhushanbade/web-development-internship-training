import jwt, { type SignOptions } from 'jsonwebtoken';

export type UserRole = 'admin' | 'manager' | 'intern';

export interface AuthTokenPayload {
  sub: number;
  email: string;
  name: string;
  role: UserRole;
}

export function signAccessToken(
  payload: AuthTokenPayload,
  secret: string,
  expiresIn: string
): string {
  const options: SignOptions = {
    expiresIn: expiresIn as SignOptions['expiresIn']
  };
  return jwt.sign(payload, secret, options);
}

export function verifyAccessToken(token: string, secret: string): AuthTokenPayload {
  const decoded = jwt.verify(token, secret);
  if (typeof decoded !== 'object' || decoded === null) {
    throw new Error('Invalid token payload');
  }
  const sub = Number(decoded.sub);
  const email = typeof decoded.email === 'string' ? decoded.email : '';
  const name = typeof decoded.name === 'string' ? decoded.name : '';
  const role = decoded.role as UserRole;

  if (!Number.isInteger(sub) || !email || !['admin', 'manager', 'intern'].includes(role)) {
    throw new Error('Malformed token claims');
  }

  return { sub, email, name, role };
}
