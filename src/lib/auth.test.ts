import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, signToken, verifyToken } from './auth';

describe('Auth Utilities', () => {
  describe('Password Hashing', () => {
    it('should hash a password and verify it correctly', async () => {
      const password = 'my-secret-password';
      const hash = await hashPassword(password);
      
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
      
      const isMatch = await verifyPassword(password, hash);
      expect(isMatch).toBe(true);
      
      const isFalseMatch = await verifyPassword('wrong-password', hash);
      expect(isFalseMatch).toBe(false);
    });
  });

  describe('JWT Tokens', () => {
    it('should sign and verify a JWT token correctly', () => {
      const payload = {
        userId: '123',
        email: 'test@example.com',
        role: 'PATIENT',
        name: 'Test User'
      };
      
      const token = signToken(payload);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      
      const decoded = verifyToken(token);
      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(payload.userId);
      expect(decoded?.email).toBe(payload.email);
      expect(decoded?.role).toBe(payload.role);
      expect(decoded?.name).toBe(payload.name);
    });

    it('should return null for an invalid token', () => {
      const decoded = verifyToken('invalid-token');
      expect(decoded).toBeNull();
    });
  });
});
