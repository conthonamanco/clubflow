// POST /api/auth/login (docs/api/01-auth.md).
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { fail, jsonBody, validate } from '../middleware/errors.js';
import { findUserByEmail } from '../db/users.js';
import { emailValid, textValid } from '../services/validation.js';
import { signToken } from '../services/tokens.js';

export const authRouter = Router();

// Compared when the e-mail has no account, so both failures take about the same time.
const unknownUserHash = bcrypt.hashSync('no account has this password', 10);

authRouter.post('/login', async (req, res) => {
  const { email, password } = jsonBody(req);
  const fields = {};
  if (!emailValid(email)) fields.email = 'Enter a valid email.';
  if (!textValid(password, 128)) fields.password = 'Enter a password.';
  validate(fields);
  const user = await findUserByEmail(email.toLowerCase());
  const matches = await bcrypt.compare(password, user?.password_hash.startsWith('$2') ? user.password_hash : unknownUserHash);
  if (!user || !matches) fail(401, 'invalid_credentials', 'The email or password is incorrect.');
  res.json({ token: signToken(user), user: { id: user.id, name: user.name, role: user.role } });
});
