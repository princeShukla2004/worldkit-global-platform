import crypto from 'crypto';

const SESSION_SECRET = process.env.AUTH_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'member' | 'admin';
  emailVerified: boolean;
  // Modular access tier field: only 'free' is active for initial free launch
  accessTier: 'free';
  preferences: {
    theme: 'dark' | 'light';
    language: 'en' | 'es' | 'fr' | 'de' | 'hi' | 'ja' | 'ar';
    reducedMotion: boolean;
    preferredCurrency: string;
    preferredTimezone: string;
  };
  savedTools: string[];
  bookmarks: string[];
  createdAt: string;
}

interface StoredUser extends UserProfile {
  passwordHash: string;
  passwordSalt: string;
  resetToken?: string;
}

const usersByEmail = new Map<string, StoredUser>();
const usersById = new Map<string, StoredUser>();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

// Seed one generic demo member account (Alex Mercer) with random runtime salt
function ensureDemoUser() {
  const demoEmail = 'alex.mercer@example.com';
  if (usersByEmail.has(demoEmail)) return;
  const salt = crypto.randomBytes(16).toString('hex');
  const demoPass = crypto.randomBytes(16).toString('hex');
  const user: StoredUser = {
    id: 'demo-user-alex-01',
    email: demoEmail,
    fullName: 'Alex Mercer',
    role: 'admin',
    emailVerified: true,
    accessTier: 'free',
    preferences: {
      theme: 'dark',
      language: 'en',
      reducedMotion: false,
      preferredCurrency: 'USD',
      preferredTimezone: 'UTC',
    },
    savedTools: ['world-clock', 'currency-converter', 'json-formatter', 'pdf-merger'],
    bookmarks: ['how-large-language-models-reason-and-where-they-fail'],
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(demoPass, salt),
    passwordSalt: salt,
  };
  usersByEmail.set(demoEmail, user);
  usersById.set(user.id, user);
}

ensureDemoUser();

export function sanitizeUser(u: StoredUser): UserProfile {
  const { passwordHash: _ph, passwordSalt: _ps, resetToken: _rt, ...safe } = u;
  return safe;
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): StoredUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid: string;
      exp: number;
    };
    if (!parsed.uid || parsed.exp < Date.now()) return null;
    return usersById.get(parsed.uid) || null;
  } catch {
    return null;
  }
}

export function registerLocalUser(email: string, password: string, fullName: string) {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('Please enter a valid email address.');
  }
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }
  if (usersByEmail.has(normalized)) {
    throw new Error('An account with this email already exists.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const id = `usr-${crypto.randomUUID()}`;
  const user: StoredUser = {
    id,
    email: normalized,
    fullName: fullName.trim().slice(0, 80) || 'WORLDKIT User',
    role: 'member',
    emailVerified: false,
    accessTier: 'free',
    preferences: {
      theme: 'dark',
      language: 'en',
      reducedMotion: false,
      preferredCurrency: 'USD',
      preferredTimezone: 'UTC',
    },
    savedTools: [],
    bookmarks: [],
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password, salt),
    passwordSalt: salt,
  };
  usersByEmail.set(normalized, user);
  usersById.set(id, user);
  return { user: sanitizeUser(user), token: signSessionToken(id) };
}

export function loginLocalUser(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const user = usersByEmail.get(normalized);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    throw new Error('Invalid email or password.');
  }
  return { user: sanitizeUser(user), token: signSessionToken(user.id) };
}

export function loginDemoMember() {
  ensureDemoUser();
  const user = usersByEmail.get('alex.mercer@example.com')!;
  return { user: sanitizeUser(user), token: signSessionToken(user.id) };
}

export function getUserById(userId: string): StoredUser | undefined {
  return usersById.get(userId);
}

export function updateUserPreferences(
  userId: string,
  prefs: Partial<UserProfile['preferences']> & { fullName?: string },
): UserProfile | null {
  const user = usersById.get(userId);
  if (!user) return null;
  if (prefs.fullName !== undefined) {
    user.fullName = prefs.fullName.trim().slice(0, 80) || user.fullName;
  }
  user.preferences = {
    ...user.preferences,
    ...(prefs.theme ? { theme: prefs.theme } : {}),
    ...(prefs.language ? { language: prefs.language } : {}),
    ...(prefs.reducedMotion !== undefined ? { reducedMotion: Boolean(prefs.reducedMotion) } : {}),
    ...(prefs.preferredCurrency ? { preferredCurrency: prefs.preferredCurrency.slice(0, 3).toUpperCase() } : {}),
    ...(prefs.preferredTimezone ? { preferredTimezone: prefs.preferredTimezone.slice(0, 64) } : {}),
  };
  return sanitizeUser(user);
}

export function toggleUserSavedTool(userId: string, toolSlug: string): string[] | null {
  const user = usersById.get(userId);
  if (!user) return null;
  const idx = user.savedTools.indexOf(toolSlug);
  if (idx >= 0) user.savedTools.splice(idx, 1);
  else user.savedTools.push(toolSlug);
  return [...user.savedTools];
}

export function toggleUserBookmark(userId: string, articleSlug: string): string[] | null {
  const user = usersById.get(userId);
  if (!user) return null;
  const idx = user.bookmarks.indexOf(articleSlug);
  if (idx >= 0) user.bookmarks.splice(idx, 1);
  else user.bookmarks.push(articleSlug);
  return [...user.bookmarks];
}

export function verifyUserEmail(userId: string): UserProfile | null {
  const user = usersById.get(userId);
  if (!user) return null;
  user.emailVerified = true;
  return sanitizeUser(user);
}
