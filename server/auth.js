/* Admin password (scrypt) and login sessions (random token in an HttpOnly cookie) */

import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const COOKIE = 'era_admin';
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export const MIN_PASSWORD = 10;

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

/** Store a new password and log out every session. */
export async function setPassword(db, password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  db.transaction(() => {
    db.prepare('INSERT OR REPLACE INTO admin (id, password_hash) VALUES (1, ?)').run(
      `${salt.toString('hex')}:${hash.toString('hex')}`
    );
    db.prepare('DELETE FROM sessions').run();
  })();
}

export function hasPassword(db) {
  return Boolean(db.prepare('SELECT 1 FROM admin').get());
}

export async function checkPassword(db, password) {
  const row = db.prepare('SELECT password_hash FROM admin').get();
  if (!row || typeof password !== 'string' || password.length > 200) return false;
  const [salt, hash] = row.password_hash.split(':').map((part) => Buffer.from(part, 'hex'));
  return timingSafeEqual(hash, await scryptAsync(password, salt, 64));
}

const cookieOptions = (req) => ({ httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/' });

export function startSession(db, req, res) {
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token_hash, expires_at) VALUES (?, ?)').run(sha256(token), Date.now() + SESSION_MS);
  res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_MS });
}

function readToken(req) {
  const match = (req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`));
  return match?.[1];
}

export function endSession(db, req, res) {
  const token = readToken(req);
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
  res.clearCookie(COOKIE, cookieOptions(req));
}

export function requireAdmin(db) {
  const find = db.prepare('SELECT 1 FROM sessions WHERE token_hash = ? AND expires_at > ?');
  return (req, res, next) => {
    const token = readToken(req);
    if (token && find.get(sha256(token), Date.now())) return next();
    res.status(401).json({ error: 'Avval tizimga kiring.' });
  };
}
