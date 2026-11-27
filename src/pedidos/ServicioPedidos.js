const Sujeto = require("./Sujeto");
const Inventario = require("../inventario/Inventario");
const { StockInsuficienteError, PedidoInvalidoError } = require("../errores");

/**
 * Servicio de pedidos: contiene la lógica de negocio y, además, es el
 * Sujeto del patrón Observer. Cuando un pedido se confirma o se cancela,
 * avisa a todos los observadores suscritos.
 */
class ServicioPedidos extends Sujeto {
  confirmar(pedido) {
    if (pedido.estado !== "BORRADOR") {
      throw new PedidoInvalidoError("El pedido " + pedido.id + " ya fue procesado");
    }
    const inventario = Inventario.getInstance();

    // 1) Se valida todo el stock antes de descontar, para no dejar pedidos a medias
    pedido.items.forEach(item => {
      if (!inventario.hayStock(item.codigo, item.cantidad)) {
        const disponible = inventario.obtener(item.codigo).stock;
        throw new StockInsuficienteError(item.nombre, disponible, item.cantidad);
      }
    });

    // 2) Se descuenta el stock y se calculan los totales con la estrategia asignada
    pedido.items.forEach(item => inventario.descontar(item.codigo, item.cantidad));
    pedido.calcularTotales();
    pedido.estado = "CONFIRMADO";

    // 3) Se avisa a los observadores (facturación, notificaciones, alertas...)
    this.notificar({ tipo: "PEDIDO_CONFIRMADO", pedido: pedido });
    return pedido;
  }

  cancelar(pedido) {
    if (pedido.estado !== "CONFIRMADO") {
      throw new PedidoInvalidoError("Solo se pueden cancelar pedidos confirmados");
    }
    const inventario = Inventario.getInstance();
    pedido.items.forEach(item => inventario.reponer(item.codigo, item.cantidad));
    pedido.estado = "CANCELADO";
    this.notificar({ tipo: "PEDIDO_CANCELADO", pedido: pedido });
    return pedido;
  }
}

module.exports = ServicioPedidos;
