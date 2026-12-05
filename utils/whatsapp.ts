/**
 * Normalizes a phone number for WhatsApp wa.me links.
 * Ensures the Bangladesh country code (88) is included if the number starts with 0.
 * Strips out non-digit characters (+, spaces, dashes).
 */
export function formatWhatsAppNumber(
  rawNumber?: string | number | null
): string {
  if (!rawNumber) return "8801738435502";
  let clean = String(rawNumber).replace(/\D/g, "");
  if (clean.startsWith("0")) {
    clean = "88" + clean;
  }
  return clean || "8801738435502";
}

/**
 * Builds a valid wa.me URL with optional message text.
 */
export function buildWhatsAppUrl(
  rawNumber?: string | number | null,
  message = ""
): string {
  const clean = formatWhatsAppNumber(rawNumber);
  if (!message) {
    return `https://wa.me/${clean}`;
  }
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
