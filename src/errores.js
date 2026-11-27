// Errores propios del dominio, para dar mensajes claros al usuario

class ProductoNoEncontradoError extends Error {
  constructor(codigo) {
    super("El producto '" + codigo + "' no existe en el inventario");
    this.name = "ProductoNoEncontradoError";
  }
}

class StockInsuficienteError extends Error {
  constructor(nombre, disponible, solicitado) {
    super("Stock insuficiente de " + nombre + ": hay " + disponible + " y se pidieron " + solicitado);
    this.name = "StockInsuficienteError";
  }
}

class PedidoInvalidoError extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = "PedidoInvalidoError";
  }
}

module.exports = { ProductoNoEncontradoError, StockInsuficienteError, PedidoInvalidoError };
