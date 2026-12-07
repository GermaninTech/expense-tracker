import { openDB } from "idb";

const DB_NAME = "expense-tracker";
const STORE = "transactions";

let dbPromise;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        const store = db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
        store.createIndex("date", "date");
        store.createIndex("category", "category");
      },
    });
  }
  return dbPromise;
}

// Comprueba los datos antes de guardarlos. Lanza un error con el motivo si algo está mal.
export function validate(t) {
  if (t.type !== "income" && t.type !== "expense") {
    throw new Error("El tipo debe ser ingreso o gasto");
  }
  if (!Number.isInteger(t.amountCents) || t.amountCents <= 0) {
    throw new Error("El importe debe ser mayor que cero");
  }
  if (typeof t.category !== "string" || !t.category.trim()) {
    throw new Error("Elige una categoría");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t.date)) {
    throw new Error("La fecha no es válida");
  }
}

// Los importes se guardan en céntimos (enteros) para evitar errores de decimales: 0.1 + 0.2 !== 0.3
export async function addTransaction({ type, amountCents, category, note = "", date }) {
  const t = { type, amountCents, category: category?.trim(), note: note.trim(), date };
  validate(t);
  const db = await getDB();
  const id = await db.add(STORE, { ...t, createdAt: Date.now() });
  return { ...t, id };
}

export async function getTransactions() {
  const db = await getDB();
  const all = await db.getAll(STORE);
  // Más recientes primero
  return all.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export async function updateTransaction(t) {
  validate(t);
  const db = await getDB();
  await db.put(STORE, t);
}

export async function deleteTransaction(id) {
  const db = await getDB();
  await db.delete(STORE, id);
}

// Los usaremos más adelante para la copia de seguridad
export async function replaceAll(transactions) {
  // Valida todo primero: si algo está mal, no se borra nada
  for (const { id, ...rest } of transactions) validate(rest);

  const db = await getDB();
  const tx = db.transaction(STORE, "readwrite");
  await tx.store.clear();
  for (const { id, ...rest } of transactions) {
    await tx.store.add({ ...rest, createdAt: rest.createdAt ?? Date.now() });
  }
  await tx.done;
}