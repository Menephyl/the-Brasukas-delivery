import { describe, it, expect } from 'vitest';
import { validatePostOrder } from './orderValidator.js';

describe('orderValidator', () => {
  describe('validatePostOrder', () => {
    it('aceita body vazio ou sem deliveryAddress', () => {
      expect(validatePostOrder(null).valid).toBe(true);
      expect(validatePostOrder(undefined).valid).toBe(true);
      expect(validatePostOrder({}).valid).toBe(true);
      expect(validatePostOrder({ deliveryAddress: null }).valid).toBe(true);
      expect(validatePostOrder({ deliveryAddress: undefined }).valid).toBe(true);
    });

    it('rejeita deliveryAddress que não seja objeto', () => {
      expect(validatePostOrder({ deliveryAddress: 'rua' }).valid).toBe(false);
      expect(validatePostOrder({ deliveryAddress: 123 }).valid).toBe(false);
      expect(validatePostOrder({ deliveryAddress: [] }).valid).toBe(false);
    });

    it('aceita deliveryAddress objeto e retorna data com deliveryAddress sanitizado', () => {
      const r = validatePostOrder({ deliveryAddress: { street: 'Rua A', number: '10' } });
      expect(r.valid).toBe(true);
      expect(r.data.deliveryAddress).toBeDefined();
      expect(r.data.deliveryAddress.street).toBe('Rua A');
      expect(r.data.deliveryAddress.number).toBe('10');
    });
  });
});
