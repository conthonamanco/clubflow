// Data access for accounts. Every value is a $n parameter.
import { query } from './pool.js';

export async function findUserByEmail(email) {
  const { rows } = await query('SELECT id, email, name, role, password_hash FROM users WHERE email = $1', [email]);
  return rows[0] ?? null;
}
