// The one module that reads the environment. Every other module imports its values from here.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// server/.env fills only the variables the environment does not already set.
const envFile = path.join(serverRoot, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`ClubFlow server: ${name} is not set. Copy server/.env.example to server/.env and give ${name} a value.`);
    process.exit(1);
  }
  return value;
}

const nowPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const appNow = required('APP_NOW');
if (!nowPattern.test(appNow)) {
  console.error('ClubFlow server: APP_NOW must look like 2026-11-18T09:00.');
  process.exit(1);
}

export const config = Object.freeze({
  port: Number(process.env.PORT?.trim() || 3001),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  uploadDir: path.resolve(serverRoot, required('UPLOAD_DIR')),
  appNow,
});
