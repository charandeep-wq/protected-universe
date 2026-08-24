import { hash, verify } from '@node-rs/argon2';
import crypto from 'crypto';

/**
 * Modern secure password hashing using Argon2id with salt.
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    return await hash(password, {
      memoryCost: 19456, // 19MB
      timeCost: 2,
      outputLen: 32,
      parallelism: 1,
    });
  } catch {
    // Standard secure fallback using crypto.scrypt if native binary is unavailable
    return new Promise((resolve, reject) => {
      const salt = crypto.randomBytes(16).toString('hex');
      crypto.scrypt(password, salt, 64, (err, derivedKey) => {
        if (err) reject(err);
        resolve(`scrypt:${salt}:${derivedKey.toString('hex')}`);
      });
    });
  }
}

/**
 * Verifies a password against an Argon2id or scrypt hash string.
 */
export async function verifyPassword(password: string, hashString: string): Promise<boolean> {
  try {
    if (hashString.startsWith('scrypt:')) {
      const [, salt, key] = hashString.split(':');
      return new Promise((resolve) => {
        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
          if (err) resolve(false);
          const keyBuffer = Buffer.from(key, 'hex');
          resolve(crypto.timingSafeEqual(derivedKey, keyBuffer));
        });
      });
    }
    return await verify(hashString, password);
  } catch {
    return false;
  }
}
