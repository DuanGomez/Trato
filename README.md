# Trato

CRM para equipos comerciales pequeños: agencias, estudios y negocios de servicios que hoy llevan sus ventas en WhatsApp y en una hoja de cálculo.

**Demo:** https://trato-crm.pages.dev · también en https://duangomez.github.io/Trato/

![Hoy](docs/hoy.png)

## Qué resuelve

Un equipo de tres personas no necesita Salesforce. Necesita saber **qué tiene que hacer hoy**, **qué negocio se está enfriando** y **si va a llegar a la meta del mes**. Trato está pensado alrededor de esas tres preguntas.

- **Hoy**: pendientes del día (con los vencidos arriba), avance de la meta del mes y qué negocio la completaría, negocios sin movimiento hace más de 10 días y lo último que movió el equipo.
- **Embudo**: tablero por etapas con arrastrar y soltar, filtros (míos, estancados), total abierto, pronóstico ponderado por probabilidad y ganado del mes.
- **Ficha del negocio**: cambio de etapa en un clic, aviso cuando lleva días quieto, contacto con llamada / WhatsApp / correo directos, registro de actividad con próximo paso agendado e historial completo.
- **Contactos**: búsqueda sin tildes, negocio abierto y total ganado por cliente.
- **Reportes**: ganado por mes, conversión por etapa, tasa de cierre, ticket promedio y desempeño de cada persona del equipo.
- Funciona en el celular: barra inferior, embudo deslizable y paneles tipo hoja.

| Embudo | Ficha del negocio |
|---|---|
| ![Embudo](docs/embudo.png) | ![Ficha](docs/negocio.png) |

| Reportes | Celular |
|---|---|
| ![Reportes](docs/reportes.png) | <img src="docs/movil.png" width="260" alt="Vista móvil" /> |

## Stack

- React 19 + TypeScript estricto + Vite
- Estado con `useReducer` + Context, persistido en `localStorage`
- Router por hash, sin dependencias
- Vitest para la lógica de negocio (pronóstico, conversión, estancados, metas, reducer)
- GitHub Actions: pruebas, build y despliegue a GitHub Pages en cada push a `main`

La lógica vive en `src/dominio` y no depende de React, así que se prueba sola. Los datos de demostración (`src/datos/semilla.ts`) se generan con fechas relativas al día de hoy, de modo que la demo siempre se ve viva; el botón de reiniciar (abajo en la barra lateral) vuelve al estado inicial.

## Correr local

```bash
npm install
npm run dev      # http://localhost:5173/Trato/
npm test
npm run build
```

Para desplegar en la raíz de un dominio: `BASE_PATH=/ npm run build`.

---

Hecho por [Duan Gómez](https://github.com/duangomez).
