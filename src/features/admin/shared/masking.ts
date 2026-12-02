export function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return "***@***.***";
  const [local, domain] = email.split("@");
  const visible = local.length > 2 ? local.slice(0, 2) : local.slice(0, 1);
  return `${visible}***@${domain}`;
}

export function maskPhone(phone?: string | null): string {
  if (!phone) return "—";
  const cleaned = phone.replace(/[\s-]/g, "");
  if (cleaned.length <= 4) return "****";
  const prefix = cleaned.slice(0, 4);
  const suffix = cleaned.slice(-2);
  return `${prefix} *** **${suffix}`;
}
