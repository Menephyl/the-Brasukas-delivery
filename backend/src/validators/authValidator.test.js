import { describe, it, expect } from 'vitest';
import { validateRegister, validateLogin } from './authValidator.js';

describe('authValidator', () => {
  describe('validateRegister', () => {
    it('rejeita body vazio ou inválido', () => {
      expect(validateRegister(null).valid).toBe(false);
      expect(validateRegister(undefined).valid).toBe(false);
      expect(validateRegister({}).valid).toBe(false);
    });

    it('exige nome, email e senha', () => {
      expect(validateRegister({ email: 'a@b.com', password: '123456' }).valid).toBe(false);
      expect(validateRegister({ name: 'João', password: '123456' }).valid).toBe(false);
      expect(validateRegister({ name: 'João', email: 'a@b.com' }).valid).toBe(false);
    });

    it('aceita registro válido com role user', () => {
      const r = validateRegister({
        name: 'Maria',
        email: 'maria@email.com',
        password: 'senha123',
      });
      expect(r.valid).toBe(true);
      expect(r.data.name).toBe('Maria');
      expect(r.data.email).toBe('maria@email.com');
      expect(r.data.role).toBe('user');
    });

    it('aceita role store_owner e delivery_person', () => {
      expect(validateRegister({ name: 'A', email: 'a@b.com', password: '123456', role: 'store_owner' }).valid).toBe(true);
      expect(validateRegister({ name: 'A', email: 'a@b.com', password: '123456', role: 'delivery_person' }).valid).toBe(true);
    });

    it('rejeita senha curta', () => {
      const r = validateRegister({ name: 'A', email: 'a@b.com', password: '12345' });
      expect(r.valid).toBe(false);
      expect(r.message).toMatch(/mínimo/);
    });

    it('rejeita email inválido', () => {
      const r = validateRegister({ name: 'A', email: 'invalido', password: '123456' });
      expect(r.valid).toBe(false);
    });
  });

  describe('validateLogin', () => {
    it('rejeita body vazio', () => {
      expect(validateLogin(null).valid).toBe(false);
      expect(validateLogin({}).valid).toBe(false);
    });

    it('exige email e senha', () => {
      expect(validateLogin({ password: '123456' }).valid).toBe(false);
      expect(validateLogin({ email: 'a@b.com' }).valid).toBe(false);
    });

    it('aceita login válido', () => {
      const r = validateLogin({ email: 'user@email.com', password: 'senha123' });
      expect(r.valid).toBe(true);
      expect(r.data.email).toBe('user@email.com');
      expect(r.data.password).toBe('senha123');
    });
  });
});
