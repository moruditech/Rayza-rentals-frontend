/** A South African mobile number as +27…, or null when it is not one. */
export function toMobile(value: string): string | null {
  let digits = value.replace(/[\s\-()]/g, '');
  if (digits.startsWith('0')) digits = `+27${digits.slice(1)}`;
  else if (digits.startsWith('27')) digits = `+${digits}`;
  return /^\+27[6-8]\d{8}$/.test(digits) ? digits : null;
}
