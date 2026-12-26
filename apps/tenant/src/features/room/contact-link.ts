/** Only these two kinds of address are ever opened from the API's reply. */
export function readContactUrl(url: string): { kind: 'call' | 'whatsapp'; url: string } | null {
  if (/^tel:\+?\d+$/.test(url)) return { kind: 'call', url };
  if (url.startsWith('https://wa.me/')) return { kind: 'whatsapp', url };
  return null;
}

/** "tel:+27820000105" as "082 000 0105". */
export function phoneText(url: string): string {
  const number = url.replace(/^tel:/, '').replace(/^\+27/, '0');
  return number.replace(/^(0\d{2})(\d{3})(\d{4})$/, '$1 $2 $3');
}

export function retryText(seconds: number | undefined): string {
  if (!seconds || seconds < 1) return '';
  const minutes = Math.ceil(seconds / 60);
  return ` Try again in ${minutes === 1 ? '1 minute' : `${minutes} minutes`}.`;
}
