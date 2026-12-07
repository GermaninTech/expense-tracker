const formatter = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function formatCents(cents) {
  return formatter.format(cents / 100);
}

// "12,50" -> 1250. Devuelve null si no es un importe válido.
export function parseAmount(text) {
  const clean = String(text).trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const cents = Math.round(Number(clean) * 100);
  return cents > 0 ? cents : null;
}