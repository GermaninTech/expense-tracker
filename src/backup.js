import { validate } from "./db.js";

// 1250 -> "12,50" (coma decimal, como espera Excel en español)
function plainAmount(cents) {
  const euros = Math.floor(cents / 100);
  const rest = String(cents % 100).padStart(2, "0");
  return `${euros},${rest}`;
}

// Escapa una celda del CSV. Si empieza por = + - @ la neutraliza, para que
// Excel no la ejecute como fórmula (inyección de fórmulas).
function cell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[;"\n\r]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCSV(items) {
  const header = ["Fecha", "Tipo", "Categoría", "Importe", "Nota"].join(";");
  const rows = items.map((t) =>
    [
      t.date,
      t.type === "income" ? "Ingreso" : "Gasto",
      cell(t.category),
      plainAmount(t.amountCents),
      cell(t.note),
    ].join(";")
  );
  // El \uFEFF del principio hace que Excel lea bien las tildes y la ñ
  return "\uFEFF" + [header, ...rows].join("\r\n");
}

export function buildBackup(items) {
  return JSON.stringify(
    {
      app: "expense-tracker",
      version: 1,
      exportedAt: new Date().toISOString(),
      transactions: items.map(({ id, ...rest }) => rest),
    },
    null,
    2
  );
}

// Lee y valida un archivo de copia de seguridad. Lanza un error con el motivo si algo falla.
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es una copia de seguridad válida");
  }
  if (data?.app !== "expense-tracker" || !Array.isArray(data.transactions)) {
    throw new Error("Este archivo no parece una copia de seguridad de esta app");
  }
  return data.transactions.map((t, i) => {
    // Nos quedamos solo con los campos conocidos
    const clean = {
      type: t.type,
      amountCents: t.amountCents,
      category: t.category,
      note: typeof t.note === "string" ? t.note : "",
      date: t.date,
      createdAt: Number.isFinite(t.createdAt) ? t.createdAt : Date.now(),
    };
    try {
      validate(clean);
    } catch (err) {
      throw new Error(`Movimiento ${i + 1}: ${err.message}`);
    }
    return clean;
  });
}