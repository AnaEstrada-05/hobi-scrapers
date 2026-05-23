import { launchBrowser } from './browser.js';
import { scrapeCardBenefits } from './scrape.js';
import { upsertCard, upsertBenefits } from './persist.js';
import { TARGETS } from './targets.config.js';

// Orquestador del ciclo de scraping (SPEC §7).
// Recorre cada tarjeta objetivo, extrae sus beneficios y actualiza Supabase de
// forma idempotente. Un fallo en una tarjeta NO aborta las demás.
async function main() {
  if (TARGETS.length === 0) {
    console.warn('[Hobi Scraper] No hay targets configurados en targets.config.js. Nada que hacer.');
    return;
  }

  const browser = await launchBrowser();
  let cardsOk = 0;
  let benefitsWritten = 0;
  const failures = [];

  try {
    for (const target of TARGETS) {
      try {
        const cardId = await upsertCard(target);

        let benefits = [];
        if (target.benefits.length > 0) {
          benefits = await scrapeCardBenefits(browser, target);
        }

        const written = await upsertBenefits(cardId, benefits);
        benefitsWritten += written;
        cardsOk += 1;
        console.log(`[Hobi Scraper] ${target.cardName}: ${written} beneficio(s) actualizado(s).`);
      } catch (err) {
        failures.push({ card: target.cardName, error: err.message });
        console.error(`[Hobi Scraper] Falló ${target.cardName}: ${err.message}`);
      }
    }
  } finally {
    await browser.close();
  }

  console.log(
    `[Hobi Scraper] Resumen: ${cardsOk}/${TARGETS.length} tarjetas OK, ` +
    `${benefitsWritten} beneficios escritos, ${failures.length} fallo(s).`
  );

  // Falla el job de CI si alguna tarjeta no pudo procesarse, para que GitHub
  // notifique. Las que sí funcionaron ya quedaron persistidas (idempotente).
  if (failures.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error('[Hobi Scraper] Error fatal:', err.message);
  process.exit(1);
});
