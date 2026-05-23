/**
 * Configuración de objetivos del scraper.
 *
 * El motor (scrape.js) es genérico y está dirigido por estos datos. Cada target
 * describe una tarjeta y las fuentes públicas de donde extraer sus beneficios.
 *
 * @typedef {Object} BenefitSource
 * @property {string} url                 URL pública de la página de beneficios.
 * @property {string} rowSelector         Selector CSS de cada fila/tarjeta de beneficio.
 * @property {string} labelSelector       Selector CSS (relativo a la fila) del texto de categoría.
 * @property {string} percentageSelector  Selector CSS (relativo a la fila) del texto de porcentaje.
 * @property {string} [type]              "Cashback" | "Puntos". Default: "Cashback".
 *
 * @typedef {Object} CardTarget
 * @property {string} bankName            Debe coincidir con Cards_Master.bank_name.
 * @property {string} cardName            Debe coincidir con Cards_Master.card_name (Unique).
 * @property {number} [annualFee]         Si se omite, no se sobreescribe el valor existente.
 * @property {BenefitSource[]} benefits   Fuentes a scrapear. Vacío = solo refresca identidad.
 *
 * Ejemplo de un benefit source ya configurado:
 *   {
 *     url: 'https://www.banco.com.mx/tarjetas/ejemplo/beneficios',
 *     rowSelector: '.beneficios-list .beneficio-item',
 *     labelSelector: '.beneficio-categoria',
 *     percentageSelector: '.beneficio-porcentaje',
 *     type: 'Cashback',
 *   }
 *
 * @type {CardTarget[]}
 */
export const TARGETS = [
  { bankName: 'Santander', cardName: 'LikeU',              benefits: [] },
  { bankName: 'BBVA',      cardName: 'Azul',               benefits: [] },
  { bankName: 'RappiCard', cardName: 'RappiCard Visa',     benefits: [] },
  { bankName: 'Nu México', cardName: 'Nu Mastercard Gold', benefits: [] },
];
