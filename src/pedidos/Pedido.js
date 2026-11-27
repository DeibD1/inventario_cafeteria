let contador = 0;

/**
 * Pedido: es el "contexto" del patrón Strategy.
 * Delega el cálculo del descuento en la estrategia que tenga asignada.
 */
class Pedido {
  constructor({ cliente, correo, items, estrategiaDescuento }) {
    contador++;
    this.id = "PED-" + String(contador).padStart(4, "0");
    this.cliente = cliente;
    this.correo = correo;
    this.items = items;
    this.estrategiaDescuento = estrategiaDescuento;
    this.estado = "BORRADOR";
    this.calcularTotales();
  }

  cantidadTotal() {
    return this.items.reduce((suma, item) => suma + item.cantidad, 0);
  }

  calcularTotales() {
    this.subtotal = this.items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
    this.descuento = Math.round(this.estrategiaDescuento.calcular(this));
    this.total = this.subtotal - this.descuento;
  }
}

module.exports = Pedido;
