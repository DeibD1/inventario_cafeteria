const { moneda } = require("../utils/formato");

// Observador: envía (simulado) un mensaje al cliente
class ObservadorNotificacion {
  constructor(salida = console.log) {
    this.salida = salida;
    this.mensajes = [];
  }

  actualizar(evento) {
    const pedido = evento.pedido;
    let mensaje = null;
    if (evento.tipo === "PEDIDO_CONFIRMADO") {
      mensaje = "Hola " + pedido.cliente + ", tu pedido " + pedido.id + " fue confirmado. Total: " + moneda(pedido.total);
    } else if (evento.tipo === "PEDIDO_CANCELADO") {
      mensaje = "Hola " + pedido.cliente + ", tu pedido " + pedido.id + " fue cancelado";
    }
    if (mensaje) {
      this.mensajes.push(mensaje);
      this.salida("[NOTIFICACION] " + mensaje);
    }
  }
}

module.exports = ObservadorNotificacion;
