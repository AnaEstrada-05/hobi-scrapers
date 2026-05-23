# hobi-scrapers

Microservicio aislado que mantiene actualizadas las tablas maestras de Hobi
(`Cards_Master`, `Benefits_Matrix`) en Supabase. Extrae beneficios bancarios
**públicos** con Puppeteer y los escribe vía `.upsert()` idempotente usando la
`service_role_key`. Se ejecuta en GitHub Actions por cron, costo $0 (SPEC §7).

> **Repo desacoplado:** el frontend (`hobi-mobile-app`) nunca habla con este
> servicio. El scraper escribe en Supabase y el frontend lee. La base de datos
> es el único intermediario (SPEC §2).

## Arquitectura

```
src/
 ├── run.js             # Orquestador: recorre targets → scrape → upsert
 ├── targets.config.js  # QUÉ scrapear (tarjetas + URLs + selectores)  ← se edita aquí
 ├── scrape.js          # Motor genérico de extracción con Puppeteer
 ├── categoryMapper.js  # Etiqueta del banco → category_id (1-4) + parse a float
 ├── persist.js         # Upsert idempotente en Cards_Master / Benefits_Matrix
 ├── browser.js         # Lanzamiento de Chromium headless
 └── supabaseClient.js  # Cliente Supabase con service_role
```

El **motor es genérico**: no contiene lógica por banco. Lo que define cada banco
son **datos** en `targets.config.js`.

## Cómo agregar una tarjeta a scrapear

Edita `src/targets.config.js`. Cada `benefit source` necesita los selectores CSS
reales de la página pública de beneficios:

```js
{
  bankName: 'Santander',
  cardName: 'LikeU',          // debe existir igual en Cards_Master.card_name
  benefits: [
    {
      url: 'https://www.santander.com.mx/.../likeu/beneficios',
      rowSelector: '.lista-beneficios .item',   // cada fila de beneficio
      labelSelector: '.categoria',               // texto: "Restaurantes", etc.
      percentageSelector: '.porcentaje',         // texto: "5%"
      type: 'Cashback',
    },
  ],
}
```

`categoryMapper.js` traduce el texto de categoría a los `category_id` de Hobi:
1=Restaurantes, 2=Gasolineras, 3=Farmacias, 4=Supermercados. Las etiquetas que
no mapeen se descartan.

## Requisitos de esquema (Supabase)

- `Cards_Master.card_name` con **Unique Constraint** (llave de upsert).
- Índice único compuesto en `Benefits_Matrix (card_id, category_id)`.

## Local

```bash
cp .env.example .env   # rellena SUPABASE_SERVICE_ROLE_KEY
npm install
npm run scrape
```

## Producción (GitHub Actions)

`.github/workflows/scraper.yml` corre cada lunes 00:00 UTC. Configura dos
**Secrets** del repositorio (Settings → Secrets and variables → Actions):

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

> ⚠️ La `service_role_key` evade RLS. Vive **solo** aquí / en GitHub Secrets.
> Nunca en el frontend ni commiteada.

## ⚠️ Antes de scrapear un banco

Verifica que la fuente sea una **página pública** de beneficios y que su scraping
no viole los Términos de Servicio del banco. Muchos portales tienen protección
anti-bot (Akamai/Cloudflare), CAPTCHAs o publican la info en PDFs; en esos casos
hay que evaluar una fuente alterna o un acuerdo de datos.
