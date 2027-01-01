/** "+27821234567" as it is written locally: "082 123 4567". Anything else is left as it is. */
export function localMobile(mobile: string): string {
  const parts = /^\+27(\d{2})(\d{3})(\d{4})$/.exec(mobile);
  return parts ? `0${parts[1]} ${parts[2]} ${parts[3]}` : mobile;
}

/** A South African mobile number as +27…, or null when it is not one. */
export function toMobile(value: string): string | null {
  let digits = value.replace(/[\s\-()]/g, '');
  if (digits.startsWith('0')) digits = `+27${digits.slice(1)}`;
  else if (digits.startsWith('27')) digits = `+${digits}`;
  return /^\+27[6-8]\d{8}$/.test(digits) ? digits : null;
}
