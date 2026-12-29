import { driver, Driver, DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';

export type TourSectionKey =
  | 'daily'
  | 'authors'
  | 'symposium'
  | 'compare'
  | 'influences'
  | 'inquiries'
  | 'journal'
  | 'collection';

export interface TourCallbacks {
  onComplete?: () => void;
  onDismiss?: () => void;
  onClose?: () => void;
}

const TOUR_DISMISS_PREFIX = 'mq_tour_dismissed_';

let activeDriver: Driver | null = null;

export function isAnyTourActive(): boolean {
  try {
    return Boolean(activeDriver?.isActive());
  } catch {
    return false;
  }
}

export function destroyActiveTour(): void {
  if (!activeDriver) return;
  const inst = activeDriver;
  activeDriver = null;
  try {
    if (inst.isActive()) {
      inst.destroy();
    }
  } catch {
    // ignore
  }
}

export function isTourDismissed(key: 'general' | TourSectionKey): boolean {
  try {
    return localStorage.getItem(TOUR_DISMISS_PREFIX + key) === '1';
  } catch {
    return false;
  }
}

export function dismissTour(key: 'general' | TourSectionKey): void {
  try {
    localStorage.setItem(TOUR_DISMISS_PREFIX + key, '1');
  } catch {
    // ignore
  }
}

function isElementVisible(selector: string): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return false;
  }
  const el = document.querySelector(selector) as HTMLElement | null;
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function filterAvailableSteps(steps: DriveStep[]): DriveStep[] {
  return steps.filter((step) => {
    if (!step.element) return true;
    if (typeof step.element === 'string') {
      return isElementVisible(step.element);
    }
    return true;
  });
}

function launchDriverTour(
  tourKey: 'general' | TourSectionKey,
  rawSteps: DriveStep[],
  callbacks?: TourCallbacks
): boolean {
  const steps = filterAvailableSteps(rawSteps);
  if (steps.length === 0) return false;

  // Chiude sempre un eventuale tour attivo precedente (garantisce riavvio pulito da "?")
  destroyActiveTour();

  const instance = driver({
    showProgress: true,
    animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    allowClose: true,
    overlayOpacity: 0.62,
    stagePadding: 8,
    stageRadius: 14,
    popoverClass: 'mq-driver-popover',
    nextBtnText: 'Avanti →',
    prevBtnText: '← Indietro',
    doneBtnText: 'Fine',
    progressText: '{{current}} / {{total}}',
    onNextClick: (_el, _step, { driver: drv }) => {
      if (!drv.hasNextStep()) {
        // Completamento esplicito sull'ultimo step ("Fine") -> salva in localStorage
        dismissTour(tourKey);
        callbacks?.onComplete?.();
        drv.destroy();
      } else {
        drv.moveNext();
      }
    },
    onDestroyed: () => {
      if (activeDriver === instance) {
        activeDriver = null;
      }
      callbacks?.onClose?.();
    },
    onPopoverRender: (popover, { state }) => {
      const activeIdx = state.activeIndex ?? 0;

      // Nasconde "← Indietro" sullo step 1 del Tour Generale
      if (tourKey === 'general' && activeIdx === 0) {
        if (popover.previousButton) {
          popover.previousButton.style.display = 'none';
        }
        if (popover.nextButton) {
          popover.nextButton.textContent = 'Inizia →';
        }
      }

      // Aggiunge il link "Non mostrare più" nel footer del popover
      if (
        popover.footer &&
        !popover.footer.querySelector('.mq-tour-dismiss-btn')
      ) {
        const dismissBtn = document.createElement('button');
        dismissBtn.type = 'button';
        dismissBtn.className = 'mq-tour-dismiss-btn';
        dismissBtn.textContent = 'Non mostrare più';
        dismissBtn.addEventListener('click', () => {
          dismissTour(tourKey);
          callbacks?.onDismiss?.();
          instance.destroy();
        });
        popover.footer.insertBefore(dismissBtn, popover.footer.firstChild);
      }
    },
    steps,
  });

  activeDriver = instance;
  instance.drive();
  return true;
}

