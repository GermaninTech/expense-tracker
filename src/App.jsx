import { useEffect, useState } from "react";

export default function App() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return (
    <main>
      <h1>Gestor de gastos</h1>
      <p>{online ? "Con conexión" : "Sin conexión: la app sigue funcionando"}</p>
    </main>
  );
}