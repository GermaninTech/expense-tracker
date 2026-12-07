# Gestor de gastos

App instalable (PWA) para llevar tus ingresos y gastos. Funciona sin conexión y los datos se guardan en tu propio dispositivo, sin servidor ni cuentas.

![Captura](docs/captura.png)

## Qué hace
- Registro de ingresos y gastos con categorías, fecha y nota
- Resumen de ingresos, gastos y balance
- Gráfico de gastos por categoría, con selector de mes
- Gráfico de ingresos y gastos de los últimos 6 meses
- Exportación a CSV, listo para abrir en Excel
- Copia de seguridad y restauración en un archivo JSON, para pasar los datos entre dispositivos
- Instalable en móvil y PC, con modo oscuro automático

## Tecnologías
React, Vite, Recharts, IndexedDB (con `idb`) y `vite-plugin-pwa`.

## Cómo ejecutarlo
Necesitas Node 18 o superior.

```bash
git clone https://github.com/TU_USUARIO/expense-tracker.git
cd expense-tracker
npm install
npm run dev
```

Para probar la versión instalable (el service worker solo funciona en producción):

```bash
npm run build
npm run preview
```

## Decisiones de diseño
- **Offline-first:** todo vive en IndexedDB, así la app no depende de internet ni de un servidor.
- **Importes en céntimos:** se guardan como enteros para evitar errores de decimales (`0,1 + 0,2`).
- **Validación en dos capas:** el formulario da mensajes claros y la capa de datos rechaza lo inválido.
- **Restauración segura:** la copia se valida entera antes de borrar nada.
- **CSV seguro:** las celdas que empiezan por `=`, `+`, `-` o `@` se neutralizan para evitar inyección de fórmulas en Excel.

## Limitaciones
Los datos no se sincronizan entre dispositivos. Para moverlos se usa la copia de seguridad. Si se borran los datos del navegador, se pierden, por eso conviene hacer copias.

## Licencia
MIT