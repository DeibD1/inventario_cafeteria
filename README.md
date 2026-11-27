# Cafetería – Gestión de pedidos con patrones de diseño

Backend en **Node.js** (sin dependencias externas) que gestiona el inventario, los pedidos,
los descuentos, la facturación y las notificaciones de una cafetería. Fue desarrollado como
proyecto de aplicación de la asignatura *Patrones de Diseño de Software*.

## Problema que resuelve

Una cafetería pequeña que lleva sus pedidos en cuadernos u hojas de cálculo suele tener errores
de stock, descuentos aplicados de forma inconsistente, facturas manuales y ninguna alerta cuando
un producto se está agotando. Esta aplicación automatiza ese flujo.

## Patrones de diseño aplicados

| Patrón | Dónde se aplica | Para qué |
|---|---|---|
| **Singleton** | `src/inventario/Inventario.js` | Un único inventario compartido por toda la aplicación |
| **Builder** | `src/pedidos/PedidoBuilder.js` | Armar pedidos paso a paso y validarlos antes de crearlos |
| **Strategy** | `src/descuentos/EstrategiasDescuento.js` | Reglas de descuento intercambiables |
| **Observer** | `src/pedidos/Sujeto.js` y `src/observadores/` | Avisar a facturación, notificaciones y alertas de stock |

## Estructura

```
cafeteria-pedidos/
├── package.json
├── README.md
├── src/
│   ├── index.js                      # Demostración con 5 escenarios
│   ├── errores.js                    # Errores propios del dominio
│   ├── inventario/Inventario.js      # Singleton
│   ├── pedidos/
│   │   ├── Pedido.js                 # Contexto del Strategy
│   │   ├── PedidoBuilder.js          # Builder
│   │   ├── Sujeto.js                 # Sujeto base del Observer
│   │   └── ServicioPedidos.js        # Lógica de negocio + sujeto observable
│   ├── descuentos/EstrategiasDescuento.js   # Strategy
│   ├── observadores/                 # Observer: facturación, notificación, stock bajo
│   └── utils/formato.js
└── test/                             # 23 pruebas automáticas
```

## Requisitos

- Node.js **18 o superior** (`node --version`)
- No hace falta `npm install`: el proyecto no usa librerías externas.

## Cómo ejecutarlo

```bash
git clone <URL-DEL-REPOSITORIO>
cd cafeteria-pedidos
npm start        # ejecuta la demostración
npm test         # ejecuta las pruebas automáticas
```

## Cómo extenderlo

- **Nueva regla de descuento:** crear una clase que herede de `EstrategiaDescuento`, implementar
  `calcular(pedido)` y pasarla con `.conDescuento(...)`. No se modifica código existente.
- **Nuevo interesado en los pedidos** (por ejemplo, WhatsApp o un panel de ventas): crear una clase con el
  método `actualizar(evento)` y suscribirla con `servicio.suscribir(...)`.
- **Nuevo dato opcional del pedido:** agregar un método al `PedidoBuilder`.
