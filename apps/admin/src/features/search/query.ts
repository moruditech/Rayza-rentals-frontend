/** A full email, a full mobile number, or at least 3 letters of a name. */
export function canSearch(value: string): boolean {
  const text = value.trim();
  if (text.includes('@')) return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text);
  if (/^[\d\s+()-]+$/.test(text)) return text.replace(/\D/g, '').length >= 9;
  return text.replace(/[^\p{L}]/gu, '').length >= 3;
}
