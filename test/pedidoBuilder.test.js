const test = require("node:test");
const assert = require("node:assert");
const Inventario = require("../src/inventario/Inventario");
const PedidoBuilder = require("../src/pedidos/PedidoBuilder");
const { PedidoInvalidoError } = require("../src/errores");

test.beforeEach(() => {
  Inventario.reiniciar();
  const inv = Inventario.getInstance();
  inv.agregarProducto({ codigo: "A", nombre: "Producto A", precio: 1000, stock: 50 });
  inv.agregarProducto({ codigo: "B", nombre: "Producto B", precio: 2000, stock: 50 });
});

test("Builder: arma un pedido y calcula el subtotal", () => {
  const pedido = new PedidoBuilder().paraCliente("Ana").agregarItem("A", 2).agregarItem("B", 1).build();
  assert.strictEqual(pedido.cliente, "Ana");
  assert.strictEqual(pedido.items.length, 2);
  assert.strictEqual(pedido.subtotal, 4000);
  assert.strictEqual(pedido.total, 4000);
  assert.strictEqual(pedido.estado, "BORRADOR");
});

test("Builder: agregar el mismo producto suma la cantidad", () => {
  const pedido = new PedidoBuilder().paraCliente("Ana").agregarItem("A", 1).agregarItem("A", 2).build();
  assert.strictEqual(pedido.items.length, 1);
  assert.strictEqual(pedido.items[0].cantidad, 3);
});

test("Builder: exige cliente", () => {
  assert.throws(() => new PedidoBuilder().agregarItem("A", 1).build(), PedidoInvalidoError);
});

test("Builder: exige al menos un producto", () => {
  assert.throws(() => new PedidoBuilder().paraCliente("Ana").build(), PedidoInvalidoError);
});

test("Builder: rechaza cantidades inválidas", () => {
  assert.throws(() => new PedidoBuilder().paraCliente("Ana").agregarItem("A", 0), PedidoInvalidoError);
  assert.throws(() => new PedidoBuilder().paraCliente("Ana").agregarItem("A", 1.5), PedidoInvalidoError);
});