export function startGeneralTour(callbacks?: TourCallbacks): boolean {
  const isMobileMenuVisible = isElementVisible(
    '[data-tour="mobile-menu-trigger"]'
  );

  const steps: DriveStep[] = [
    {
      popover: {
        title: 'Benvenuto su Memorable Quotes!',
        description:
          'Esplora ogni giorno Storia, Filosofia, Bibbia e Corano, confronta pensatori e naviga la mappa delle influenze. Tutto funziona da ospite in locale: l’account è opzionale e sblocca il Cloud Sync multi-dispositivo.',
        align: 'center',
      },
    },
    ...(isMobileMenuVisible
      ? [
          {
            element: '[data-tour="mobile-menu-trigger"]',
            popover: {
              title: 'Tutte le Sezioni',
              description:
                'Tocca qui (☰) per aprire il menu e spostarti tra Oggi, Atlante, Simposio, Confronto, Influenze, Inchieste e Raccolta.',
            },
          },
        ]
      : [
          {
            element: '[data-tour="nav-bar"]',
            popover: {
              title: 'Tutte le sezioni in un click',
              description:
                'Passa tra Oggi, Atlante (Sistema Solare/Timeline), Simposio Tematico, Confronto Pensatori, Mappa Influenze, Inchieste, Quaderno di Simon e Raccolta personale.',
            },
          },
        ]),
    {
      element: '[data-tour="daily-triptych"]',
      popover: {
        title: 'Il Trittico del Giorno',
        description:
          'Ogni giorno 3 voci (Storia, Bibbia e Corano) con approfondimento full-screen, traduzione su richiesta, copia con fonte ed export PNG 1080×1350.',
      },
    },
    {
      element: '[data-tour="auth-trigger"]',
      popover: {
        title: 'Account opzionale & Cloud Sync',
        description:
          'Accedi con Email, Google o GitHub per sincronizzare preferiti, note personali, citazioni, ricerche storiche e inchieste su tutti i tuoi dispositivi.',
      },
    },
    {
      element: '[data-tour="tour-help-btn"]',
      popover: {
        title: 'Guida sempre a portata di mano',
        description:
          'Clicca su "?" in qualsiasi momento per avviare il mini-tour della sezione attuale o rivedere questo tour generale.',
      },
    },
  ];

  return launchDriverTour('general', steps, callbacks);
}

