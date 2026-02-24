const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
const SECRET = process.env.JWT_SECRET || 'default-secret-key-32-characters!';
const KEY = crypto.scryptSync(SECRET, 'civicintel-salt', 32);

/**
 * Encrypt text using AES-256-CBC
 */
function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Decrypt text
 */
function decrypt(encryptedText) {
  const parts = encryptedText.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const cipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  let decrypted = cipher.update(parts[1], 'hex', 'utf8');
  decrypted += cipher.final('utf8');
  return decrypted;
}

/**
 * Generate anonymous tracking token
 */
function generateTrackingToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Hash evidence file (SHA-256)
 */
function hashFile(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

module.exports = { encrypt, decrypt, generateTrackingToken, hashFile };
