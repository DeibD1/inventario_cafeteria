// Formatea un número como pesos colombianos: 12500 -> $12.500
function moneda(valor) {
  return "$" + String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

module.exports = { moneda };
