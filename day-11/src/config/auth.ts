export interface AuthConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
  bcryptRounds: number;
}

const DEV_FALLBACK_SECRET = 'dev-only-insecure-secret-change-in-env-32chars';

export function loadAuthConfig(): AuthConfig {
  const isProd = process.env.NODE_ENV === 'production';
  const jwtSecret = process.env.JWT_SECRET?.trim() || (isProd ? '' : DEV_FALLBACK_SECRET);

  if (!jwtSecret || jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be set and at least 16 characters long.');
  }

  const roundsRaw = Number(process.env.BCRYPT_ROUNDS ?? '10');
  const bcryptRounds = Number.isInteger(roundsRaw) && roundsRaw >= 4 && roundsRaw <= 14 ? roundsRaw : 10;

  return {
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '1h',
    bcryptRounds
  };
}
