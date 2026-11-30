import { formatClp, ticketLabel } from './format';

describe('formatClp', () => {
  it('usa pesos chilenos', () => {
    expect(formatClp(1990)).toBe('$1.990');
    expect(formatClp(250)).toBe('$250');
  });

  it('numera el ticket', () => {
    expect(ticketLabel(7)).toBe('0007');
  });
});
