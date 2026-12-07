import { useEffect, useMemo, useState } from "react";
import { addTransaction, getTransactions, deleteTransaction } from "./db.js";
import { CATEGORIES } from "./categories.js";
import { formatCents, parseAmount } from "./money.js";
import Charts from "./Charts.jsx";
import DataTools from "./DataTools.jsx";

// Fecha de hoy en hora local, formato AAAA-MM-DD
function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setItems(await getTransactions());
  }

  useEffect(() => {
    load();
  }, []);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of items) {
      if (t.type === "income") income += t.amountCents;
      else expense += t.amountCents;
    }
    return { income, expense, balance: income - expense };
  }, [items]);

  function changeType(newType) {
    setType(newType);
    setCategory(CATEGORIES[newType][0]);
  }

  async function onSubmit(e) {
    e.preventDefault();
    const amountCents = parseAmount(amount);
    if (amountCents === null) {
      setError("Escribe un importe mayor que cero, por ejemplo 12,50");
      return;
    }
    try {
      await addTransaction({ type, amountCents, category, note, date });
      setAmount("");
      setNote("");
      setError("");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function onDelete(t) {
    if (!window.confirm(`¿Borrar "${t.category}" de ${formatCents(t.amountCents)}?`)) return;
    await deleteTransaction(t.id);
    await load();
  }

  return (
    <main className="app">
      <h1>Gestor de gastos</h1>

      <section className="summary" aria-label="Resumen">
        <div>
          <span className="label">Ingresos</span>
          <strong className="income">{formatCents(summary.income)}</strong>
        </div>
        <div>
          <span className="label">Gastos</span>
          <strong className="expense">{formatCents(summary.expense)}</strong>
        </div>
        <div>
          <span className="label">Balance</span>
          <strong className={summary.balance < 0 ? "expense" : ""}>{formatCents(summary.balance)}</strong>
        </div>
      </section>

      <form className="panel form" onSubmit={onSubmit}>
        <h2>Nuevo movimiento</h2>

        <div className="toggle" role="radiogroup" aria-label="Tipo de movimiento">
          <label className={type === "expense" ? "on" : ""}>
            <input type="radio" name="type" checked={type === "expense"} onChange={() => changeType("expense")} />
            Gasto
          </label>
          <label className={type === "income" ? "on" : ""}>
            <input type="radio" name="type" checked={type === "income"} onChange={() => changeType("income")} />
            Ingreso
          </label>
        </div>

        <div className="row">
          <label>
            Importe (€)
            <input
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <label>
            Fecha
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
        </div>

        <label>
          Categoría
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES[type].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <label>
          Nota (opcional)
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ej: compra semanal" />
        </label>

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary">Guardar</button>
      </form>

      <Charts items={items} />
      <section className="panel">
        <h2>Movimientos</h2>
        {items.length === 0 && <p className="muted">Aún no hay movimientos. Añade el primero arriba.</p>}
        <ul className="list">
          {items.map((t) => (
            <li key={t.id}>
              <div>
                <strong>{t.category}</strong>
                <span className="muted">
                  {t.date}
                  {t.note ? ` · ${t.note}` : ""}
                </span>
              </div>
              <span className={t.type === "income" ? "income" : "expense"}>
                {t.type === "income" ? "+" : "−"}
                {formatCents(t.amountCents)}
              </span>
              <button className="link" onClick={() => onDelete(t)} aria-label={`Borrar ${t.category}`}>
                Borrar
              </button>
            </li>
          ))}
        </ul>
      </section>
      <DataTools items={items} onRestored={load} />
    </main>
  );
}