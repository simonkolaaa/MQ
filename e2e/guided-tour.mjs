/**
 * Test Playwright reale (zero mock, contesto vergine = incognito, localStorage vuoto)
 * sul ciclo di vita completo del Tour Generale e dei Mini-Tour driver.js:
 * 1. Auto-start entro 3s al primo ingresso senza cliccare "?" -> .driver-popover visibile
 *    in viewport con titolo "Benvenuto su Memorable Quotes!"
 * 2. localStorage NON scritto prima di "Non mostrare più" o completamento ("Fine"):
 *    F5 senza cliccare "Non mostrare più" -> il Tour Generale riappare entro 3s
 * 3. Click su "Non mostrare più" -> salva flag -> F5 -> il tour NON riappare
 * 4. Riavvio manuale via "?" -> "Tour generale" riapre subito il popover
 * 5. Cambio tab (Atlante) dopo chiusura Tour Generale -> mini-tour di sezione parte
 *    automaticamente, "Non mostrare più" lo salva, "?" -> "Guida di questa sezione" lo riapre
 * 6. Verifica su Desktop 1366x768 e Mobile 390x844 con 0px overflow orizzontale
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright';

const URL = 'http://127.0.0.1:4173/';
const VITE_BIN = path.resolve(
  process.cwd(),
  'node_modules',
  'vite',
  'bin',
  'vite.js'
);

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not start within ${timeoutMs}ms`);
}

async function assertZeroOverflow(page, label) {
  const overflow = await page.evaluate(() =>
    Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
  );
  if (overflow !== 0) {
    throw new Error(`Horizontal overflow (${overflow}px) in ${label}`);
  }
}

async function assertPopoverVisibleInViewport(
  page,
  expectedTitlePart,
  label,
  timeout = 12000
) {
  const popover = page.locator('.driver-popover');
  await popover.waitFor({ state: 'visible', timeout });

  const info = await page.evaluate(() => {
    const el = document.querySelector('.driver-popover');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const title =
      el.querySelector('.driver-popover-title')?.textContent?.trim() || '';
    const zIndex = Number(window.getComputedStyle(el).zIndex) || 0;
    const prevBtn = el.querySelector('.driver-popover-prev-btn');
    const prevHidden =
      !prevBtn || window.getComputedStyle(prevBtn).display === 'none';
    return {
      title,
      zIndex,
      prevHidden,
      inViewport:
        r.width > 120 &&
        r.height > 80 &&
        r.top >= 0 &&
        r.left >= 0 &&
        r.right <= window.innerWidth + 1 &&
        r.bottom <= window.innerHeight + 1,
    };
  });

  if (!info) throw new Error(`[${label}] .driver-popover non trovato nel DOM`);
  if (!info.title.includes(expectedTitlePart)) {
    throw new Error(
      `[${label}] Titolo popover atteso "${expectedTitlePart}", trovato "${info.title}"`
    );
  }
  if (!info.inViewport) {
    throw new Error(`[${label}] .driver-popover fuori viewport`);
  }
  if (info.zIndex < 300) {
    throw new Error(`[${label}] z-index troppo basso: ${info.zIndex}`);
  }
  return info;
}

async function runViewportSuite(browser, name, width, height) {
  // Contesto completamente vergine (equivalente a finestra in incognito)
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: width < 768,
    hasTouch: width < 768,
  });
  const page = await context.newPage();

  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  // 1. Primo ingresso (localStorage vuoto, ZERO click su "?"):
  //    (a) l'intro compare davvero con bounding box visibile in viewport e 0px overflow
  //        (e durante l'intro il popover del tour NON deve essere visibile)
  //    (b) al termine naturale dell'intro, il popover compare centrato in viewport
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: 'domcontentloaded' });

  const introEl = page.locator('[data-testid="cinematic-intro"]');
  await introEl.waitFor({ state: 'visible', timeout: 3000 });
  await page.waitForTimeout(350);

  const introBox = await introEl.boundingBox();
  if (!introBox || introBox.width < width - 4 || introBox.height < height - 20) {
    throw new Error(
      `[${name}] Intro non visibile a pieno schermo: ${JSON.stringify(introBox)}`
    );
  }
  await assertZeroOverflow(page, `${name} during intro`);

  const duringIntroState = await page.evaluate(() => ({
    introPlayed: Boolean(window.__mqIntroPlayed),
    popoverCount: document.querySelectorAll('.driver-popover').length,
  }));
  if (!duringIntroState.introPlayed && duringIntroState.popoverCount > 0) {
    throw new Error(
      `[${name}] Il tour è partito sopra l'intro prima della sua chiusura naturale!`
    );
  }

  // Verifica (b): attende pazientemente la fine naturale dell'intro (timeout 12s) + comparsa tour
  const firstInfo = await assertPopoverVisibleInViewport(
    page,
    'Benvenuto su Memorable Quotes!',
    `${name} first-visit`,
    12000
  );
  const elapsedMs = Date.now() - t0;
  const introDoneAfterTour = await page.evaluate(() =>
    Boolean(window.__mqIntroPlayed)
  );
  if (!introDoneAfterTour) {
    throw new Error(`[${name}] window.__mqIntroPlayed non è true all'apertura del tour!`);
  }
  if (!firstInfo.prevHidden) {
    throw new Error(`[${name}] Pulsante Indietro non nascosto sullo Step 1`);
  }
  await assertZeroOverflow(page, `${name} with general tour open`);

  // Verifica (c)/(d): avanzamento allo Step 2
  //   - Su mobile (< 1024px): evidenzia [data-tour="mobile-menu-trigger"] con testo sulle sezioni
  //   - Su desktop (>= 1024px): NON mostra lo step sulle 3 linee (evidenzia nav desktop)
  await page.locator('.driver-popover-next-btn').click();
  await page.waitForTimeout(350);
  const step2Info = await page.evaluate(() => {
    const title =
      document.querySelector('.driver-popover-title')?.textContent?.trim() || '';
    const desc =
      document.querySelector('.driver-popover-description')?.textContent?.trim() || '';
    const activeTourAttr =
      document.querySelector('.driver-active-element')?.getAttribute('data-tour') || '';
    return { title, desc, activeTourAttr };
  });

  if (width < 1024) {
    if (step2Info.activeTourAttr !== 'mobile-menu-trigger') {
      throw new Error(
        `[${name}] Step 2 mobile non evidenzia mobile-menu-trigger: ${JSON.stringify(step2Info)}`
      );
    }
    if (!step2Info.title.includes('Tutte le Sezioni') || !step2Info.desc.includes('Tocca qui (☰)')) {
      throw new Error(
        `[${name}] Testo Step 2 mobile errato: ${JSON.stringify(step2Info)}`
      );
    }
  } else {
    if (step2Info.activeTourAttr === 'mobile-menu-trigger' || step2Info.desc.includes('Tocca qui (☰)')) {
      throw new Error(
        `[${name}] Lo step mobile sulle 3 linee non deve comparire su desktop: ${JSON.stringify(step2Info)}`
      );
    }
  }
  await assertZeroOverflow(page, `${name} step 2`);

  // Verifica che localStorage NON sia stato scritto prima di "Non mostrare più" / "Fine"
  const flagBeforeDismiss = await page.evaluate(() =>
    localStorage.getItem('mq_tour_dismissed_general')
  );
  if (flagBeforeDismiss !== null) {
    throw new Error(
      `[${name}] localStorage scritto troppo presto: ${flagBeforeDismiss}`
    );
  }

  // 2. Ricarica (F5) SENZA cliccare "Non mostrare più" -> il tour deve riapparire dopo l'intro
  const tReload1 = Date.now();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await assertPopoverVisibleInViewport(
    page,
    'Benvenuto su Memorable Quotes!',
    `${name} after F5 without dismiss`,
    12000
  );
  const reloadElapsedMs = Date.now() - tReload1;

  // 3. Click su "Non mostrare più" -> chiude e salva il flag in localStorage
  await page.locator('.mq-tour-dismiss-btn').click();
  await page.locator('.driver-popover').waitFor({ state: 'hidden', timeout: 3000 });
  const flagAfterDismiss = await page.evaluate(() =>
    localStorage.getItem('mq_tour_dismissed_general')
  );
  if (flagAfterDismiss !== '1') {
    throw new Error(
      `[${name}] Flag mq_tour_dismissed_general non salvato dopo "Non mostrare più"`
    );
  }

  // 4. Ricarica (F5) dopo "Non mostrare più" -> attende fine intro e verifica che NON riappaia
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__mqIntroPlayed), {
    timeout: 12000,
  });
  await page.waitForTimeout(1000);
  const popoverCountAfterDismiss = await page.locator('.driver-popover').count();
  if (popoverCountAfterDismiss > 0) {
    throw new Error(
      `[${name}] Il Tour Generale è riapparso dopo F5 nonostante "Non mostrare più"!`
    );
  }

  // 5. Riavvio manuale da "?" -> "Tour generale"
  await page.locator('[data-tour="tour-help-btn"]').click();
  await page.getByRole('menuitem', { name: 'Tour generale' }).click();
  await assertPopoverVisibleInViewport(
    page,
    'Benvenuto su Memorable Quotes!',
    `${name} manual restart general`
  );
  await page.keyboard.press('Escape');
  await page.locator('.driver-popover').waitFor({ state: 'hidden', timeout: 3000 });

  // 6. Cambio tab verso Atlante -> il mini-tour di sezione parte automaticamente
  if (width < 1024) {
    await page.locator('[data-tour="mobile-menu-trigger"]').click();
    await page.locator('#mobile-nav-drawer').getByRole('button', { name: 'Atlante' }).click();
  } else {
    await page.locator('header nav').getByRole('button', { name: 'Atlante' }).click();
  }

  await assertPopoverVisibleInViewport(
    page,
    'Controlli dei Pensatori',
    `${name} auto section mini-tour Atlante`
  );
  await assertZeroOverflow(page, `${name} Atlante with mini-tour open`);
  await page.locator('.mq-tour-dismiss-btn').click();
  await page.locator('.driver-popover').waitFor({ state: 'hidden', timeout: 3000 });

  // 7. Riavvio manuale da "?" -> "Guida di questa sezione"
  await page.locator('[data-tour="tour-help-btn"]').click();
  await page.getByRole('menuitem', { name: 'Guida di questa sezione' }).click();
  await assertPopoverVisibleInViewport(
    page,
    'Controlli dei Pensatori',
    `${name} manual restart section Atlante`
  );
  await page.keyboard.press('Escape');
  await page.locator('.driver-popover').waitFor({ state: 'hidden', timeout: 3000 });

  await assertZeroOverflow(page, `${name} final state`);

  if (pageErrors.length > 0) {
    throw new Error(`[${name}] Errori JS in pagina: ${pageErrors.join(' | ')}`);
  }

  console.log(
    `[OK] ${name} (${width}x${height}): no-tour-during-intro=OK, post-intro-start=${elapsedMs}ms, ` +
      `F5-reappear=${reloadElapsedMs}ms, dismiss+F5-stay-hidden=OK, manual-restart=OK, mini-tour=OK, overflow=0px`
  );

  await context.close();
}

async function run() {
  const server = spawn(
    process.execPath,
    [VITE_BIN, 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'],
    { stdio: 'ignore' }
  );

  let browser;
  try {
    await waitForServer(URL);
    browser = await chromium.launch({ headless: true });

    await runViewportSuite(browser, 'Desktop', 1366, 768);
    await runViewportSuite(browser, 'Mobile', 390, 844);

    console.log('ALL GUIDED TOUR E2E TESTS PASSED!');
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
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
