import { describe, expect, it } from 'vitest';
import { detailsBody, detailsSchema, localMobile } from './schemas';

describe('account', () => {
  it('shows numbers the local way and sends them the international way', () => {
    expect(localMobile('+27821234567')).toBe('082 123 4567');
    expect(detailsBody({ fullName: ' Thandi M ', mobile: '082 123 4567', whatsapp: '' })).toEqual({
      fullName: 'Thandi M',
      mobile: '+27821234567',
      whatsappNumber: null,
    });
    expect(detailsSchema.safeParse({ fullName: 'T', mobile: '1', whatsapp: '' }).success).toBe(
      false,
    );
  });
});
