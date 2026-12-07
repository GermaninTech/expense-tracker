import { useState } from "react";
import { toCSV, buildBackup, parseBackup } from "./backup.js";
import { replaceAll } from "./db.js";

const MAX_BYTES = 5 * 1024 * 1024;

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function DataTools({ items, onRestored }) {
  const [message, setMessage] = useState({ text: "", error: false });
  const stamp = new Date().toISOString().slice(0, 10);

  function exportCSV() {
    downloadFile(`gastos-${stamp}.csv`, toCSV(items), "text/csv;charset=utf-8");
    setMessage({ text: "CSV descargado", error: false });
  }

  function exportBackup() {
    downloadFile(`gastos-copia-${stamp}.json`, buildBackup(items), "application/json");
    setMessage({ text: "Copia de seguridad descargada. Guárdala en un sitio seguro.", error: false });
  }

  async function restore(e) {
    const file = e.target.files[0];
    e.target.value = ""; // permite elegir el mismo archivo otra vez
    if (!file) return;

    try {
      if (file.size > MAX_BYTES) throw new Error("El archivo es demasiado grande");
      const transactions = parseBackup(await file.text());
      const ok = window.confirm(
        `Se van a reemplazar los ${items.length} movimientos actuales por los ${transactions.length} de la copia. ¿Continuar?`
      );
      if (!ok) return;
      await replaceAll(transactions);
      await onRestored();
      setMessage({ text: `Restaurados ${transactions.length} movimientos`, error: false });
    } catch (err) {
      setMessage({ text: err.message, error: true });
    }
  }

  return (
    <section className="panel">
      <h2>Tus datos</h2>
      <p className="muted">
        Los datos están solo en este dispositivo. Haz copias de seguridad de vez en cuando, y úsalas para pasar tus datos de un dispositivo a otro.
      </p>
      <div className="actions">
        <button type="button" className="secondary" onClick={exportCSV} disabled={items.length === 0}>
          Exportar CSV
        </button>
        <button type="button" className="secondary" onClick={exportBackup} disabled={items.length === 0}>
          Copia de seguridad
        </button>
        <label className="secondary file">
          Restaurar copia
          <input type="file" accept=".json,application/json" onChange={restore} />
        </label>
      </div>
      {message.text && (
        <p className={message.error ? "error" : "muted"} role="status">
          {message.text}
        </p>
      )}
    </section>
  );
}