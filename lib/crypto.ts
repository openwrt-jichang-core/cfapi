import { createCipherGCM, createDecipherGCM, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY) {
 throw new Error('ENCRYPTION_KEY environment variable is required');
}

export function encrypt(text: string): string {
 const iv = randomBytes(12);
 const cipher = createCipherGCM(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
 let encrypted = cipher.update(text, 'utf8', 'hex');
 encrypted += cipher.final('hex');
 const authTag = cipher.getAuthTag().toString('hex');

 return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export function decrypt(encryptedText: string): string {
 const [iv, authTag, encrypted] = encryptedText.split(':');
 const decipher = createDecipherGCM(
   ALGORITHM,
   Buffer.from(ENCRYPTION_KEY, 'hex'),
   Buffer.from(iv, 'hex')
 );
 decipher.setAuthTag(Buffer.from(authTag, 'hex'));
 let decrypted = decipher.update(encrypted, 'hex', 'utf8');
 decrypted += decipher.final('utf8');

 return decrypted;
}