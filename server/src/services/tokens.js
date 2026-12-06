// Signs and checks the session JWT: HS256 with JWT_SECRET, valid for 8 hours.
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

const roles = ['executive', 'applicant', 'interviewer'];

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, config.jwtSecret, {
    algorithm: 'HS256', expiresIn: '8h',
  });
}

// Returns { id, name, role } from a token that verifies, or null for any other token.
export function readToken(token) {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    if (typeof payload.sub !== 'string' || !roles.includes(payload.role) || typeof payload.exp !== 'number') return null;
    return { id: payload.sub, name: payload.name, role: payload.role };
  } catch {
    return null;
  }
}
