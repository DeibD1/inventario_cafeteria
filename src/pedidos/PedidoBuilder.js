const Pedido = require("./Pedido");
const Inventario = require("../inventario/Inventario");
const { SinDescuento } = require("../descuentos/EstrategiasDescuento");
const { PedidoInvalidoError } = require("../errores");

/**
 * PATRÓN BUILDER
 * Un pedido tiene datos obligatorios (cliente, al menos un producto) y
 * opcionales (correo, descuento). El builder permite armarlo paso a paso,
 * con métodos de nombre claro, y valida todo antes de crear el objeto.
 */
class PedidoBuilder {
  constructor() {
    this._cliente = null;
    this._correo = null;
    this._items = [];
    this._estrategia = new SinDescuento();
  }

  paraCliente(nombre, correo) {
    this._cliente = nombre;
    this._correo = correo || null;
    return this;
  }

  agregarItem(codigo, cantidad) {
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new PedidoInvalidoError("La cantidad debe ser un número entero mayor a cero");
    }
    const producto = Inventario.getInstance().obtener(codigo);   // lanza error si no existe
    const existente = this._items.find(i => i.codigo === codigo);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      this._items.push({
        codigo: producto.codigo,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: cantidad
      });
    }
    return this;
  }

  conDescuento(estrategia) {
    this._estrategia = estrategia;
    return this;
  }

  build() {
    if (!this._cliente) {
      throw new PedidoInvalidoError("El pedido necesita el nombre del cliente");
    }
    if (this._items.length === 0) {
      throw new PedidoInvalidoError("El pedido debe tener al menos un producto");
    }
    return new Pedido({
      cliente: this._cliente,
      correo: this._correo,
      items: this._items,
      estrategiaDescuento: this._estrategia
    });
  }
}

module.exports = PedidoBuilder;
