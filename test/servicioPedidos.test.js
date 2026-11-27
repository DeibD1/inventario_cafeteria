const test = require("node:test");
const assert = require("node:assert");
const Inventario = require("../src/inventario/Inventario");
const PedidoBuilder = require("../src/pedidos/PedidoBuilder");
const ServicioPedidos = require("../src/pedidos/ServicioPedidos");
const ObservadorFacturacion = require("../src/observadores/ObservadorFacturacion");
const ObservadorNotificacion = require("../src/observadores/ObservadorNotificacion");
const ObservadorStockBajo = require("../src/observadores/ObservadorStockBajo");
const { DescuentoClienteFrecuente } = require("../src/descuentos/EstrategiasDescuento");
const { StockInsuficienteError, PedidoInvalidoError } = require("../src/errores");

const silencio = () => {};
let servicio, facturacion, notificacion, alertas;

test.beforeEach(() => {
  Inventario.reiniciar();
  const inv = Inventario.getInstance();
  inv.agregarProducto({ codigo: "A", nombre: "Producto A", precio: 1000, stock: 10, umbral: 3 });
  servicio = new ServicioPedidos();
  facturacion = new ObservadorFacturacion(silencio);
  notificacion = new ObservadorNotificacion(silencio);
  alertas = new ObservadorStockBajo(silencio);
  servicio.suscribir(facturacion);
  servicio.suscribir(notificacion);
  servicio.suscribir(alertas);
});

function nuevoPedido(unidades) {
  return new PedidoBuilder().paraCliente("Ana").agregarItem("A", unidades).build();
}

test("Confirmar descuenta stock y cambia el estado", () => {
  const pedido = servicio.confirmar(nuevoPedido(4));
  assert.strictEqual(pedido.estado, "CONFIRMADO");
  assert.strictEqual(Inventario.getInstance().obtener("A").stock, 6);
});

test("Confirmar aplica la estrategia de descuento", () => {
  const pedido = new PedidoBuilder().paraCliente("Ana").agregarItem("A", 5)
    .conDescuento(new DescuentoClienteFrecuente(10)).build();
  servicio.confirmar(pedido);
  assert.strictEqual(pedido.total, 4500);
});

test("Observer: confirmar notifica a facturación y notificaciones", () => {
  servicio.confirmar(nuevoPedido(2));
  assert.strictEqual(facturacion.facturas.length, 1);
  assert.strictEqual(notificacion.mensajes.length, 1);
});

test("Observer: alerta de stock bajo cuando se pasa del umbral", () => {
  servicio.confirmar(nuevoPedido(8));
  assert.strictEqual(alertas.alertas.length, 1);
});

test("Observer: un observador dado de baja ya no recibe avisos", () => {
  servicio.darDeBaja(notificacion);
  servicio.confirmar(nuevoPedido(1));
  assert.strictEqual(notificacion.mensajes.length, 0);
  assert.strictEqual(facturacion.facturas.length, 1);
});

test("No confirma si no hay stock y no modifica el inventario", () => {
  assert.throws(() => servicio.confirmar(nuevoPedido(11)), StockInsuficienteError);
  assert.strictEqual(Inventario.getInstance().obtener("A").stock, 10);
  assert.strictEqual(facturacion.facturas.length, 0);
});

test("No se puede confirmar dos veces el mismo pedido", () => {
  const pedido = servicio.confirmar(nuevoPedido(1));
  assert.throws(() => servicio.confirmar(pedido), PedidoInvalidoError);
});

test("Cancelar repone el stock y anula la factura", () => {
  const pedido = servicio.confirmar(nuevoPedido(4));
  servicio.cancelar(pedido);
  assert.strictEqual(pedido.estado, "CANCELADO");
  assert.strictEqual(Inventario.getInstance().obtener("A").stock, 10);
  assert.strictEqual(facturacion.facturas[0].anulada, true);
});

test("Solo se cancelan pedidos confirmados", () => {
  assert.throws(() => servicio.cancelar(nuevoPedido(1)), PedidoInvalidoError);
});
