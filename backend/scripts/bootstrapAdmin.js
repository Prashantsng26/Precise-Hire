/**
 * Local operator script to create a recruiter or HR pilot user
 * in DynamoDB without enabling public signup.
 *
 * Usage (after creating DYNAMODB_TABLE_USERS in AWS):
 *   ADMIN_EMAIL="you@example.com" ADMIN_NAME="Your Name" node scripts/bootstrapAdmin.js
 *
 * Password can be supplied via interactive hidden prompt (terminal echo disabled)
 * or via the ADMIN_PASSWORD environment variable. The password is never logged or printed.
 */

import 'dotenv/config';
import { v4 as uuidv4 } from 'uuid';
import {
  normalizeEmail,
  isValidEmail,
  validatePassword,
  hashPassword
} from '../utils/auth.js';
import { getUserByEmail, createUser } from '../services/dynamoService.js';

function promptHidden(question) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
      reject(new Error('Interactive hidden prompt requires a TTY with raw mode support. Use ADMIN_PASSWORD env var instead.'));
      return;
    }

    process.stdout.write(question);
    let password = '';
    const wasRaw = Boolean(stdin.isRaw);

    const cleanup = () => {
      stdin.removeListener('data', onData);
      process.removeListener('SIGINT', onSigint);
      try {
        stdin.setRawMode(wasRaw);
      } catch {
        // Ignore if stream already closed
      }
      stdin.pause();
    };

    const onSigint = () => {
      cleanup();
      process.stdout.write('\n');
      process.exit(130);
    };

    const onData = (chunk) => {
      const str = chunk.toString('utf8');
      for (const ch of str) {
        if (ch === '\r' || ch === '\n' || ch === '\u0004') {
          cleanup();
          process.stdout.write('\n');
          resolve(password);
          return;
        }
        if (ch === '\u0003') {
          onSigint();
          return;
        }
        if (ch === '\u007f' || ch === '\b') {
          if (password.length > 0) {
            password = password.slice(0, -1);
          }
          continue;
        }
        password += ch;
      }
    };

    try {
      stdin.setRawMode(true);
      stdin.resume();
      stdin.setEncoding('utf8');
      stdin.on('data', onData);
      process.once('SIGINT', onSigint);
    } catch (err) {
      cleanup();
      reject(err);
    }
  });
}

async function main() {
  const rawEmail = process.env.ADMIN_EMAIL || '';
  const name = process.env.ADMIN_NAME || 'Admin';
  const email = normalizeEmail(rawEmail);

  if (!isValidEmail(email)) {
    console.error('Error: Set a valid ADMIN_EMAIL environment variable.');
    process.exit(1);
  }

  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (!process.stdin.isTTY) {
      console.error('Error: Provide ADMIN_PASSWORD or run in an interactive terminal.');
      process.exit(1);
    }
    password = await promptHidden('Enter password (hidden, min 12 chars, max 72 bytes): ');
  }

  const pwCheck = validatePassword(password);
  if (!pwCheck.valid) {
    console.error(`Error: ${pwCheck.error}`);
    process.exit(1);
  }

  const existing = await getUserByEmail(email);
  if (existing) {
    console.error(`Error: User already exists for email ${email} (userId: ${existing.userId}).`);
    process.exit(1);
  }

  const userId = uuidv4();
  const passwordHash = await hashPassword(password);
  await createUser({ userId, email, name, passwordHash });

  console.log(`Created user ${email} with userId=${userId}`);
}

main().catch((err) => {
  console.error('Bootstrap failed:', err.message);
  process.exit(1);
});
