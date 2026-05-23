import { mapCategory, parsePercentage } from './categoryMapper.js';

// Extrae los beneficios de una tarjeta navegando sus fuentes públicas y
// aplicando los selectores semánticos definidos en la configuración del target.
//
// Recorre cada `source` del target, lee las filas (rowSelector) y de cada fila
// extrae la etiqueta de categoría (labelSelector) y el porcentaje
// (percentageSelector). Mapea a category_id y convierte el porcentaje a float.
//
// Devuelve: [{ categoryId, percentage, type }]
export async function scrapeCardBenefits(browser, target) {
  const page = await browser.newPage();
  // Bloqueamos recursos pesados: el FieldMask de costos es del frontend, aquí
  // simplemente acelera y reduce el riesgo de timeouts en el runner.
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const blocked = ['image', 'media', 'font', 'stylesheet'];
    if (blocked.includes(req.resourceType())) req.abort();
    else req.continue();
  });

  const benefits = [];
  try {
    for (const source of target.benefits) {
      await page.goto(source.url, { waitUntil: 'networkidle2', timeout: 45_000 });
      await page.waitForSelector(source.rowSelector, { timeout: 15_000 });

      const rawRows = await page.$$eval(
        source.rowSelector,
        (els, sel) =>
          els.map((el) => ({
            label: el.querySelector(sel.labelSelector)?.textContent?.trim() ?? '',
            rawPercentage: el.querySelector(sel.percentageSelector)?.textContent?.trim() ?? '',
          })),
        { labelSelector: source.labelSelector, percentageSelector: source.percentageSelector }
      );

      for (const { label, rawPercentage } of rawRows) {
        const categoryId = mapCategory(label);
        const percentage = parsePercentage(rawPercentage);
        if (categoryId != null && percentage != null) {
          benefits.push({ categoryId, percentage, type: source.type ?? 'Cashback' });
        }
      }
    }
    return benefits;
  } finally {
    await page.close();
  }
}
