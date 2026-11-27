const Inventario = require("./inventario/Inventario");
const PedidoBuilder = require("./pedidos/PedidoBuilder");
const ServicioPedidos = require("./pedidos/ServicioPedidos");
const ObservadorFacturacion = require("./observadores/ObservadorFacturacion");
const ObservadorNotificacion = require("./observadores/ObservadorNotificacion");
const ObservadorStockBajo = require("./observadores/ObservadorStockBajo");
const { DescuentoClienteFrecuente, DescuentoPorVolumen } = require("./descuentos/EstrategiasDescuento");
const { moneda } = require("./utils/formato");

function titulo(texto) {
  console.log("\n=== " + texto + " ===");
}

function intentar(descripcion, accion) {
  try {
    accion();
  } catch (error) {
    console.log("[ERROR] " + descripcion + ": " + error.message);
  }
}

// ---------- Preparación (Singleton: un único inventario) ----------
const inventario = Inventario.getInstance();
inventario.agregarProducto({ codigo: "CAF01", nombre: "Café americano", precio: 3500, stock: 20 });
inventario.agregarProducto({ codigo: "CAP02", nombre: "Capuchino", precio: 5500, stock: 12 });
inventario.agregarProducto({ codigo: "PAN03", nombre: "Pan de queso", precio: 2500, stock: 8, umbral: 4 });
inventario.agregarProducto({ codigo: "TOR04", nombre: "Torta de chocolate", precio: 7000, stock: 3, umbral: 2 });

// ---------- Observer: se suscriben los interesados ----------
const servicio = new ServicioPedidos();
const facturacion = new ObservadorFacturacion();
const notificacion = new ObservadorNotificacion();
const alertaStock = new ObservadorStockBajo();
servicio.suscribir(facturacion);
servicio.suscribir(notificacion);
servicio.suscribir(alertaStock);

// ---------- Escenario 1: cliente frecuente ----------
titulo("Escenario 1: cliente frecuente (Builder + Strategy + Observer)");
const pedido1 = new PedidoBuilder()
  .paraCliente("Ana Rojas", "ana@correo.com")
  .agregarItem("CAP02", 2)
  .agregarItem("PAN03", 1)
  .conDescuento(new DescuentoClienteFrecuente(10))
  .build();
servicio.confirmar(pedido1);
console.log("Subtotal: " + moneda(pedido1.subtotal) + " | Descuento (" + pedido1.estrategiaDescuento.nombre + "): " + moneda(pedido1.descuento) + " | Total: " + moneda(pedido1.total));

// ---------- Escenario 2: descuento por volumen ----------
titulo("Escenario 2: compra grande con descuento por volumen");
const pedido2 = new PedidoBuilder()
  .paraCliente("Carlos Mena")
  .agregarItem("CAF01", 4)
  .agregarItem("PAN03", 3)
  .conDescuento(new DescuentoPorVolumen(5, 12))
  .build();
servicio.confirmar(pedido2);
console.log("Subtotal: " + moneda(pedido2.subtotal) + " | Descuento (" + pedido2.estrategiaDescuento.nombre + "): " + moneda(pedido2.descuento) + " | Total: " + moneda(pedido2.total));

// ---------- Escenario 3: errores controlados ----------
titulo("Escenario 3: validaciones y errores");
intentar("Pedido sin productos", () => new PedidoBuilder().paraCliente("Marta").build());
intentar("Producto inexistente", () => new PedidoBuilder().paraCliente("Marta").agregarItem("XXX99", 1));
intentar("Stock insuficiente", () => {
  const grande = new PedidoBuilder().paraCliente("Jorge").agregarItem("TOR04", 10).build();
  servicio.confirmar(grande);
});

// ---------- Escenario 4: cancelación ----------
titulo("Escenario 4: cancelación de un pedido");
console.log("Stock de capuchino antes: " + inventario.obtener("CAP02").stock);
servicio.cancelar(pedido1);
console.log("Stock de capuchino después: " + inventario.obtener("CAP02").stock);

// ---------- Escenario 5: un observador se da de baja ----------
titulo("Escenario 5: el servicio de notificaciones se da de baja");
servicio.darDeBaja(notificacion);
const pedido3 = new PedidoBuilder().paraCliente("Lucía Paz").agregarItem("CAF01", 1).build();
servicio.confirmar(pedido3);

// ---------- Resumen ----------
titulo("Resumen");
console.log("Facturas emitidas: " + facturacion.facturas.length + " (anuladas: " + facturacion.facturas.filter(f => f.anulada).length + ")");
inventario.listar().forEach(p => console.log("  " + p.nombre + ": " + p.stock + " unidades"));
