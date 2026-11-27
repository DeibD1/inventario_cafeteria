const { ProductoNoEncontradoError, StockInsuficienteError } = require("../errores");

/**
 * PATRÓN SINGLETON
 * Solo puede existir un inventario en toda la aplicación, de modo que
 * el builder, el servicio de pedidos y los observadores consulten
 * siempre las mismas existencias.
 */
class Inventario {
  constructor() {
    if (Inventario.instancia) {
      return Inventario.instancia;            // reutiliza la instancia existente
    }
    this.productos = new Map();
    Inventario.instancia = this;
  }

  static getInstance() {                       // punto de acceso global
    if (!Inventario.instancia) {
      new Inventario();
    }
    return Inventario.instancia;
  }

  static reiniciar() {                         // útil para las pruebas
    Inventario.instancia = null;
  }

  agregarProducto({ codigo, nombre, precio, stock, umbral = 5 }) {
    this.productos.set(codigo, { codigo, nombre, precio, stock, umbral });
  }

  obtener(codigo) {
    const producto = this.productos.get(codigo);
    if (!producto) throw new ProductoNoEncontradoError(codigo);
    return producto;
  }

  hayStock(codigo, cantidad) {
    return this.obtener(codigo).stock >= cantidad;
  }

  descontar(codigo, cantidad) {
    const producto = this.obtener(codigo);
    if (producto.stock < cantidad) {
      throw new StockInsuficienteError(producto.nombre, producto.stock, cantidad);
    }
    producto.stock -= cantidad;
  }

  reponer(codigo, cantidad) {
    this.obtener(codigo).stock += cantidad;
  }

  stockBajo(codigo) {
    const producto = this.obtener(codigo);
    return producto.stock <= producto.umbral;
  }

  listar() {
    return Array.from(this.productos.values());
  }
}

module.exports = Inventario;
