/**
 * PATRÓN OBSERVER (parte del sujeto)
 * Mantiene la lista de observadores y les avisa cuando ocurre un evento.
 * No conoce a los observadores: solo sabe que tienen el método actualizar().
 */
class Sujeto {
  constructor() {
    this.observadores = [];
  }

  suscribir(observador) {
    this.observadores.push(observador);
  }

  darDeBaja(observador) {
    this.observadores = this.observadores.filter(o => o !== observador);
  }

  notificar(evento) {
    this.observadores.forEach(o => o.actualizar(evento));
  }
}

module.exports = Sujeto;
