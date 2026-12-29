/**
 * Suite Smoke E2E Playwright (6 test chiave) per CI e verifica locale:
 * 1. Zero chiamate a Google Fonts CDN (font 100% self-hosted) + zero MyMemory in background
 * 2. Viewport Mobile 390×844: 0px overflow orizzontale su tutte e 5 le tab + drawer mobile
 * 3. QuoteBentoSheet: apertura/chiusura, Copia con fonte, pulsante Esporta Card PNG e MyMemory on-demand
 * 4. Atlante Mobile (390×844): Vista Timeline di default + switch a Vista Orbite
 * 5. Atlante Desktop (1440×900): Sistema Solare in cima con 0 collisioni tra pianeti e 0 tagli ai bordi
 * 6. Privacy & Cookie Policy: elenco API + pulsante Cancella tutti i dati locali e la cache
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright';

const URL = 'http://127.0.0.1:4173/';
const VITE_BIN = path.resolve(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Preview server did not start within ${timeoutMs}ms`);
}

async function assertZeroOverflow(page, label) {
  const overflow = await page.evaluate(
    () => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
  );
  if (overflow !== 0) {
    throw new Error(`Horizontal overflow (${overflow}px) detected in: ${label}`);
  }
}

async function run() {
  // Avvia Vite direttamente con process.execPath (senza shell: true / npx)
  // così server.kill() termina immediatamente il processo senza lasciare orphan pipe in CI.
  const server = spawn(
    process.execPath,
    [VITE_BIN, 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'],
    { stdio: 'ignore' }
  );

  const googleFontsHits = [];
  const myMemoryHits = [];
  let browser;

  try {
    await waitForServer(URL);
    browser = await chromium.launch({ headless: true });

    // -----------------------------------------------------------------------
    // PARTE A: MOBILE 390×844 (Test 1, 2, 3, 4, 6)
    // -----------------------------------------------------------------------
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const mPage = await mobileCtx.newPage();
    mPage.on('request', (req) => {
      const u = req.url();
      if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com')) {
        googleFontsHits.push(u);
      }
      if (u.includes('mymemory.translated.net')) {
        myMemoryHits.push(u);
      }
    });

    await mPage.goto(URL, { waitUntil: 'domcontentloaded' });
    const mIntro = mPage.locator('[data-testid="cinematic-intro"]');
    await mIntro.waitFor({ state: 'visible', timeout: 3000 });
    await mPage.locator('[data-testid="intro-skip-btn"]').first().click();
    await mIntro.waitFor({ state: 'hidden', timeout: 3000 });

    // Verifica auto-start del Tour Generale dopo la chiusura dell'intro
    const mTour = mPage.locator('.driver-popover');
    await mTour.waitFor({ state: 'visible', timeout: 5000 });
    await mPage.locator('.mq-tour-dismiss-btn').click();
    await mTour.waitFor({ state: 'hidden', timeout: 3000 });

    await mPage.waitForSelector('button:has-text("Approfondisci")', {
      timeout: 15000,
    });

    if (myMemoryHits.length !== 0) {
      throw new Error(`MyMemory called automatically in background: ${myMemoryHits.length}`);
    }

    await assertZeroOverflow(mPage, 'Mobile Oggi');

    // Test 3: QuoteBentoSheet + Esporta PNG + Copia con fonte
    await mPage.getByRole('button', { name: 'Approfondisci' }).first().click();
    const sheet = mPage.locator('[role="dialog"]');
    await sheet.waitFor({ state: 'visible', timeout: 4000 });
    await assertZeroOverflow(mPage, 'Mobile QuoteBentoSheet');
    await sheet.getByRole('button', { name: /Esporta Card PNG/i }).waitFor({ state: 'visible' });
    await sheet.getByRole('button', { name: /Copia con fonte/i }).waitFor({ state: 'visible' });
    await sheet.getByRole('button', { name: 'Chiudi approfondimento' }).click();
    await sheet.waitFor({ state: 'hidden', timeout: 3000 });

    // Test 2 & 4: Drawer + tutte le 5 tab + Atlante Timeline mobile
    const hamburger = mPage.locator('button[aria-controls="mobile-nav-drawer"]');
    const drawer = mPage.locator('#mobile-nav-drawer');

    for (const tab of ['Atlante', 'Inchieste', 'Quaderno', 'Raccolta']) {
      await hamburger.click();
      await drawer.waitFor({ state: 'visible', timeout: 3000 });
      await drawer.getByRole('button', { name: tab }).click();
      await drawer.waitFor({ state: 'hidden', timeout: 3000 });
      await mPage.waitForTimeout(700);
      // Se è partito il mini-tour contestuale della sezione, chiudilo prima di procedere
      const secDismiss = mPage.locator('.mq-tour-dismiss-btn');
      if (await secDismiss.isVisible().catch(() => false)) {
        await secDismiss.click();
        await mPage.locator('.driver-popover').waitFor({ state: 'hidden', timeout: 2500 });
      }
      await assertZeroOverflow(mPage, `Mobile ${tab}`);

      if (tab === 'Atlante') {
        const timelineVisible = await mPage
          .locator('section[aria-label="Timeline per Era delle Costellazioni e Correnti"]')
          .isVisible();
        if (!timelineVisible) {
          throw new Error('Atlante did not default to Timeline view on mobile 390x844');
        }
      }
    }

    // Test 6: Privacy Modal + Clear All Local Data
    await mPage.getByRole('button', { name: /Privacy & Cookie Policy/i }).click();
    const priv = mPage.locator('[role="dialog"][aria-labelledby="privacy-modal-title"]');
    await priv.waitFor({ state: 'visible', timeout: 3000 });
    await priv.getByRole('button', { name: /Cancella tutti i dati locali/i }).click();
    await priv.getByText(/Tutti i dati locali e la cache sono stati cancellati/i).waitFor({
      state: 'visible',
      timeout: 3000,
    });
    const remainingKeys = await mPage.evaluate(() =>
      Object.keys(localStorage).filter(
        (k) => k.startsWith('mq_') || k === 'memorable_quotes_theme'
      )
    );
    if (remainingKeys.length !== 0) {
      throw new Error(`localStorage not cleared: ${remainingKeys.join(', ')}`);
    }

    await mobileCtx.close();

    // -----------------------------------------------------------------------
    // PARTE B: DESKTOP 1440×900 (Test 5: Sistema Solare anti-collisione)
    // -----------------------------------------------------------------------
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const dPage = await desktopCtx.newPage();
    await dPage.goto(URL, { waitUntil: 'domcontentloaded' });
    const skipBtn = dPage.getByRole('button', { name: /Salta Intro/i }).first();
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }
    const dTour = dPage.locator('.driver-popover');
    await dTour.waitFor({ state: 'visible', timeout: 3000 });
    await dPage.locator('.mq-tour-dismiss-btn').click();
    await dTour.waitFor({ state: 'hidden', timeout: 3000 });
    await dPage.waitForSelector('header nav', { state: 'visible', timeout: 6000 });
    await dPage.locator('header nav').getByRole('button', { name: 'Atlante' }).click();
    await dPage.waitForTimeout(700);
    const dSecDismiss = dPage.locator('.mq-tour-dismiss-btn');
    if (await dSecDismiss.isVisible().catch(() => false)) {
      await dSecDismiss.click();
      await dTour.waitFor({ state: 'hidden', timeout: 2500 });
    }
    const solar = dPage.locator('[data-testid="solar-system-canvas"]');
    await solar.waitFor({ state: 'visible', timeout: 5000 });
    await assertZeroOverflow(dPage, 'Desktop Atlante');

    const collisionReport = await dPage.evaluate(() => {
      const container = document.querySelector('[data-testid="solar-system-canvas"]');
      const cRect = container.getBoundingClientRect();
      const planets = Array.from(container.querySelectorAll('[data-planet-id]')).map((el) => {
        const r = el.getBoundingClientRect();
        return { id: el.getAttribute('data-planet-id'), left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      });
      const clipped = planets.filter(
        (p) => p.left < cRect.left || p.right > cRect.right || p.top < cRect.top || p.bottom > cRect.bottom
      );
      const overlaps = [];
      for (let i = 0; i < planets.length; i++) {
        for (let j = i + 1; j < planets.length; j++) {
          const a = planets[i];
          const b = planets[j];
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
            overlaps.push(`${a.id} <-> ${b.id}`);
          }
        }
      }
      return { count: planets.length, clipped, overlaps };
    });

    if (collisionReport.count !== 16) {
      throw new Error(`Expected 16 chronological planets, found ${collisionReport.count}`);
    }
    if (collisionReport.clipped.length > 0) {
      throw new Error(`Planets clipped by container: ${JSON.stringify(collisionReport.clipped)}`);
    }
    if (collisionReport.overlaps.length > 0) {
      throw new Error(`Overlapping planets detected: ${collisionReport.overlaps.join(', ')}`);
    }

    await desktopCtx.close();

    if (googleFontsHits.length > 0) {
      throw new Error(`Google Fonts CDN hits detected: ${googleFontsHits.join(', ')}`);
    }

    console.log('ALL 6 E2E SMOKE TESTS PASSED!');
  } finally {
    if (browser) await browser.close();
    try {
      server.kill('SIGTERM');
    } catch {
      // ignore
    }
    setTimeout(() => {
      try {
        server.kill('SIGKILL');
      } catch {
        // ignore
      }
    }, 500).unref();
    server.unref();
  }
}

run()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
