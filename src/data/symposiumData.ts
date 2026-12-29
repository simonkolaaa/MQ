export type SymposiumThemeId =
  | 'liberta'
  | 'dolore_resilienza'
  | 'tempo'
  | 'conoscenza'
  | 'giustizia'
  | 'felicita'
  | 'amore_bellezza'
  | 'guerra_destino_memoria'
  | 'scienza_dubbio_verita';

export type SymposiumTradition =
  | 'Filosofia Greca'
  | 'Stoicismo'
  | 'Cristianesimo'
  | 'Islam (Corano)'
  | 'Buddhismo & Taoismo'
  | 'Illuminismo'
  | 'Esistenzialismo & ’800'
  | 'Coscienza Civile ’900'
  | 'Letteratura Universale'
  | 'Scienza & Metodo';

export interface SymposiumThemeMeta {
  id: SymposiumThemeId;
  label: string;
  question: string;
  synthesis: string;
}

export interface SymposiumEntry {
  id: string;
  themeId: SymposiumThemeId;
  tradition: SymposiumTradition;
  authorName: string;
  authorId?: string;
  work: string;
  yearLabel: string;
  quote: string;
  keyInsight: string;
}

export const SYMPOSIUM_THEMES: SymposiumThemeMeta[] = [
  {
    id: 'liberta',
    label: 'Libertà',
    question: 'Che cosa rende davvero libero un essere umano?',
    synthesis:
      'Dalla padronanza interiore degli Stoici all’autonomia razionale di Kant, fino alla verità che libera nel Vangelo e al distacco orientale: la libertà raramente coincide col fare ciò che si vuole, ma col non essere schiavi delle proprie paure.',
  },
  {
    id: 'dolore_resilienza',
    label: 'Dolore & Resilienza',
    question: 'Come attraversare la sofferenza senza esserne distrutti?',
    synthesis:
      'Le tradizioni convergono su un punto: il dolore non si cancella con l’illusione, ma si trasforma cambiando lo sguardo — accettazione lucida nello Stoicismo, sollievo dopo la difficoltà nel Corano, compassione e testimonianza nel ’900.',
  },
  {
    id: 'tempo',
    label: 'Tempo',
    question: 'Perché il tempo ci sfugge e come abitarlo davvero?',
    synthesis:
      'Eraclito lo legge come fiume incessante, il Qoelet come ritmo delle stagioni, Seneca come l’unico bene di cui siamo avari, Agostino come distensione dell’anima tra memoria e attesa.',
  },
  {
    id: 'conoscenza',
    label: 'Conoscenza',
    question: 'Come distinguere il sapere vero dall’illusione?',
    synthesis:
      'Dal "so di non sapere" socratico all’imperativo coranico "Leggi!" fino al "Sapere aude" di Kant e al dubbio di Pascal: la conoscenza autentica nasce sempre dall’umiltà di mettere in discussione le proprie certezze.',
  },
  {
    id: 'giustizia',
    label: 'Giustizia',
    question: 'La legge coincide con la giustizia o può tradirla?',
    synthesis:
      'Dalla legge non scritta di Antigone e dalla Repubblica di Platone al realismo di Machiavelli, fino alla banalità del male di Arendt e al coraggio civile di Falcone: la giustizia richiede coscienza critica, non cieca obbedienza.',
  },
  {
    id: 'felicita',
    label: 'Felicità',
    question: 'La felicità è piacere, virtù, armonia o assenza di dolore?',
    synthesis:
      'Aristotele la chiama fioritura (eudaimonia), il Taoismo armonia col corso naturale, Leopardi attesa fragile del sabato del villaggio, Spinoza gioia che nasce dal comprendere.',
  },
  {
    id: 'amore_bellezza',
    label: 'Amore, Desiderio & Bellezza',
    question: 'Perché il desiderio e la bellezza ci trasformano più della ragione?',
    synthesis:
      'Da Saffo che elegge "ciò che si ama" a cosa più bella sulla terra, fino a Virgilio, Petrarca, Dante, Dostoevskij e Oscar Wilde: l’amore è insieme ferita, misura del valore e slancio verso ciò che dura.',
  },
  {
    id: 'guerra_destino_memoria',
    label: 'Guerra, Strategia & Destino',
    question: 'Cosa decide la sorte di un conflitto e cosa resta della memoria umana?',
    synthesis:
      'Sun Tzu insegna a vincere senza combattere, Giulio Cesare esalta decisione e rapidità, Omero e Tucidide svelano la tragedia della forza, mentre Tolstoj, Orwell e Camus difendono pazienza e memoria contro la disumanizzazione.',
  },
  {
    id: 'scienza_dubbio_verita',
    label: 'Scienza, Dubbio & Verità',
    question: 'Come nasce una verità scientifica capace di correggere sé stessa?',
    synthesis:
      'Da Lucrezio a Galileo, Cartesio, Darwin, Einstein e Richard Feynman: la scienza non è un dogma infallibile ma l’arte rigorosa del dubbio, dell’esperimento e della meraviglia davanti al mistero della natura.',
  },
];

