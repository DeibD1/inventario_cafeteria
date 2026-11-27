const test = require("node:test");
const assert = require("node:assert");
const Inventario = require("../src/inventario/Inventario");
const { StockInsuficienteError, ProductoNoEncontradoError } = require("../src/errores");

test.beforeEach(() => {
  Inventario.reiniciar();
  Inventario.getInstance().agregarProducto({ codigo: "A", nombre: "Producto A", precio: 1000, stock: 5, umbral: 2 });
});

test("Singleton: siempre se obtiene la misma instancia", () => {
  assert.strictEqual(Inventario.getInstance(), Inventario.getInstance());
  assert.strictEqual(new Inventario(), Inventario.getInstance());
});

test("Descontar reduce el stock", () => {
  const inv = Inventario.getInstance();
  inv.descontar("A", 3);
  assert.strictEqual(inv.obtener("A").stock, 2);
});

test("No permite descontar más de lo disponible", () => {
  assert.throws(() => Inventario.getInstance().descontar("A", 9), StockInsuficienteError);
});

test("Un producto inexistente lanza error", () => {
  assert.throws(() => Inventario.getInstance().obtener("Z"), ProductoNoEncontradoError);
});

test("Detecta stock bajo según el umbral", () => {
  const inv = Inventario.getInstance();
  assert.strictEqual(inv.stockBajo("A"), false);
  inv.descontar("A", 3);
  assert.strictEqual(inv.stockBajo("A"), true);
});
