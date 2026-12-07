import { useMemo, useState } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { expensesByCategory, monthlyTotals, monthsWithData, monthLabel } from "./stats.js";
import { formatCents } from "./money.js";

const COLORS = ["#2f9e76", "#d9674a", "#e0a82e", "#5b7fd1", "#9b6fc4", "#4fb3bf", "#8a949b"];

export default function Charts({ items }) {
  const [month, setMonth] = useState("all");

  const months = useMemo(() => monthsWithData(items), [items]);
  const byCategory = useMemo(() => expensesByCategory(items, month), [items, month]);
  const monthly = useMemo(
    () => monthlyTotals(items).map((r) => ({ ...r, label: monthLabel(r.month) })),
    [items]
  );

  const total = byCategory.reduce((sum, c) => sum + c.value, 0);

  if (items.length === 0) return null;

  return (
    <>
      <section className="panel">
        <div className="panel-head">
          <h2>Gastos por categoría</h2>
          <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Mes">
            <option value="all">Todos los meses</option>
            {months.map((m) => (
              <option key={m} value={m}>{monthLabel(m)}</option>
            ))}
          </select>
        </div>

        {byCategory.length === 0 ? (
          <p className="muted">No hay gastos en este periodo.</p>
        ) : (
          <div className="pie-wrap">
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="90%" paddingAngle={2}>
                    {byCategory.map((c, i) => (
                      <Cell key={c.name} fill={COLORS[i % COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCents(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="legend">
              {byCategory.map((c, i) => (
                <li key={c.name}>
                  <span className="dot" style={{ background: COLORS[i % COLORS.length] }} />
                  <span>{c.name}</span>
                  <span className="muted">{Math.round((c.value / total) * 100)}%</span>
                  <strong>{formatCents(c.value)}</strong>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Últimos 6 meses</h2>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly}>
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis width={48} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v / 100}`} />
              <Tooltip
                formatter={(v, name) => [formatCents(v), name]}
                cursor={{ fill: "rgba(128,128,128,0.12)" }}
              />
              <Bar dataKey="income" name="Ingresos" fill="#2f9e76" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Gastos" fill="#d9674a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}