export const SYMPOSIUM_TRADITIONS: SymposiumTradition[] = [
  'Filosofia Greca',
  'Stoicismo',
  'Cristianesimo',
  'Islam (Corano)',
  'Buddhismo & Taoismo',
  'Illuminismo',
  'Esistenzialismo & ’800',
  'Coscienza Civile ’900',
  'Letteratura Universale',
  'Scienza & Metodo',
];

export const SYMPOSIUM_ENTRIES: SymposiumEntry[] = [
  // ================= LIBERTÀ =================
  {
    id: 'sym-lib-epitteto',
    themeId: 'liberta',
    tradition: 'Stoicismo',
    authorName: 'Epitteto',
    authorId: 'epitteto',
    work: 'Manuale (Enchiridion)',
    yearLabel: 'II sec. AD',
    quote:
      'Nessuno è libero se non è padrone di sé stesso. Alcune cose dipendono da noi, altre non dipendono da noi.',
    keyInsight:
      'Da ex schiavo, Epitteto sposta la libertà dalle catene esterne al governo dei propri giudizi interiori.',
  },
  {
    id: 'sym-lib-kant',
    themeId: 'liberta',
    tradition: 'Illuminismo',
    authorName: 'Immanuel Kant',
    authorId: 'kant',
    work: 'Risposta alla domanda: che cos’è l’Illuminismo?',
    yearLabel: '1784 AD',
    quote:
      'L’Illuminismo è l’uscita dell’uomo dallo stato di minorità di cui egli stesso è colpevole. Abbi il coraggio di servirti della tua propria intelligenza!',
    keyInsight:
      'La libertà è autonomia: darsi da soli la legge morale attraverso la ragione, senza delegare il pensiero.',
  },
  {
    id: 'sym-lib-giovanni',
    themeId: 'liberta',
    tradition: 'Cristianesimo',
    authorName: 'Vangelo secondo Giovanni',
    work: 'Giovanni 8,32',
    yearLabel: 'I sec. AD',
    quote: 'Conoscerete la verità e la verità vi farà liberi.',
    keyInsight:
      'La libertà cristiana non è arbitrio individuale, ma liberazione interiore fondata sulla verità.',
  },
  {
    id: 'sym-lib-spinoza',
    themeId: 'liberta',
    tradition: 'Illuminismo',
    authorName: 'Baruch Spinoza',
    authorId: 'spinoza',
    work: 'Trattato teologico-politico',
    yearLabel: '1670 AD',
    quote:
      'Il fine dello Stato non è dominare gli uomini né trattenerli col terrore, ma liberare ciascuno dalla paura. Il vero fine dello Stato è la libertà.',
    keyInsight:
      'Spinoza difende la libertà di pensiero come fondamento stesso della pace civile.',
  },
  {
    id: 'sym-lib-buddha',
    themeId: 'liberta',
    tradition: 'Buddhismo & Taoismo',
    authorName: 'Dhammapada (Tradizione Buddhista)',
    work: 'Dhammapada, v. 103',
    yearLabel: 'III sec. a.C.',
    quote:
      'Chi vince mille uomini in battaglia è un conquistatore; ma chi vince sé stesso è il più grande dei vincitori.',
    keyInsight:
      'La liberazione (Moksha/Nirvana) passa dallo sciogliere l’attaccamento egoico, in sorprendente sintonia con Epitteto.',
  },

  // ================= DOLORE & RESILIENZA =================
  {
    id: 'sym-dol-marco',
    themeId: 'dolore_resilienza',
    tradition: 'Stoicismo',
    authorName: 'Marco Aurelio',
    authorId: 'marco-aurelio',
    work: 'Colloqui con sé stesso',
    yearLabel: '170–180 AD',
    quote:
      'L’impedimento all’azione fa avanzare l’azione. Ciò che si frappone sulla via diventa la via.',
    keyInsight:
      'L’imperatore trasforma ogni ostacolo in materia prima per esercitare lucidità e carattere.',
  },
  {
    id: 'sym-dol-corano',
    themeId: 'dolore_resilienza',
    tradition: 'Islam (Corano)',
    authorName: 'Corano · Sura Ash-Sharh',
    work: 'Sura 94,5–6',
    yearLabel: 'VII sec. AD',
    quote:
      'In verità, accanto alla difficoltà c’è la facilità. Sì, accanto alla difficoltà c’è la facilità.',
    keyInsight:
      'La ripetizione araba sottolinea che il sollievo non arriva solo dopo la prova, ma coesiste già dentro la prova stessa.',
  },
  {
    id: 'sym-dol-nietzsche',
    themeId: 'dolore_resilienza',
    tradition: 'Esistenzialismo & ’800',
    authorName: 'Friedrich Nietzsche',
    authorId: 'nietzsche',
    work: 'La gaia scienza',
    yearLabel: '1882 AD',
    quote:
      'Amor fati: che questo sia d’ora innanzi il mio amore! Non voglio fare guerra al brutto, voglio essere un giorno soltanto uno che dice sì.',
    keyInsight:
      'Invece di subire il destino o fuggirlo, Nietzsche propone di abbracciare la vita intera con le sue ferite.',
  },
  {
    id: 'sym-dol-levi',
    themeId: 'dolore_resilienza',
    tradition: 'Coscienza Civile ’900',
    authorName: 'Primo Levi',
    authorId: 'primo-levi',
    work: 'Se questo è un uomo',
    yearLabel: '1947 AD',
    quote:
      'Proprio perché il Lager è una grande macchina per ridurci a bestie, noi bestie non dobbiamo diventare.',
    keyInsight:
      'La resistenza morale passa dalla dignità quotidiana e dalla lucidità della testimonianza.',
  },
  {
    id: 'sym-dol-laozi',
    themeId: 'dolore_resilienza',
    tradition: 'Buddhismo & Taoismo',
    authorName: 'Laozi',
    work: 'Dao De Jing, cap. 78',
    yearLabel: 'VI–IV sec. a.C.',
    quote:
      'Nulla al mondo è più morbido e cedevole dell’acqua; eppure nell’attaccare il duro e il forte nulla può superarla.',
    keyInsight:
      'La resilienza taoista è flessibilità: ciò che è rigido si spezza, ciò che scorre dura.',
  },

  // ================= TEMPO =================
  {
    id: 'sym-tmp-eraclito',
    themeId: 'tempo',
    tradition: 'Filosofia Greca',
    authorName: 'Eraclito',
    authorId: 'eraclito',
    work: 'Frammenti (DK 22 B91)',
    yearLabel: 'V sec. a.C.',
    quote:
      'Non si può discendere due volte nel medesimo fiume: tutto scorre (Pánta rheî).',
    keyInsight:
      'Il tempo non è un contenitore statico ma divenire continuo in cui cambiano sia il mondo sia chi osserva.',
  },
  {
    id: 'sym-tmp-seneca',
    themeId: 'tempo',
    tradition: 'Stoicismo',
    authorName: 'Lucio Anneo Seneca',
    authorId: 'seneca',
    work: 'De brevitate vitae',
    yearLabel: '49 AD',
    quote:
      'Non è che abbiamo poco tempo: è che ne sprechiamo molto. La vita è abbastanza lunga se viene investita tutta bene.',
    keyInsight:
      'Seneca ribalta il lamento sulla brevità della vita: siamo gelosi del denaro ma regaliamo il nostro tempo a chiunque.',
  },
  {
    id: 'sym-tmp-qoelet',
    themeId: 'tempo',
    tradition: 'Cristianesimo',
    authorName: 'Qoelet (Ecclesiaste)',
    work: 'Qoelet 3,1',
    yearLabel: 'III sec. a.C.',
    quote:
      'Per ogni cosa c’è il suo momento, il suo tempo per ogni faccenda sotto il cielo.',
    keyInsight:
      'La sapienza biblica invita a riconoscere il ritmo opportuno delle stagioni invece di forzarle.',
  },
  {
    id: 'sym-tmp-agostino',
    themeId: 'tempo',
    tradition: 'Cristianesimo',
    authorName: 'Sant’Agostino d’Ippona',
    authorId: 'agostino',
    work: 'Confessioni, Libro XI',
    yearLabel: '398 AD',
    quote:
      'Che cos’è dunque il tempo? Se nessuno me lo chiede, lo so; se voglio spiegarlo a chi me lo chiede, non lo so più.',
    keyInsight:
      'Agostino scopre il tempo psicologico: passato come memoria, presente come attenzione, futuro come attesa.',
  },
  {
    id: 'sym-tmp-ungaretti',
    themeId: 'tempo',
    tradition: 'Coscienza Civile ’900',
    authorName: 'Giuseppe Ungaretti',
    authorId: 'ungaretti',
    work: 'L’Allegria (Soldati)',
    yearLabel: '1918 AD',
    quote: 'Si sta come d’autunno sugli alberi le foglie.',
    keyInsight:
      'In quattro versi essenziali la precarietà del tempo umano diventa immagine universale.',
  },

  // ================= CONOSCENZA =================
  {
    id: 'sym-con-socrate',
    themeId: 'conoscenza',
    tradition: 'Filosofia Greca',
    authorName: 'Socrate',
    authorId: 'socrate',
    work: 'Apologia di Socrate',
    yearLabel: '399 a.C.',
    quote: 'Una vita senza ricerca non è degna di essere vissuta.',
    keyInsight:
      'Il dialogo critico (maieutica) trasforma la consapevolezza dei propri limiti nel vero inizio del sapere.',
  },
  {
    id: 'sym-con-corano',
    themeId: 'conoscenza',
    tradition: 'Islam (Corano)',
    authorName: 'Corano · Sura Al-‘Alaq',
    work: 'Sura 96,1–4',
    yearLabel: '610 AD',
    quote:
      'Leggi! In nome del tuo Signore che ha creato, che ha insegnato mediante il calamo.',
    keyInsight:
      'La prima parola della rivelazione coranica (Iqra’ — Leggi) pone lo studio e la scrittura al centro della dignità umana.',
  },
  {
    id: 'sym-con-pascal',
    themeId: 'conoscenza',
    tradition: 'Illuminismo',
    authorName: 'Blaise Pascal',
    authorId: 'pascal',
    work: 'Pensieri',
    yearLabel: '1670 AD',
    quote:
      'L’uomo non è che una canna, la più fragile della natura; ma è una canna che pensa.',
    keyInsight:
      'La grandezza umana non risiede nella forza fisica ma nella coscienza capace di abbracciare l’universo.',
  },
  {
    id: 'sym-con-bruno',
    themeId: 'conoscenza',
    tradition: 'Illuminismo',
    authorName: 'Giordano Bruno',
    authorId: 'giordano-bruno',
    work: 'De l’infinito, universo e mondi',
    yearLabel: '1584 AD',
    quote:
      'Non è la materia che genera il pensiero, ma il coraggio di alzare lo sguardo oltre i confini stabiliti.',
    keyInsight:
      'Rompere le sfere chiuse del dogma apre la strada alla rivoluzione scientifica moderna.',
  },
  {
    id: 'sym-con-zhuangzi',
    themeId: 'conoscenza',
    tradition: 'Buddhismo & Taoismo',
    authorName: 'Zhuangzi',
    work: 'Zhuangzi, cap. 2',
    yearLabel: 'IV sec. a.C.',
    quote:
      'Sognai di essere una farfalla, e al risveglio non sapevo più se ero un uomo che aveva sognato di essere farfalla o una farfalla che sogna di essere uomo.',
    keyInsight:
      'Il paradosso orientale insegna la relatività della prospettiva e l’apertura mentale.',
  },

  // ================= GIUSTIZIA =================
  {
    id: 'sym-giu-sofocle',
    themeId: 'giustizia',
    tradition: 'Filosofia Greca',
    authorName: 'Sofocle',
    authorId: 'sofocle',
    work: 'Antigone',
    yearLabel: '442 a.C.',
    quote:
      'Non credevo che i tuoi decreti avessero tanta forza da poter sovvertire le leggi non scritte e incrollabili degli dèi.',
    keyInsight:
      'Antigone inaugura il conflitto eterno tra legge positiva dello Stato e coscienza morale universale.',
  },
  {
    id: 'sym-giu-corano',
    themeId: 'giustizia',
    tradition: 'Islam (Corano)',
    authorName: 'Corano · Sura Al-Ma’ida',
    work: 'Sura 5,32',
    yearLabel: 'VII sec. AD',
    quote:
      'Chi uccide una sola anima è come se avesse ucciso l’umanità intera; e chi salva una vita è come se avesse salvato l’umanità intera.',
    keyInsight:
      'Ogni singola vita umana ha un valore indivisibile che nessuna logica collettiva può sacrificare.',
  },
  {
    id: 'sym-giu-arendt',
    themeId: 'giustizia',
    tradition: 'Coscienza Civile ’900',
    authorName: 'Hannah Arendt',
    authorId: 'arendt',
    work: 'La banalità del male',
    yearLabel: '1963 AD',
    quote:
      'La tristissima verità è che gran parte del male viene compiuto da persone che non decidono mai di essere buone o cattive.',
    keyInsight:
      'L’assenza di pensiero critico trasforma l’obbedienza burocratica nel peggior nemico della giustizia.',
  },
  {
    id: 'sym-giu-falcone',
    themeId: 'giustizia',
    tradition: 'Coscienza Civile ’900',
    authorName: 'Giovanni Falcone',
    authorId: 'giovanni-falcone',
    work: 'Interviste e scritti civili',
    yearLabel: '1991 AD',
    quote:
      'Gli uomini passano, le idee restano. Restano le loro tensioni morali e continueranno a camminare sulle gambe di altri uomini.',
    keyInsight:
      'La giustizia non è eroismo solitario ma metodo, istituzioni solide e memoria condivisa.',
  },
  {
    id: 'sym-giu-voltaire',
    themeId: 'giustizia',
    tradition: 'Illuminismo',
    authorName: 'Voltaire',
    authorId: 'voltaire',
    work: 'Trattato sulla tolleranza',
    yearLabel: '1763 AD',
    quote:
      'Che cos’è la tolleranza? È l’appannaggio dell’umanità. Siamo tutti impastati di debolezze e di errori: perdoniamoci reciprocamente le nostre sciocchezze.',
    keyInsight:
      'La giustizia illuminista nasce dal diritto al dissenso e dal rifiuto del fanatismo.',
  },

  // ================= FELICITÀ =================
  {
    id: 'sym-fel-aristotele',
    themeId: 'felicita',
    tradition: 'Filosofia Greca',
    authorName: 'Aristotele',
    authorId: 'aristotele',
    work: 'Etica Nicomachea',
    yearLabel: 'IV sec. a.C.',
    quote:
      'La felicità (eudaimonia) non è un’emozione passeggera, ma un’attività dell’anima secondo virtù lungo una vita compiuta.',
    keyInsight:
      'Per Aristotele la felicità si costruisce con le abitudini e l’equilibrio, non inseguendo il piacere istantaneo.',
  },
  {
    id: 'sym-fel-leopardi',
    themeId: 'felicita',
    tradition: 'Esistenzialismo & ’800',
    authorName: 'Giacomo Leopardi',
    authorId: 'leopardi',
    work: 'Zibaldone & Canti',
    yearLabel: '1829 AD',
    quote:
      'Il piacere è sempre passato o futuro, non mai presente: la gioia più viva abita l’attesa e l’immaginazione.',
    keyInsight:
      'Leopardi svela la struttura paradossale del desiderio umano e invita alla solidarietà nella "social catena".',
  },
  {
    id: 'sym-fel-schopenhauer',
    themeId: 'felicita',
    tradition: 'Esistenzialismo & ’800',
    authorName: 'Arthur Schopenhauer',
    authorId: 'schopenhauer',
    work: 'Aforismi sulla saggezza della vita',
    yearLabel: '1851 AD',
    quote:
      'Ciò che rende davvero ricchi non è quanto possediamo né ciò che gli altri pensano di noi, ma ciò che siamo interiormente.',
    keyInsight:
      'Ridurre la dipendenza dal giudizio altrui e coltivare la mente è la difesa più solida contro la noia e il dolore.',
  },
  {
    id: 'sym-fel-dante',
    themeId: 'felicita',
    tradition: 'Cristianesimo',
    authorName: 'Dante Alighieri',
    authorId: 'dante-alighieri',
    work: 'Divina Commedia (Paradiso XXXIII)',
    yearLabel: '1321 AD',
    quote: 'L’amor che move il sole e l’altre stelle.',
    keyInsight:
      'La pienezza coincide con l’armonia della volontà umana nel desiderio di bene e bellezza.',
  },
  {
    id: 'sym-fel-buddha',
    themeId: 'felicita',
    tradition: 'Buddhismo & Taoismo',
    authorName: 'Tradizione Taoista · Laozi',
    work: 'Dao De Jing, cap. 33',
    yearLabel: 'VI–IV sec. a.C.',
    quote: 'Chi sa accontentarsi è davvero ricco.',
    keyInsight:
      'La serenità nasce dal senso della misura, liberandosi dalla corsa infinita all’accumulo.',
  },

  // ================= AMORE, DESIDERIO & BELLEZZA =================
  {
    id: 'sym-amo-saffo',
    themeId: 'amore_bellezza',
    tradition: 'Letteratura Universale',
    authorName: 'Saffo',
    authorId: 'saffo',
    work: 'Frammento 16 Voigt',
    yearLabel: 'VII–VI sec. a.C.',
    quote:
      'Dicono alcuni che uno stuolo di cavalieri, altri di fanti, altri di navi sia sulla terra nera la cosa più bella: io dico invece ciò che si ama.',
    keyInsight:
      'Saffo rovescia i valori guerrieri dell’epica: la vera misura della bellezza non è la potenza militare ma lo sguardo innamorato.',
  },
  {
    id: 'sym-amo-virgilio',
    themeId: 'amore_bellezza',
    tradition: 'Letteratura Universale',
    authorName: 'Publio Virgilio Marone',
    authorId: 'virgilio',
    work: 'Bucoliche, X, 69',
    yearLabel: '39 a.C.',
    quote: 'L’amore vince tutto: cediamo anche noi all’amore (Omnia vincit Amor).',
    keyInsight:
      'Nell’ultima ecloga Virgilio riconosce la potenza invincibile del desiderio che nessuna difesa razionale può piegare.',
  },
  {
    id: 'sym-amo-petrarca',
    themeId: 'amore_bellezza',
    tradition: 'Letteratura Universale',
    authorName: 'Francesco Petrarca',
    authorId: 'petrarca',
    work: 'Canzoniere, Sonetto CXXXIV',
    yearLabel: 'XIV sec. AD',
    quote:
      'Pace non trovo, et non ò da far guerra; e temo, et spero; et ardo, et son un ghiaccio.',
    keyInsight:
      'Petrarca trasforma il dissidio amoroso in anatomia moderna della coscienza divisa tra opposti.',
  },
  {
    id: 'sym-amo-dostoevskij',
    themeId: 'amore_bellezza',
    tradition: 'Esistenzialismo & ’800',
    authorName: 'Fëdor Dostoevskij',
    authorId: 'dostoevskij',
    work: 'L’idiota, Parte III, cap. 5',
    yearLabel: '1869 AD',
    quote: 'La bellezza salverà il mondo.',
    keyInsight:
      'Per Dostoevskij la bellezza autentica non è ornamento estetico ma splendore morale capace di risvegliare la compassione.',
  },
  {
    id: 'sym-amo-wilde',
    themeId: 'amore_bellezza',
    tradition: 'Letteratura Universale',
    authorName: 'Oscar Wilde',
    authorId: 'oscar-wilde',
    work: 'Il ventaglio di Lady Windermere, Atto III',
    yearLabel: '1892 AD',
    quote: 'Siamo tutti nel fango, ma alcuni di noi guardano le stelle.',
    keyInsight:
      'Dietro l’ironia brillante, Wilde difende lo slancio verso la bellezza come riscatto dalla mediocrità.',
  },

  // ================= GUERRA, STRATEGIA & DESTINO =================
  {
    id: 'sym-gue-suntzu',
    themeId: 'guerra_destino_memoria',
    tradition: 'Buddhismo & Taoismo',
    authorName: 'Sun Tzu',
    authorId: 'sun-tzu',
    work: 'L’arte della guerra, cap. III',
    yearLabel: 'V sec. a.C.',
    quote:
      'La suprema eccellenza consiste nel piegare la resistenza del nemico senza combattere.',
    keyInsight:
      'La strategia orientale classica preferisce l’intelligenza, la conoscenza dell’avversario e la prevenzione allo scontro distruttivo.',
  },
  {
    id: 'sym-gue-cesare',
    themeId: 'guerra_destino_memoria',
    tradition: 'Letteratura Universale',
    authorName: 'Gaio Giulio Cesare',
    authorId: 'giulio-cesare',
    work: 'De bello Gallico, III, 18',
    yearLabel: 'I sec. a.C.',
    quote: 'Gli uomini credono quasi sempre volentieri a ciò che desiderano.',
    keyInsight:
      'Cesare coglie il punto debole psicologico di ogni avversario: l’autoinganno è il primo alleato di chi legge lucidamente il campo.',
  },
  {
    id: 'sym-gue-omero',
    themeId: 'guerra_destino_memoria',
    tradition: 'Letteratura Universale',
    authorName: 'Omero',
    authorId: 'omero',
    work: 'Iliade, Libro VI, vv. 146-149',
    yearLabel: 'VIII sec. a.C.',
    quote:
      'Come le generazioni delle foglie, così sono quelle degli uomini: le une il vento getta a terra, altre la selva fiorente ne genera quando torna la primavera.',
    keyInsight:
      'Nel cuore del poema guerriero, Omero introduce una compassione cosmica verso la brevità di ogni vita umana.',
  },
  {
    id: 'sym-gue-tucidide',
    themeId: 'guerra_destino_memoria',
    tradition: 'Filosofia Greca',
    authorName: 'Tucidide',
    authorId: 'tucidide',
    work: 'La guerra del Peloponneso, III, 82',
    yearLabel: 'V sec. a.C.',
    quote:
      'La guerra è una maestra violenta che adatta le passioni dei più alle circostanze del momento.',
    keyInsight:
      'Tucidide mostra come il conflitto armato corrompa non solo le città, ma il significato stesso delle parole morali.',
  },
  {
    id: 'sym-gue-tolstoj',
    themeId: 'guerra_destino_memoria',
    tradition: 'Letteratura Universale',
    authorName: 'Lev Tolstoj',
    authorId: 'tolstoj',
    work: 'Guerra e pace, Libro IV',
    yearLabel: '1869 AD',
    quote: 'I due guerrieri più potenti sono la pazienza e il tempo.',
    keyInsight:
      'Tolstoj smonta il mito dei grandi condottieri: la storia obbedisce a forze profonde più grandi di qualunque imperatore.',
  },
  {
    id: 'sym-gue-orwell',
    themeId: 'guerra_destino_memoria',
    tradition: 'Coscienza Civile ’900',
    authorName: 'George Orwell',
    authorId: 'orwell',
    work: '1984, Parte I, cap. 3',
    yearLabel: '1949 AD',
    quote:
      'Chi controlla il passato controlla il futuro: chi controlla il presente controlla il passato.',
    keyInsight:
      'La memoria storica non è un archivio neutro ma il primo campo di battaglia tra libertà e propaganda.',
  },
  {
    id: 'sym-gue-camus',
    themeId: 'guerra_destino_memoria',
    tradition: 'Coscienza Civile ’900',
    authorName: 'Albert Camus',
    authorId: 'camus',
    work: 'Il mito di Sisifo',
    yearLabel: '1942 AD',
    quote:
      'La lotta stessa verso la cima basta a riempire il cuore di un uomo. Bisogna immaginare Sisifo felice.',
    keyInsight:
      'Di fronte a un destino assurdo e alla rovina storica, Camus oppone la lucidità indomabile e la solidarietà.',
  },

  // ================= SCIENZA, DUBBIO & VERITÀ =================
  {
    id: 'sym-sci-lucrezio',
    themeId: 'scienza_dubbio_verita',
    tradition: 'Scienza & Metodo',
    authorName: 'Tito Lucrezio Caro',
    authorId: 'lucrezio',
    work: 'De rerum natura, I, 150',
    yearLabel: 'I sec. a.C.',
    quote: 'Nulla mai nasce dal nulla per volere divino.',
    keyInsight:
      'Duemila anni prima della fisica moderna, Lucrezio formula il principio di conservazione della materia per liberare l’uomo dalla paura.',
  },
  {
    id: 'sym-sci-galileo',
    themeId: 'scienza_dubbio_verita',
    tradition: 'Scienza & Metodo',
    authorName: 'Galileo Galilei',
    authorId: 'galileo',
    work: 'Il Saggiatore',
    yearLabel: '1623 AD',
    quote:
      'La filosofia naturale è scritta in questo grandissimo libro che continuamente ci sta aperto innanzi agli occhi — l’universo — ed è scritto in lingua matematica.',
    keyInsight:
      'Galileo sostituisce l’autorità dei libri antichi con il dialogo diretto fra esperimento sensibile e dimostrazione matematica.',
  },
  {
    id: 'sym-sci-cartesio',
    themeId: 'scienza_dubbio_verita',
    tradition: 'Scienza & Metodo',
    authorName: 'René Descartes (Cartesio)',
    authorId: 'cartesio',
    work: 'Principi della filosofia, I, 1',
    yearLabel: '1644 AD',
    quote:
      'Per raggiungere la verità, occorre almeno una volta nella vita mettere in dubbio, per quanto è possibile, tutte le cose.',
    keyInsight:
      'Il dubbio metodico non porta allo scetticismo paralizzante ma a fondamenta razionali sicure.',
  },
  {
    id: 'sym-sci-darwin',
    themeId: 'scienza_dubbio_verita',
    tradition: 'Scienza & Metodo',
    authorName: 'Charles Darwin',
    authorId: 'darwin',
    work: 'L’origine dell’uomo, Introduzione',
    yearLabel: '1871 AD',
    quote:
      'L’ignoranza genera fiducia più spesso della conoscenza: sono coloro che sanno poco ad affermare con sicurezza che un problema non sarà mai risolto dalla scienza.',
    keyInsight:
      'Darwin insegna la pazienza dell’evidenza empirica contro la presunzione di chi smette di cercare.',
  },
  {
    id: 'sym-sci-newton',
    themeId: 'scienza_dubbio_verita',
    tradition: 'Scienza & Metodo',
    authorName: 'Isaac Newton',
    authorId: 'isaac-newton',
    work: 'Lettera a Robert Hooke (1675/1676)',
    yearLabel: '1676 AD',
    quote:
      'Se ho visto più lontano, è perché stavo sulle spalle di giganti.',
    keyInsight:
      'La conoscenza scientifica è un’impresa cumulativa in cui ogni genio costruisce sul rigore delle generazioni precedenti.',
  },
  {
    id: 'sym-sci-einstein',
    themeId: 'scienza_dubbio_verita',
    tradition: 'Scienza & Metodo',
    authorName: 'Albert Einstein',
    authorId: 'einstein',
    work: 'Il mondo come io lo vedo',
    yearLabel: '1931 AD',
    quote:
      'La cosa più bella che possiamo sperimentare è il mistero: è la fonte di ogni vera arte e di ogni vera scienza.',
    keyInsight:
      'Per Einstein lo stupore davanti all’ordine dell’universo unisce il lavoro del fisico a quello del poeta.',
  },
  {
    id: 'sym-sci-feynman',
    themeId: 'scienza_dubbio_verita',
    tradition: 'Scienza & Metodo',
    authorName: 'Richard Feynman',
    authorId: 'feynman',
    work: 'Discorso al Caltech, «Cargo Cult Science»',
    yearLabel: '1974 AD',
    quote:
      'Il primo principio è che non devi ingannare te stesso — e tu sei la persona più facile da ingannare.',
    keyInsight:
      'Feynman riassume l’integrità scientifica nel coraggio di mettere alla prova soprattutto le proprie ipotesi preferite.',
  },
];

export interface SymposiumFilters {
  themeId: SymposiumThemeId | 'all';
  tradition: SymposiumTradition | 'all';
  query?: string;
}

export function filterSymposiumEntries(
  entries: SymposiumEntry[],
  filters: SymposiumFilters
): SymposiumEntry[] {
  const q = (filters.query ?? '').trim().toLowerCase();
  return entries.filter((entry) => {
    if (filters.themeId !== 'all' && entry.themeId !== filters.themeId) {
      return false;
    }
    if (filters.tradition !== 'all' && entry.tradition !== filters.tradition) {
      return false;
    }
    if (q.length > 0) {
      const hay = [
        entry.authorName,
        entry.tradition,
        entry.work,
        entry.quote,
        entry.keyInsight,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
