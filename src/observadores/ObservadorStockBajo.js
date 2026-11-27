const Inventario = require("../inventario/Inventario");

// Observador: avisa cuando un producto queda con pocas existencias
class ObservadorStockBajo {
  constructor(salida = console.log) {
    this.salida = salida;
    this.alertas = [];
  }

  actualizar(evento) {
    if (evento.tipo !== "PEDIDO_CONFIRMADO") return;
    const inventario = Inventario.getInstance();
    evento.pedido.items.forEach(item => {
      if (inventario.stockBajo(item.codigo)) {
        const stock = inventario.obtener(item.codigo).stock;
        const alerta = "Quedan " + stock + " unidades de " + item.nombre + ". Conviene reponer";
        this.alertas.push(alerta);
        this.salida("[ALERTA STOCK] " + alerta);
      }
    });
  }
}

module.exports = ObservadorStockBajo;
