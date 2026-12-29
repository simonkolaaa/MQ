# Memorable Quotes · by Simon Kola

Applicazione web storico-filosofica, letteraria, politica e biblico-coranica **di Simon Kola**: presenta ogni giorno un **Trittico** (1 voce storica/letteraria, 1 passo della **Bibbia** e 1 versetto del **Corano**) sincronizzato con l'orologio e la data reale, un **albero cronologico dal Big Bang al 2000 AD** diviso per sottocartelle, la sezione **Perché è successo?** e il **Quaderno degli Appunti di Simon («Simon dice...»)**.

Sito / Demo: **[https://simonkolaaa.github.io/MQ](https://simonkolaaa.github.io/MQ)** · GitHub: **[simonkolaaa](https://github.com/simonkolaaa)** · Progettazione visuale: **[docs/progettazione-uml-er.md](docs/progettazione-uml-er.md)** · Licenza: [MIT](LICENSE)

## Com'è fatto

```mermaid
flowchart LR
    UI["MQ · Memorable Quotes"] -->|"Oggi"| TRIO["Trittico del Giorno\n(Storia + Bibbia + Corano · Export PNG)"]
    UI -->|"Atlante"| ATLAS["Atlante Multi-Percorso\n(86 Pensatori · 12 Ideologie · Zodiaco · Ere della Vita · Cerca in Tappe)"]
    UI -->|"Simposio"| SYMP["Simposio Tematico\n(9 Grandi Temi · 10 Tradizioni)"]
    UI -->|"Confronto"| COMP["VS Filosofico\n(15 Duelli · La Differenza Chiave)"]
    UI -->|"Influenze"| MAP["Mappa Influenze 100% Locale\n(Vista Focus · Mappa Completa 150%)"]
    UI -->|"Inchieste"| INQ["Perché è successo?\n(17 Dossier · Attualità RSS/Gemini · Cerca Live)"]
    UI -->|"Quaderno"| NOTES["Quaderno di Simon\n(Appunti Letteratura & Storia)"]
    UI -->|"Raccolta"| COLL["Raccolta Protetta da Login\n(Preferiti · Note · Citazioni · Inchieste Salvate)"]

    TRIO & ATLAS & INQ -->|"On-demand + Timeout 7s"| API["API Pubbliche & Cache IndexedDB LRU\n(Wikipedia · Wikiquote · Bibbia · Corano · OpenLibrary · MyMemory)"]
    COLL -->|"Auth Google / GitHub / Email"| SUPA[("Supabase Cloud Sync\n(public.mq_user_state · 8 colonne)")]
```

## Casi d'uso

```mermaid
flowchart LR
    V(["👤 Visitatore"])
    U(["🔐 Utente Loggato"])

    subgraph Libero["Consultazione libera (Local-First)"]
        UC1("Leggere il Trittico del Giorno, tradurre su richiesta ed esportare Card PNG")
        UC2("Esplorare Atlante: Orbite/Timeline, 86 Pensatori, Ideologie, Zodiaco & Ere della Vita")
        UC3("Cercare su Wikipedia e studiare in Tappe con Approfondisci")
        UC4("Navigare Simposio, Confronto VS Filosofico e Mappa Influenze")
        UC5("Consultare Inchieste Storiche, Attualità & Scenari e Quaderno di Simon")
        UC6("Registrarsi o accedere con Email, Google o GitHub")
    end

    subgraph Account["Area Personale & Cloud Sync"]
        UC7("Sbloccare la Raccolta Personale e sincronizzare multi-dispositivo")
        UC8("Salvare Preferiti, Note personali e creare Citazioni personalizzate")
        UC9("Aggiungere e rimuovere voci cercate nella Storia dell'Atlante")
        UC10("Salvare, riaprire e rimuovere Inchieste Storiche o cercate in Raccolta")
        UC11("Esportare/Importare backup JSON ed eliminare account e dati cloud (GDPR)")
    end

    V --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6
    U --> UC1 & UC2 & UC3 & UC4 & UC5
    U --> UC7 & UC8 & UC9 & UC10 & UC11
```

- **Supabase Auth (Email + Google + GitHub OAuth) & Cloud Sync Opzionale**: [src/lib/supabase.ts](src/lib/supabase.ts), [src/services/cloudSync.ts](src/services/cloudSync.ts) e [src/components/AuthModal.tsx](src/components/AuthModal.tsx) mantengono la piena fruibilità da ospite in modalità **Local-First**, mentre il login sblocca il merge non distruttivo e il Cloud Sync multi-dispositivo su `public.mq_user_state` (regione UE `eu-central-1`, Francoforte) con pulsante GDPR **Elimina account e dati cloud** (`delete_my_account`).
- **Rifinitura UX & Copy Pre-Deploy (Auto-scroll, Inchieste Salvabili & Copy Pulito)**: auto-scroll fluido (`scrollIntoView` + `scroll-mt-28` + pulsante **↑ Torna alle tappe / sezioni**) sui pannelli **Approfondisci →** sia in **Atlante** sia in **Inchieste**; copy completamente ripulito da tecnicismi SQL in `AuthModal` e nella vista **Raccolta Bloccata** (intestazione diretta, *Cloud Sync* pulito, riferimenti normativi riservati alla Privacy Policy); barra di ricerca in **Inchieste** ([src/components/HistoricalInquiriesSection.tsx](src/components/HistoricalInquiriesSection.tsx), [src/core/inquiryHelpers.ts](src/core/inquiryHelpers.ts)) con apertura diretta e focus automatico sul fatto cercato, sezioni deduplicate, **Morale della Storia** tematica espandibile e salvataggio login-gated **+ Salva nella Raccolta** sincronizzato dentro le 8 colonne JSONB esistenti di `public.mq_user_state` con tab dedicata **Inchieste Salvate** in [src/components/CollectionSection.tsx](src/components/CollectionSection.tsx).
- **Ricerca Atlante, Studio a Tappe Deduplicato, «+ Aggiungi alla Storia» & Approfondimento Completo**: [src/core/studySteps.ts](src/core/studySteps.ts), [src/services/liveWikiApi.ts](src/services/liveWikiApi.ts) e [src/components/AuthorsAtlasSection.tsx](src/components/AuthorsAtlasSection.tsx) classificano automaticamente le voci cercate su Wikipedia IT (*Persona* vs *Luogo / Mito / Evento / Concetto*), eliminano qualsiasi duplicazione tra Tappa 1 (*Panoramica & Definizione*) e Tappe 2..N (escludendo *Note*, *Bibliografia*, *Voci correlate*), permettono agli utenti loggati di salvare stabilmente nuove voci nel corso della storia dentro `public.mq_user_state.custom_atlas_authors` (con selettore d'Era, badge **Aggiunta da te** / **✓ Nella tua Storia** e **Rimuovi dalla Storia** sia in Vista Orbite sia in Vista Timeline; da ospite apre `AuthModal` e salva subito dopo il login) e offrono il pannello interattivo **Approfondisci →** con testo completo multi-paragrafo della sezione Wikipedia IT, navigazione `← Tappa precedente` / `Tappa successiva →` e link alla sezione originale.
- **Identità Visiva `MQ` & Rifiniture Pre-Deploy**: monogramma serif **MQ** in Navbar, Footer, Drawer Mobile, `AuthModal` e favicon vettoriale ad alto contrasto ([public/favicon.svg](public/favicon.svg)); header di **Atlante del Pensiero** organizzato su 2 livelli puliti (tab + barra controlli) senza tagli su `1366×768`; **Mappa Completa Influenze** inizializzata al **150%** con clipping rigoroso e centratura geometrica su `(width/2, height/2)`; **17 Dossier Storici** con autori tematicamente verificati e *La morale della storia* scritta su misura per ciascun dossier.
- **Catalogo Espanso (86 Pilastri Universali), Opera Simbolo (`signatureWork`) & Profilo Logico**: [src/data/seeds.ts](src/data/seeds.ts), [src/data/expandedAuthors.ts](src/data/expandedAuthors.ts), [src/data/authorEnrichment.ts](src/data/authorEnrichment.ts) e [src/data/authorCoreLogic.ts](src/data/authorCoreLogic.ts) coprono tutte le epoche da Omero, Esiodo, Saffo, Sun Tzu e Giulio Cesare fino a Isaac Newton, Einstein, Kafka, Orwell, Camus, Umberto Eco e Richard Feynman; il 100% degli autori include **Opera Simbolo**, `coreThesis`, `methodApproach`, **3–4 citazioni autentiche con fonte esatta** e ritratti reali verificati da Wikimedia Commons.
- **Atlante Multi-Percorso (Pensatori · Ideologie · Zodiaco & Origini · Ere della Vita)**: [src/components/AuthorsAtlasSection.tsx](src/components/AuthorsAtlasSection.tsx) integra senza appesantire la navbar il percorso **Zodiaco & Origini** ([src/data/zodiacData.ts](src/data/zodiacData.ts), [src/components/ZodiacOriginsSection.tsx](src/components/ZodiacOriginsSection.tsx): 12 segni con tavole celesti storiche *Urania's Mirror* 1825, filtro per Elemento, radici babilonesi e miti greco-romani) e la timeline **Origini & Ere della Vita** ([src/data/earthEras.ts](src/data/earthEras.ts), [src/components/LifeOriginsTimeline.tsx](src/components/LifeOriginsTimeline.tsx): 6 tappe dal Big Bang a *Homo sapiens* con scala visiva dei 4,54 miliardi di anni della Terra, ponte dal dossier *Big Bang* in Inchieste e ponte finale verso *Omero* in Pensatori).
- **Confronto con Box «LA DIFFERENZA CHIAVE» (Motore Logico a 2 Livelli)**: in [src/core/thinkerCompare.ts](src/core/thinkerCompare.ts) e [src/components/ThinkerCompareSection.tsx](src/components/ThinkerCompareSection.tsx) sono disponibili 15 duelli rapidi (inclusi *Giulio Cesare vs Sun Tzu*, *Newton vs Einstein*, *Galileo vs Newton*) e il box **LA DIFFERENZA CHIAVE** con 18 analisi curate su misura + motore deterministico basato su `coreThesis`, `methodApproach` e `signatureWork` per qualsiasi altra coppia.
- **Raccolta Protetta da Login (`mq_user_state`)**: [src/core/collectionGate.ts](src/core/collectionGate.ts) e [src/components/CollectionSection.tsx](src/components/CollectionSection.tsx) mantengono libera la consultazione da ospite mostrando l'icona lucchetto su **Raccolta** e la vista **Raccolta Bloccata** con replay automatico di preferiti/note/citazioni personali subito dopo il login in [src/components/AuthModal.tsx](src/components/AuthModal.tsx).
- **Le 3 Espansioni Culturali (100% Local-First)**: **Simposio Tematico** ([src/components/SymposiumSection.tsx](src/components/SymposiumSection.tsx)) con **9 grandi temi universali** (inclusi *Amore, Desiderio & Bellezza*, *Guerra, Destino & Memoria*, *Scienza, Dubbio & Verità*) e **10 filoni**; **Confronto tra Pensatori — VS Filosofico** ([src/components/ThinkerCompareSection.tsx](src/components/ThinkerCompareSection.tsx)) con selettore ordinato in Portal (`z-[100]`), **13 confronti rapidi**, *Opera Simbolo* affiancata e *Punti di Rottura Diretti*; **Mappa Interattiva delle Influenze** ([src/components/InfluenceMapSection.tsx](src/components/InfluenceMapSection.tsx)) su **83 nodi** con **Vista Focus (Ego-Grafo)** e **Mappa Completa** Pan & Zoom 100% locale.
- **12 Ideologie & Correnti storicamente verificate**: in [src/data/ideologies.ts](src/data/ideologies.ts) (inclusi *Umanesimo*, *Illuminismo*, *Socialismo*, *Esistenzialismo*, *Stoicismo*) ogni pensatore collegato riporta un micro-badge di ruolo esplicito (**Teorico**, **Critico** o **Precursore**).
- **17 Inchieste Storiche & Pipeline Automatica Attualità (`RSS + Gemini + GitHub Actions`)**: in [src/components/HistoricalInquiriesSection.tsx](src/components/HistoricalInquiriesSection.tsx) tutti i **17 Dossier Storici** (inclusi *Caduta dell'Impero Romano d'Occidente*, *Peste Nera 1348*, *Gutenberg*, *Progetto Manhattan*, *Muro di Berlino*) usano immagini reali ad alta risoluzione da Wikimedia Commons, affiancati dal tab **Attualità & Scenari** alimentato da [public/data/live-investigations.json](public/data/live-investigations.json) e aggiornato da [scripts/update-investigations.mjs](scripts/update-investigations.mjs) e [.github/workflows/update-investigations.yml](.github/workflows/update-investigations.yml).
- **Tour Guidati con `driver.js` (Auto-start post-intro & Step Mobile `☰`)**: [src/components/GuidedTour.tsx](src/components/GuidedTour.tsx) e [src/services/guidedTours.ts](src/services/guidedTours.ts) attendono il termine naturale dell'intro (`mq:intro-done` / `window.__mqIntroPlayed`, senza mai sovrapporsi all'animazione iniziale) e avviano il **Tour generale** dopo un respiro di 300 ms (step 1 centrato *Benvenuto su Memorable Quotes!*, step 2 mobile dedicato sul pulsante hamburger `[data-tour="mobile-menu-trigger"]` mostrato **solo** quando visibile su mobile, resistente a React StrictMode e subpath GitHub Pages, `z-index: 320`, scrittura in `localStorage` solo su *Non mostrare più* o completamento *Fine*), attivano i **Mini-Tour contestuali** al cambio sezione e consentono il riavvio manuale in qualsiasi momento dal pulsante **`?`** nella Navbar (verificati da [e2e/guided-tour.mjs](e2e/guided-tour.mjs)).
- **Conformità GDPR & ePrivacy (Livello 1 — Default Pulito)**: font 100% self-hosted (`@fontsource/instrument-serif`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono` — nessuna chiamata a Google Fonts CDN), traduzione **MyMemory** rigorosamente *on-demand* solo su click esplicito dell'utente (con blocco di warning/errori di quota), informativa [src/components/PrivacyPolicyModal.tsx](src/components/PrivacyPolicyModal.tsx) nel footer (con link a GitHub, Portfolio e Dev.Roadmaps) e pulsante **Cancella tutti i dati locali e la cache**.
- **Hardening API & Cache IndexedDB LRU**: [src/services/apiCache.ts](src/services/apiCache.ts) memorizza le risposte API su **IndexedDB** (policy LRU max 100 chiavi, TTL 7 giorni) evitando `QuotaExceededError` in `localStorage`; [src/services/liveWikiApi.ts](src/services/liveWikiApi.ts) applica timeout unificati (`7s` via `AbortController`) su tutte le 6 API pubbliche e un parser HTML difensivo per Wikiquote con fallback locale; [src/state/useCollection.ts](src/state/useCollection.ts) limita la sola cronologia automatica alle ultime 150 voci proteggendo sempre Preferiti, Note e Citazioni manuali.
- **Design Mobile-First (`390×844`), Intro Completa & Canvas 3D**: header compatto su 1 riga (56px con drawer hamburger `data-tour="mobile-menu-trigger"` su mobile, 64px desktop); [src/components/WebGLEditorialCanvas.tsx](src/components/WebGLEditorialCanvas.tsx) si mette in pausa su `document.hidden`, limita `dpr <= 1.5` e rispetta `prefers-reduced-motion`; [src/components/CinematicIntroExperience.tsx](src/components/CinematicIntroExperience.tsx) mostra la stessa intro cinematografica completa (`fixed inset-0 h-[100dvh] w-full z-[400]`, supporto `safe-area`, `0px` overflow) sia su desktop sia su mobile `390×844` con tasto *Salta* sempre cliccabile e sincronizzazione `mq:intro-done`.
- **Sistema Solare Anti-Collisione (Desktop) & Vista Timeline (Mobile)**: in [src/components/AuthorsAtlasSection.tsx](src/components/AuthorsAtlasSection.tsx) il Sistema Solare è in primo piano con sole radiale luminoso, 16 Costellazioni cronologiche distribuite su 3 orbite anti-collisione con tooltip HUD al passaggio del mouse e pillola separata **Ideologie**; su mobile (`< 768px`) apre di default in **Vista Timeline / Card per Era** con switch manuale verso **Vista Orbite**.
- **Trittico Giornaliero, Condivisione PNG (`1080×1350`) & Separazione Quaderno / Raccolta**: la Home mostra il Trittico (*Storia, Bibbia, Corano*) in griglia `1→3` colonne con orologio isolato e [src/components/QuoteBentoSheet.tsx](src/components/QuoteBentoSheet.tsx) dotato di **Copia con fonte** ed **Esporta Card PNG** ([src/services/quoteCardExport.ts](src/services/quoteCardExport.ts)). Il **Quaderno** ([src/components/SimonNotesSection.tsx](src/components/SimonNotesSection.tsx)) è interamente dedicato agli appunti «Simon dice...», mentre la **Raccolta** ([src/components/CollectionSection.tsx](src/components/CollectionSection.tsx)) riunisce **Preferiti & Note**, **Cronologia Scoperte**, **Aggiunte da Me** ed **Export/Import JSON**.
- **Inchieste Storiche («Perché è successo?»)**: in [src/components/HistoricalInquiriesSection.tsx](src/components/HistoricalInquiriesSection.tsx) titoli compatti senza troncamenti, cover grafiche editoriali di categoria (o ritratti verificati) e badge esplicito **Dossier curato** vs **Live da Wikipedia**.
- **Il Quaderno degli Appunti di Simon («Simon dice...»)**: in [src/components/SimonNotesSection.tsx](src/components/SimonNotesSection.tsx) e [src/data/simonNotes.ts](src/data/simonNotes.ts) sono raccolti, ordinati e rielaborati gli appunti scolastici di Simon su Letteratura dell'Ottocento e del Novecento, Storia contemporanea (da Owen, Marx e Bismarck fino a Giolitti, Prima Guerra Mondiale, Fascismo, Repubblica di Weimar e Seconda Guerra Mondiale) e laboratorio di argomentazione, collegati direttamente alle schede dei poeti.
- **Sezione *"Perché è successo?"* con Ironia, Metafore e Ripercussioni nel Presente**: raccoglie in [src/components/HistoricalInquiriesSection.tsx](src/components/HistoricalInquiriesSection.tsx) casi curiosi e magnetici dal Big Bang al 2000 AD.

## Setup e sviluppo locale

Richiede **Node.js 20+** e **npm**.


## Struttura del progetto

```text
.
|- docs/
|  '- progettazione-uml-er.md            # Diagrammi Mermaid dell'albero cronologico e delle sottocartelle
|- public/
|  '- 404.html                           # Fallback GitHub Pages
|- src/
|  |- components/
|  |  |- WebGLEditorialCanvas.tsx          # Shader WebGL GLSL interattivo (parallasse mouse, scroll e tema)
|  |  |- CinematicIntroExperience.tsx      # Preloader "made by Simon Kola" + Intro scrollytelling orizzontale
|  |  |- AuthorPortrait.tsx                # Ritratto/Fotografia dei personaggi storici
|  |  |- AuthorsAtlasSection.tsx         # Linea del Tempo (Big Bang → 2000 AD), Sottocartelle e Collegamenti
|  |  |- HistoricalInquiriesSection.tsx  # Sezione "Perché è successo?" con paradossi e ripercussioni oggi
|  |  |- SimonNotesSection.tsx           # Il Quaderno degli Appunti di Simon («Simon dice...») e Preferiti
|  |  |- QuoteBentoSheet.tsx             # Scheda Bento con traduttore multilingua
|  |  '- AddCustomQuoteModal.tsx         # Modale per aggiungere citazioni personali
|  |- core/
|  |  |- types.ts                        # Modelli di dominio TypeScript
|  |  |- quoteEngine.ts                  # Selezione giornaliera (Storia + Bibbia + Corano) e filtri
|  |  '- quoteEngine.test.ts             # Unit test Vitest
|  |- data/
|  |  |- seeds.ts                        # Ere, Sottocartelle, Autori e Casistiche
|  |  '- simonNotes.ts                   # Appunti scolastici di Simon rielaborati e collegati ai poeti
|  |- services/
|  |  '- liveWikiApi.ts                  # Client dinamico con sintesi agili e caching locale
|  |- state/
|  |  '- useCollection.ts                # Persistenza in localStorage
|  |- App.tsx                            # Shell principale dell'applicazione
|  '- index.css                          # Design system Awwwards
'- .github/workflows/deploy.yml          # CI/CD automatico per GitHub Pages
```

## Messa in produzione (Deploy)

Il workflow `.github/workflows/deploy.yml` esegue automaticamente i test (`npm test`), compila il bundle (`npm run build`) e pubblica la cartella `./dist` su **GitHub Pages** ad ogni push sul branch `main`.
