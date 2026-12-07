function pad(n) {
  return String(n).padStart(2, "0");
}

// Gastos agrupados por categoría, de mayor a menor. month = "all" o "AAAA-MM".
export function expensesByCategory(items, month = "all") {
  const totals = new Map();
  for (const t of items) {
    if (t.type !== "expense") continue;
    if (month !== "all" && t.date.slice(0, 7) !== month) continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amountCents);
  }
  return [...totals]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

// Los últimos N meses como "AAAA-MM", del más antiguo al más reciente
export function lastMonths(count = 6, now = new Date()) {
  const keys = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  }
  return keys;
}

// Ingresos y gastos por mes (en céntimos), incluidos los meses sin movimientos
export function monthlyTotals(items, count = 6, now = new Date()) {
  const keys = lastMonths(count, now);
  const rows = new Map(keys.map((k) => [k, { month: k, income: 0, expense: 0 }]));
  for (const t of items) {
    const row = rows.get(t.date.slice(0, 7));
    if (row) row[t.type] += t.amountCents;
  }
  return keys.map((k) => rows.get(k));
}

// Meses que tienen movimientos, del más reciente al más antiguo
export function monthsWithData(items) {
  return [...new Set(items.map((t) => t.date.slice(0, 7)))].sort().reverse();
}

export function monthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("es", { month: "short", year: "2-digit" });
}