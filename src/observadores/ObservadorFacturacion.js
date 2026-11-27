const { moneda } = require("../utils/formato");

// Observador: genera una factura al confirmar y la anula al cancelar
class ObservadorFacturacion {
  constructor(salida = console.log) {
    this.salida = salida;
    this.facturas = [];
    this.consecutivo = 0;
  }

  actualizar(evento) {
    const pedido = evento.pedido;
    if (evento.tipo === "PEDIDO_CONFIRMADO") {
      this.consecutivo++;
      const factura = {
        numero: "F-" + String(this.consecutivo).padStart(4, "0"),
        pedidoId: pedido.id,
        cliente: pedido.cliente,
        total: pedido.total,
        anulada: false
      };
      this.facturas.push(factura);
      this.salida("[FACTURACION] Factura " + factura.numero + " por " + moneda(factura.total) + " (" + pedido.id + ")");
    } else if (evento.tipo === "PEDIDO_CANCELADO") {
      const factura = this.facturas.find(f => f.pedidoId === pedido.id);
      if (factura) {
        factura.anulada = true;
        this.salida("[FACTURACION] Factura " + factura.numero + " anulada");
      }
    }
  }
}

module.exports = ObservadorFacturacion;
