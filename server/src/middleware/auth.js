// The user and the role come from a verified JWT only, never from the body or the URL.
import { fail } from './errors.js';
import { readToken } from '../services/tokens.js';

export function authenticate(req, res, next) {
  const header = req.get('authorization') ?? '';
  const found = /^Bearer ([^\s]+)$/.exec(header);
  const user = found ? readToken(found[1]) : null;
  if (!user) fail(401, 'sign_in', 'Sign in to continue.');
  req.user = user;
  next();
}

// Use after authenticate: a role outside the list gets 403.
export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) fail(403, 'forbidden', 'This account cannot access that resource.');
  next();
};
