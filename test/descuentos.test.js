const test = require("node:test");
const assert = require("node:assert");
const Inventario = require("../src/inventario/Inventario");
const PedidoBuilder = require("../src/pedidos/PedidoBuilder");
const {
  SinDescuento,
  DescuentoClienteFrecuente,
  DescuentoPorVolumen
} = require("../src/descuentos/EstrategiasDescuento");

test.beforeEach(() => {
  Inventario.reiniciar();
  Inventario.getInstance().agregarProducto({ codigo: "A", nombre: "Producto A", precio: 1000, stock: 100 });
});

function pedidoCon(unidades, estrategia) {
  return new PedidoBuilder().paraCliente("Ana").agregarItem("A", unidades).conDescuento(estrategia).build();
}

test("Strategy: sin descuento no cambia el total", () => {
  assert.strictEqual(pedidoCon(3, new SinDescuento()).total, 3000);
});

test("Strategy: cliente frecuente aplica 10 %", () => {
  const pedido = pedidoCon(10, new DescuentoClienteFrecuente(10));
  assert.strictEqual(pedido.descuento, 1000);
  assert.strictEqual(pedido.total, 9000);
});

test("Strategy: volumen solo aplica desde el mínimo de unidades", () => {
  assert.strictEqual(pedidoCon(4, new DescuentoPorVolumen(5, 12)).descuento, 0);
  assert.strictEqual(pedidoCon(5, new DescuentoPorVolumen(5, 12)).descuento, 600);
});

test("Strategy: se puede cambiar la estrategia y recalcular", () => {
  const pedido = pedidoCon(10, new SinDescuento());
  assert.strictEqual(pedido.total, 10000);
  pedido.estrategiaDescuento = new DescuentoClienteFrecuente(20);
  pedido.calcularTotales();
  assert.strictEqual(pedido.total, 8000);
});
