/**
 * PATRÓN STRATEGY
 * Cada regla de descuento es una clase independiente con el mismo método
 * calcular(pedido). El pedido (contexto) usa la que se le asigne sin saber
 * cuál es. Agregar una regla nueva no obliga a modificar el código existente.
 */
class EstrategiaDescuento {
  get nombre() { return "Estrategia base"; }
  calcular(pedido) {
    throw new Error("Debe implementarse en la estrategia concreta");
  }
}

class SinDescuento extends EstrategiaDescuento {
  get nombre() { return "Sin descuento"; }
  calcular(pedido) {
    return 0;
  }
}

class DescuentoClienteFrecuente extends EstrategiaDescuento {
  constructor(porcentaje = 10) {
    super();
    this.porcentaje = porcentaje;
  }
  get nombre() { return "Cliente frecuente (" + this.porcentaje + " %)"; }
  calcular(pedido) {
    return pedido.subtotal * this.porcentaje / 100;
  }
}

class DescuentoPorVolumen extends EstrategiaDescuento {
  constructor(minimoUnidades = 5, porcentaje = 12) {
    super();
    this.minimoUnidades = minimoUnidades;
    this.porcentaje = porcentaje;
  }
  get nombre() {
    return "Por volumen (" + this.porcentaje + " % desde " + this.minimoUnidades + " unidades)";
  }
  calcular(pedido) {
    if (pedido.cantidadTotal() >= this.minimoUnidades) {
      return pedido.subtotal * this.porcentaje / 100;
    }
    return 0;
  }
}

module.exports = {
  EstrategiaDescuento,
  SinDescuento,
  DescuentoClienteFrecuente,
  DescuentoPorVolumen
};
