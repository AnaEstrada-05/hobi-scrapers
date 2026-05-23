import { supabase } from './supabaseClient.js';

// Upsert idempotente de la tarjeta en Cards_Master.
// SPEC §4: card_name tiene Unique Constraint → es la llave de conflicto.
// annual_fee solo se escribe si el scraper logró extraerlo, para no pisar con
// null un valor previamente válido.
export async function upsertCard({ bankName, cardName, annualFee }) {
  const row = { bank_name: bankName, card_name: cardName };
  if (annualFee != null) row.annual_fee = annualFee;

  const { data, error } = await supabase
    .from('Cards_Master')
    .upsert(row, { onConflict: 'card_name' })
    .select('id')
    .single();

  if (error) throw new Error(`Cards_Master upsert (${cardName}): ${error.message}`);
  return data.id;
}

// Upsert masivo idempotente de beneficios.
// SPEC §4: índice único compuesto (card_id, category_id) → llave de conflicto.
// Devuelve el número de filas escritas.
export async function upsertBenefits(cardId, benefits) {
  if (benefits.length === 0) return 0;

  // Dedupe por categoría (si el sitio listara la misma categoría dos veces,
  // nos quedamos con el mayor porcentaje).
  const byCategory = new Map();
  for (const b of benefits) {
    const prev = byCategory.get(b.categoryId);
    if (!prev || b.percentage > prev.percentage) byCategory.set(b.categoryId, b);
  }

  const rows = [...byCategory.values()].map((b) => ({
    card_id: cardId,
    category_id: b.categoryId,
    percentage: b.percentage,
    type: b.type,
  }));

  const { error } = await supabase
    .from('Benefits_Matrix')
    .upsert(rows, { onConflict: 'card_id,category_id' });

  if (error) throw new Error(`Benefits_Matrix upsert (card ${cardId}): ${error.message}`);
  return rows.length;
}
