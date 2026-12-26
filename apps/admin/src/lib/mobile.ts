/** "+27821234567" as it is written locally: "082 123 4567". Anything else is left as it is. */
export function localMobile(mobile: string): string {
  const parts = /^\+27(\d{2})(\d{3})(\d{4})$/.exec(mobile);
  return parts ? `0${parts[1]} ${parts[2]} ${parts[3]}` : mobile;
}
