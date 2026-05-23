import puppeteer from 'puppeteer';

// Lanza Chromium en modo headless. Los flags --no-sandbox son necesarios en el
// runner efímero de GitHub Actions (SPEC §7).
export function launchBrowser() {
  return puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
}
