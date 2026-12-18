// Sanity cap for money and price fields (form and engine) of the money and home families.
// It is currency neutral on purpose: every generic calculator offers high
// denomination currencies (IDR, JPY, KRW, VND, COP), where an ordinary car
// or home price is in the hundreds of millions. 1e12 keeps cent precision in
// floating point and stops only absurd input.
export const MONEY_MAX = 1e12;
