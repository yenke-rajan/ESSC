import { randomBytes } from 'node:crypto';
import { db } from '../src/db.mjs';
import { changePassword, hashPassword, isEmail } from '../src/security.mjs';

const [rawEmail, option] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();
if (!isEmail(email) || (option && option !== '--reset')) {
  console.error('Usage: npm run admin:create -- name@example.com [--reset]');
  process.exitCode = 1;
} else {
  const exists = db.prepare('SELECT id FROM admins WHERE email = ?').get(email);
  if (exists && option !== '--reset') {
    console.error('An account already exists with that email. To reset it, run again with --reset.');
    process.exitCode = 1;
  } else if (!exists && option === '--reset') {
    console.error('The admin account does not exist.');
    process.exitCode = 1;
  } else {
    const supplied = process.env.ESSC_ADMIN_PASSWORD;
    const password = supplied || randomBytes(24).toString('base64url');
    const passwordHash = await hashPassword(password);
    if (exists) changePassword(email, passwordHash);
    else db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(email, passwordHash);
    console.log('Admin credentials set for ' + email + '. Sign in at /admin.');
    if (!supplied) console.log('Generated password (shown once): ' + password);
  }
}

