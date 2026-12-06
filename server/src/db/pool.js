// Data access entry point: one pool, found through DATABASE_URL only.
import pg from 'pg';
import { config } from '../config.js';

export const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 5 });

// Every value reaches PostgreSQL as a $n parameter; `text` is always a constant string.
export const query = (text, params = []) => pool.query(text, params);

// Runs `work(client)` in one transaction; any throw rolls it back.
export async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
