/**
 * Host & User-Scoped Key-Value Storage Utilities
 * Provides isolated persistent storage for authenticated users keyed strictly
 * by resolved host namespace and canonical unique user ID (never passwords or mutable names).
 */

const STORAGE_PREFIX = 'eken_kv_v1';
const LEGACY_SHARED_KEYS = ['eken_v3_cart', 'eken_v3_wishlist'];

/**
 * Resolve current host identifier safely across browser and SSR/Node environments.
 * @returns {string}
 */
export function getHost() {
  if (typeof window !== 'undefined' && window.location && window.location.host) {
    return window.location.host.toLowerCase();
  }
  return 'localhost';
}

/**
 * Extract canonical immutable user ID from authenticated user object.
 * Returns null if unauthenticated or invalid.
 * @param {object|null|undefined} user
 * @returns {string|null}
 */
export function getId(user) {
  if (!user || typeof user.id !== 'string') return null;
  const trimmed = user.id.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Construct deterministic host- and user-scoped storage key.
 * @param {string} userId
 * @param {string} key
 * @returns {string}
 */
export function buildUserKey(userId, key) {
  return `${STORAGE_PREFIX}::${getHost()}::${userId}::${key}`;
}

/**
 * Retrieve persisted JSON value for a specific authenticated user ID and key.
 * @param {string|null} userId
 * @param {string} key
 * @param {*} fallbackValue
 * @returns {*}
 */
export function getValue(userId, key, fallbackValue = null) {
  if (!userId || typeof userId !== 'string' || typeof window === 'undefined') {
    return fallbackValue;
  }
  try {
    const scopedKey = buildUserKey(userId, key);
    const raw = window.localStorage.getItem(scopedKey);
    if (raw === null) return fallbackValue;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to read user storage key "${key}":`, err);
    return fallbackValue;
  }
}

/**
 * Persist JSON value for a specific authenticated user ID and key.
 * Refuses writes if userId is absent so unauthenticated state never leaks.
 * @param {string|null} userId
 * @param {string} key
 * @param {*} value
 * @returns {boolean}
 */
export function setValue(userId, key, value) {
  if (!userId || typeof userId !== 'string' || typeof window === 'undefined') {
    return false;
  }
  try {
    const scopedKey = buildUserKey(userId, key);
    window.localStorage.setItem(scopedKey, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Failed to persist user storage key "${key}":`, err);
    return false;
  }
}

/**
 * Remove a specific key for a specific user ID.
 * @param {string|null} userId
 * @param {string} key
 */
export function removeValue(userId, key) {
  if (!userId || typeof userId !== 'string' || typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(buildUserKey(userId, key));
  } catch {
    // ignore storage errors
  }
}

/**
 * Permanently clear all user-scoped records for an account (used on account deletion).
 * Note: Normal sign-out MUST NOT call this so saved cart/wishlist persist for next login.
 * @param {string|null} userId
 */
export function clearUserStorage(userId) {
  if (!userId || typeof userId !== 'string' || typeof window === 'undefined') {
    return;
  }
  removeValue(userId, 'cart');
  removeValue(userId, 'wishlist');
}

/**
 * Remove legacy unscoped cart/wishlist storage keys to prevent cross-user or logged-out data leaks.
 */
export function clearLegacySharedStorage() {
  if (typeof window === 'undefined') return;
  try {
    LEGACY_SHARED_KEYS.forEach((legacyKey) => {
      window.localStorage.removeItem(legacyKey);
    });
  } catch {
    // ignore storage errors
  }
}
