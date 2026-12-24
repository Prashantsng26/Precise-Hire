/**
 * Immediately disables a provisioned account and invalidates all current tokens.
 * Usage: node scripts/disableUser.js tester@example.com
 */
import 'dotenv/config';
import { disableUserByEmail } from '../services/dynamoService.js';
import { normalizeEmail, isValidEmail } from '../utils/auth.js';

const email = normalizeEmail(process.argv[2]);
if (!isValidEmail(email)) {
  console.error('Usage: node scripts/disableUser.js <user-email>');
  process.exit(1);
}

try {
  await disableUserByEmail(email);
  console.log('Account disabled and active sessions revoked.');
} catch (error) {
  console.error('Unable to disable account:', error.name === 'ConditionalCheckFailedException' ? 'account not found or already disabled' : error.message);
  process.exitCode = 1;
}
