# Tiempos

Cronómetro de ciclos y registro de **tiempos inactivos** para líneas de producción. El operador inicia la jornada,
la app cuenta los ciclos y, cada vez que la línea se detiene, pide el motivo y guarda cuánto duró el paro. El
resumen muestra la disponibilidad, los motivos que más tiempo cuestan y la tendencia por día.

**Demo:** https://jhnmr.github.io/Tiempos/ (en *Resumen* puedes cargar 7 días de datos de ejemplo).

![Cronómetro](docs/cronometro.png)

| Resumen | Registro de paros |
| --- | --- |
| ![Resumen](docs/resumen.png) | ![Registro](docs/registro.png) |

| Motivo del paro | En el celular |
| --- | --- |
| ![Motivo](docs/motivo.png) | <img src="docs/movil.png" alt="Vista móvil" width="300"> |

## Qué hace

- **Cronómetro de ciclo** con anillo de progreso: cuenta los ciclos completados solo con el tiempo productivo.
- **Pausas con motivo obligatorio** (y detalle obligatorio si es "Otro"); cada paro queda con inicio, fin, turno,
  producto y línea.
- **Turnos configurables**, incluido uno que cruza la medianoche.
- **Resumen** de hoy, 7 o 30 días: disponibilidad (productivo ÷ total), tiempo productivo e inactivo, ciclos,
  paros por motivo y gráfico por día.
- **Registro** filtrable por motivo y producto, con **exportación a CSV** que Excel abre con tildes.
- **Ajustes**: productos y líneas, motivos, turnos y ciclo por defecto. Copia de seguridad en JSON y restauración.
- Español e inglés. Todo se guarda en el navegador (`localStorage`), sin servidor ni cuentas.

## Tecnologías

React 19 · TypeScript · Vite · Tailwind CSS 4 · Vitest · GitHub Actions · GitHub Pages

La lógica (ciclos, turnos, resumen, CSV) está separada de la interfaz en `src/lib` y tiene pruebas en
`src/lib/time.test.ts`.

## Ejecutar

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # pruebas
npm run build    # sitio estático en dist/
```

Cada cambio en `main` pasa las pruebas y se publica en GitHub Pages.

## Historia

La primera versión era un libro de Excel con macros VBA: un temporizador con botones de Iniciar, Pausar
y Finalizar que anotaba cada paro en una hoja. Esta versión conserva el mismo flujo como aplicación web, con
resumen visual, turnos y productos configurables, y funciona en cualquier dispositivo.

## Licencia

Código privado. Todos los derechos reservados: se puede ver como muestra de trabajo, pero no copiar ni usar sin permiso. Ver [LICENSE](LICENSE).
