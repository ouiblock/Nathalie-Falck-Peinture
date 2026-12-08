import { describe, expect, it } from 'vitest';
import { canTransitionOrderStatus } from '@/lib/schemas';

describe('Order status transitions', () => {
  it('allows valid forward lifecycle transitions', () => {
    expect(canTransitionOrderStatus('awaiting_transfer', 'paid')).toBe(true);
    expect(canTransitionOrderStatus('paid', 'preparing')).toBe(true);
    expect(canTransitionOrderStatus('preparing', 'shipped')).toBe(true);
    expect(canTransitionOrderStatus('shipped', 'delivered')).toBe(true);
    expect(canTransitionOrderStatus('delivered', 'completed')).toBe(true);
  });

  it('blocks invalid transitions from cancelled or backward', () => {
    expect(canTransitionOrderStatus('cancelled', 'paid')).toBe(false);
    expect(canTransitionOrderStatus('completed', 'preparing')).toBe(false);
    expect(canTransitionOrderStatus('awaiting_transfer', 'shipped')).toBe(false);
  });
});
