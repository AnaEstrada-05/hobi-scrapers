// Mapeo semántico: etiqueta textual del beneficio (como la publica el banco)
// → category_id de Hobi. Debe coincidir con la tabla Categories de Supabase:
//   1 = Restaurantes y Cafeterías
//   2 = Gasolineras
//   3 = Farmacias
//   4 = Supermercados
const CATEGORY_KEYWORDS = [
  { id: 1, keywords: ['restaurante', 'restaurant', 'cafeteria', 'cafetería', 'café', 'cafe', 'comida', 'alimento', 'food'] },
  { id: 2, keywords: ['gasolina', 'gasolinera', 'combustible', 'gas station', 'estación de servicio'] },
  { id: 3, keywords: ['farmacia', 'pharmacy', 'drugstore', 'medicamento'] },
  { id: 4, keywords: ['supermercado', 'super', 'abarrotes', 'grocery', 'autoservicio'] },
];

// Devuelve el category_id correspondiente, o null si la etiqueta no mapea a
// ninguna categoría de Hobi (en cuyo caso el beneficio se descarta).
export function mapCategory(rawLabel) {
  if (!rawLabel) return null;
  const label = rawLabel.toLowerCase();
  for (const { id, keywords } of CATEGORY_KEYWORDS) {
    if (keywords.some((kw) => label.includes(kw))) return id;
  }
  return null;
}

// Convierte un texto de porcentaje ("5%", "5 %", "Hasta 5%") a flotante (5).
// SPEC §7: "tipado dinámico a flotantes". Devuelve null si no hay número.
export function parsePercentage(rawText) {
  if (!rawText) return null;
  const match = String(rawText).replace(',', '.').match(/(\d+(\.\d+)?)/);
  if (!match) return null;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) ? value : null;
}
