import { jest } from '@jest/globals';

// Mock bcryptjs so unit tests run locally even before `npm install bcryptjs` is executed
jest.unstable_mockModule('bcryptjs', () => ({
  default: {
    hash: async (pw) => `mock-hash:${pw}`,
    compare: async (pw, hash) => hash === `mock-hash:${pw}`
  }
}));

const {
  normalizeEmail,
  isValidEmail,
  validatePassword,
  hashPassword,
  verifyPassword,
  signJwt,
  verifyJwt,
  isSignupAllowed
} = await import('../utils/auth.js');
const { createRequireAuth } = await import('../middleware/auth.js');
const { createAuthRouter } = await import('../routes/auth.js');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

describe('Auth helpers & middleware', () => {
  const origAllowSignup = process.env.ALLOW_SIGNUP;

  afterEach(() => {
    if (origAllowSignup === undefined) delete process.env.ALLOW_SIGNUP;
    else process.env.ALLOW_SIGNUP = origAllowSignup;
  });

  test('normalizeEmail trims and lowercases', () => {
    expect(normalizeEmail('  Alice.Admin@Example.COM  ')).toBe('alice.admin@example.com');
    expect(normalizeEmail(null)).toBe('');
  });

  test('isValidEmail validates format', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('bad-email')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  test('validatePassword enforces 12-char minimum and 72-byte UTF-8 maximum', () => {
    expect(validatePassword('').valid).toBe(false);
    expect(validatePassword('short12345').valid).toBe(false); // 10 chars
    expect(validatePassword('validpassword12').valid).toBe(true); // 15 chars
    expect(validatePassword('a'.repeat(72)).valid).toBe(true);
    expect(validatePassword('a'.repeat(73)).valid).toBe(false);
    // Multi-byte UTF-8 characters: 19 emojis * 4 bytes = 76 bytes (> 72 bytes even though 19 chars)
    expect(validatePassword('🔒'.repeat(19)).valid).toBe(false);
  });

  test('isSignupAllowed defaults to false and only enables when ALLOW_SIGNUP=true', () => {
    delete process.env.ALLOW_SIGNUP;
    expect(isSignupAllowed()).toBe(false);
    process.env.ALLOW_SIGNUP = 'false';
    expect(isSignupAllowed()).toBe(false);
    process.env.ALLOW_SIGNUP = 'true';
    expect(isSignupAllowed()).toBe(true);
  });

  test('signJwt and verifyJwt round-trip and reject tampered/expired tokens', () => {
    const secret = 'test-secret-with-enough-length-1234';
    const token = signJwt(
      { id: 'user-1', email: 'u@example.com', name: 'Test User' },
      { secret, expiresInSeconds: 3600 }
    );
    const decoded = verifyJwt(token, { secret });
    expect(decoded.sub).toBe('user-1');
    expect(decoded.email).toBe('u@example.com');
    expect(decoded.name).toBe('Test User');

    // Tampered token
    const parts = token.split('.');
    parts[1] = Buffer.from(JSON.stringify({ sub: 'attacker', exp: decoded.exp })).toString('base64url');
    expect(() => verifyJwt(parts.join('.'), { secret })).toThrow();

    // Expired token
    const expired = signJwt(
      { id: 'user-1', email: 'u@example.com', name: 'Test User' },
      { secret, expiresInSeconds: -10 }
    );
    expect(() => verifyJwt(expired, { secret })).toThrow('Token expired');
  });

  test('requireAuth rejects missing/invalid headers and populates req.user for an active account', async () => {
    const next = jest.fn();
    const activeUser = {
      userId: 'u-42',
      email: 'recruiter@example.com',
      name: 'Recruiter',
      sessionVersion: 0
    };
    const requireAuth = createRequireAuth({ getUserByEmail: async () => activeUser });

    const resMissing = createMockRes();
    await requireAuth({ headers: {} }, resMissing, next);
    expect(resMissing.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();

    const resBadFmt = createMockRes();
    await requireAuth({ headers: { authorization: 'Basic abc' } }, resBadFmt, next);
    expect(resBadFmt.statusCode).toBe(401);

    const token = signJwt({ id: 'u-42', email: 'recruiter@example.com', name: 'Recruiter' });
    const reqValid = { headers: { authorization: `Bearer ${token}` } };
    const resValid = createMockRes();
    await requireAuth(reqValid, resValid, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(reqValid.user).toEqual({
      id: 'u-42',
      email: 'recruiter@example.com',
      name: 'Recruiter'
    });

    const disabledAuth = createRequireAuth({ getUserByEmail: async () => ({ ...activeUser, disabledAt: '2026-12-24T00:00:00Z' }) });
    const disabledRes = createMockRes();
    await disabledAuth({ headers: { authorization: `Bearer ${token}` } }, disabledRes, jest.fn());
    expect(disabledRes.statusCode).toBe(401);

    const revokedAuth = createRequireAuth({ getUserByEmail: async () => ({ ...activeUser, sessionVersion: 1 }) });
    const revokedRes = createMockRes();
    await revokedAuth({ headers: { authorization: `Bearer ${token}` } }, revokedRes, jest.fn());
    expect(revokedRes.statusCode).toBe(401);
  });

  test('auth router handles login normalization, generic errors, and ALLOW_SIGNUP=false', async () => {
    const pwHash = await hashPassword('StrongPassphrase!12');
    const fakeUser = {
      userId: 'user-123',
      email: 'admin@example.com',
      name: 'Admin',
      sessionVersion: 0,
      passwordHash: pwHash
    };
    const updateUserPassword = jest.fn(async (_email, passwordHash) => ({
      ...fakeUser,
      passwordHash,
      sessionVersion: fakeUser.sessionVersion + 1
    }));

    const router = createAuthRouter({
      getUserByEmail: async (email) => (email === 'admin@example.com' ? fakeUser : null),
      createUser: async (data) => data,
      updateUserPassword,
      enableRateLimit: false
    });

    const findHandler = (method, path) => {
      const layer = router.stack.find((l) => l.route && l.route.path === path && l.route.methods[method]);
      return layer.route.stack[layer.route.stack.length - 1].handle;
    };

    const loginHandler = findHandler('post', '/login');
    const signupHandler = findHandler('post', '/signup');
    const passwordHandler = findHandler('post', '/password');

    // Valid login with uppercase email
    const resOk = createMockRes();
    await loginHandler({ body: { email: '  ADMIN@Example.COM ', password: 'StrongPassphrase!12' } }, resOk);
    expect(resOk.statusCode).toBe(200);
    expect(resOk.body.success).toBe(true);
    expect(typeof resOk.body.token).toBe('string');

    // Wrong password vs unknown email return identical generic error
    const resWrongPw = createMockRes();
    await loginHandler({ body: { email: 'admin@example.com', password: 'WrongPassword123!' } }, resWrongPw);
    const resUnknown = createMockRes();
    await loginHandler({ body: { email: 'nobody@example.com', password: 'WrongPassword123!' } }, resUnknown);
    expect(resWrongPw.statusCode).toBe(401);
    expect(resUnknown.statusCode).toBe(401);
    expect(resWrongPw.body).toEqual(resUnknown.body);

    // Signup disabled by default
    delete process.env.ALLOW_SIGNUP;
    const resSignupBlocked = createMockRes();
    await signupHandler({ body: { email: 'new@example.com', password: 'StrongPassphrase!12' } }, resSignupBlocked);
    expect(resSignupBlocked.statusCode).toBe(403);

    const resPassword = createMockRes();
    await passwordHandler({
      user: { id: fakeUser.userId, email: fakeUser.email },
      body: { currentPassword: 'StrongPassphrase!12', newPassword: 'NewStrongPassphrase!34' }
    }, resPassword);
    expect(resPassword.statusCode).toBe(200);
    expect(updateUserPassword).toHaveBeenCalledTimes(1);
    expect(verifyJwt(resPassword.body.token).sessionVersion).toBe(1);
  });

  test('verifyPassword rejects over-72-byte passwords', async () => {
    const hash = await hashPassword('ValidPassword123!');
    expect(await verifyPassword('a'.repeat(73), hash)).toBe(false);
  });
});