export function startSectionTour(
  section: TourSectionKey,
  callbacks?: TourCallbacks
): boolean {
  const map: Record<TourSectionKey, DriveStep[]> = {
    daily: [
      {
        element: '[data-tour="daily-date-picker"]',
        popover: {
          title: 'Viaggia nei giorni passati',
          description:
            'Scegli una data passata per rileggere i trittici precedenti; i giorni futuri si sbloccano alla mezzanotte.',
        },
      },
      {
        element: '[data-tour="daily-triptych"]',
        popover: {
          title: 'Trittico: Storia, Bibbia & Corano',
          description:
            'Clicca «Approfondisci» su ogni voce per leggere contesto, tradurre su richiesta con MyMemory, salvare note o esportare la card PNG.',
        },
      },
      {
        element: '[data-tour="daily-explorer"]',
        popover: {
          title: 'Scoperta Istantanea',
          description:
            'Estrai una nuova citazione filtrando per categoria o epoca, oppure cerca qualsiasi autore su Wikipedia e Wikiquote.',
        },
      },
    ],
    authors: [
      {
        element: '[data-tour="atlas-controls"]',
        popover: {
          title: 'Controlli dei Pensatori (86 Pilastri)',
          description:
            'Filtra per Era, alterna Vista Orbite e Vista Timeline oppure espandi Cerca & Filtri per trovare subito qualsiasi pensatore e la sua Opera Simbolo.',
        },
      },
      {
        element: '[data-tour="atlas-ideologies-btn"]',
        popover: {
          title: 'Le 12 Grandi Ideologie & Correnti',
          description:
            'Umanesimo, Illuminismo, Stoicismo, Esistenzialismo, Socialismo, Capitalismo, Liberalismo e altre correnti spiegate con autori Teorici e Critici.',
        },
      },
      {
        element: '[data-tour="atlas-zodiac-btn"]',
        popover: {
          title: 'Zodiaco & Origini',
          description:
            'Esplora le 12 costellazioni con le tavole celesti storiche Urania’s Mirror (1825), origini babilonesi e miti greco-romani filtrabili per Elemento.',
        },
      },
      {
        element: '[data-tour="atlas-life-eras-btn"]',
        popover: {
          title: 'Origini & Ere della Vita',
          description:
            'Percorri le 6 tappe dal Big Bang a Homo sapiens con barra di scala temporale reale, fossili e ponte finale verso Omero e i Pensatori.',
        },
      },
    ],
    symposium: [
      {
        element: '[data-tour="symposium-themes"]',
        popover: {
          title: 'Scegli il Grande Tema',
          description:
            'Libertà, Dolore & Resilienza, Tempo, Conoscenza, Giustizia o Felicità: scopri come ogni epoca risponde alla stessa domanda.',
        },
      },
      {
        element: '[data-tour="symposium-traditions"]',
        popover: {
          title: 'Filtra per Tradizione o Parola',
          description:
            'Isola Stoicismo, Filosofia Greca, Cristianesimo, Islam, Buddhismo & Taoismo, Illuminismo o cerca un concetto specifico.',
        },
      },
      {
        element: '[data-tour="symposium-grid"]',
        popover: {
          title: 'Voci a Confronto',
          description:
            'Leggi le citazioni reali affiancate con la chiave di lettura, apri la scheda dell’autore o salvale subito nei Preferiti.',
        },
      },
    ],
    compare: [
      {
        element: '[data-tour="compare-presets"]',
        popover: {
          title: 'Confronti Celebri in 1 click',
          description:
            'Prova subito duelli classici come Socrate vs Nietzsche, Kant vs Schopenhauer, Zola vs Verga o Marco Aurelio vs Machiavelli.',
        },
      },
      {
        element: '[data-tour="compare-pickers"]',
        popover: {
          title: 'Selettore Ordinato per Epoca',
          description:
            'Scegli qualsiasi coppia di pensatori usando la ricerca rapida e il filtro per epoca, oppure inverti A e B con il tasto centrale.',
        },
      },
      {
        element: '[data-tour="compare-board"]',
        popover: {
          title: 'Ponte Storico & Tabella Comparativa',
          description:
            'Confronta distanza in anni, legami diretti o indiretti, temi chiave, stile filosofico e citazioni emblematiche fianco a fianco.',
        },
      },
    ],
    influences: [
      {
        element: '[data-tour="influences-filters"]',
        popover: {
          title: 'Filtra il Grafo Storico',
          description:
            'Restringi la mappa a una singola Era o Costellazione, oppure metti a fuoco un pensatore specifico dal selettore rapido.',
        },
      },
      {
        element: '[data-tour="influences-graph"]',
        popover: {
          title: 'Mappa Interattiva 100% Locale',
          description:
            'Clicca un nodo nel grafo SVG per illuminare in blu i maestri (in ingresso) e in terracotta gli eredi/sfidanti (in uscita).',
        },
      },
      {
        element: '[data-tour="influences-inspector"]',
        popover: {
          title: 'Ispettore & Navigazione',
          description:
            'Salta da un pensatore all’altro cliccando i badge di influenza oppure apri il dossier completo nell’Atlante.',
        },
      },
    ],
    inquiries: [
      {
        element: 'main form',
        popover: {
          title: 'Cerca qualsiasi fatto storico',
          description:
            'Interroga Wikipedia in tempo reale per qualsiasi evento, oppure sfoglia i 12 dossier curati con badge dedicato.',
        },
      },
      {
        element: 'main article',
        popover: {
          title: 'Cause, Atti Chiave & Presente',
          description:
            'Ogni inchiesta unisce il paradosso iniziale, le cause reali, gli atti chiave e le ripercussioni nel presente.',
        },
      },
    ],
    journal: [
      {
        element: 'main input[type="text"]',
        popover: {
          title: 'Cerca negli Appunti di Simon',
          description:
            'Trova subito autori e temi scolastici (Verga, Pascoli, Svevo, Pirandello, Marx, Bismarck, Weimar...).',
        },
      },
      {
        element: 'main article',
        popover: {
          title: 'Rubrica «Simon dice...»',
          description:
            'Espandi ogni scheda per i punti chiave sintetici e clicca gli autori in fondo per saltare subito al loro dossier.',
        },
      },
    ],
    collection: [
      {
        element: '[data-tour="collection-locked"]',
        popover: {
          title: 'Raccolta Protetta & Cloud Sync',
          description:
            'Accedi gratis con Google, GitHub o Email per sbloccare Preferiti, Note personali, Citazioni personalizzate e inchieste sincronizzate su tutti i tuoi dispositivi.',
        },
      },
      {
        element: '[data-tour="collection-tabs"]',
        popover: {
          title: 'Le 3 aree della tua Raccolta',
          description:
            'Alterna Preferiti & Note, Cronologia Scoperte (ultime 150 voci automatiche) e Citazioni Aggiunte da Me.',
        },
      },
      {
        element: '[data-tour="collection-backup"]',
        popover: {
          title: 'Backup JSON & Nuove Voci',
          description:
            'Esporta o importa il tuo archivio in formato JSON in qualsiasi momento, oppure aggiungi una citazione personale.',
        },
      },
      {
        element: '[data-tour="collection-filters"]',
        popover: {
          title: 'Ricerca & Ordine Cronologico',
          description:
            'Filtra le tue voci per testo, categoria, Bibbia/Corano ed epoca, ordinandole dal mondo antico al Novecento.',
        },
      },
    ],
  };

  return launchDriverTour(section, map[section] || [], callbacks);
}
