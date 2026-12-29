import { AuthorSeed, EPOCHS, SUBFOLDER_MOVEMENTS } from '../data/seeds';
import { SYMPOSIUM_ENTRIES } from '../data/symposiumData';
import { SignatureWork } from './types';

export interface ThinkerComparisonSide {
  seed: AuthorSeed;
  epochName: string;
  epochShortName: string;
  constellationName: string;
  constellationYears: string;
  approachStyle: string;
  keyThemes: string[];
  signatureWork: SignatureWork;
  emblematicQuote: string;
  emblematicWork: string;
}

export interface BreakingPointRow {
  axis: 'Potere & Società' | 'Etica & Virtù' | 'Felicità & Dolore';
  leftStance: string;
  rightStance: string;
}

export interface KeyDifferenceSummary {
  headline: string;
  explanation: string;
  leftCore: string;
  rightCore: string;
  isCurated: boolean;
}

export interface ThinkerComparisonResult {
  left: ThinkerComparisonSide;
  right: ThinkerComparisonSide;
  yearGap: number;
  chronologicalOrderLabel: string;
  relationshipKind: 'direct' | 'same_constellation' | 'same_epoch' | 'distant';
  relationshipSummary: string;
  sharedConnections: AuthorSeed[];
  breakingPoints: BreakingPointRow[];
  keyDifference: KeyDifferenceSummary;
  contrastHighlights: {
    dimension: string;
    leftValue: string;
    rightValue: string;
  }[];
}

const CURATED_BREAKING_POINTS: Record<string, BreakingPointRow[]> = {
  'platone|aristotele': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Stato ideale guidato dai filosofi-re che conoscono il Bene assoluto (La Repubblica).',
      rightStance:
        'Costituzione mista (politìa) radicata nel ceto medio e nell’osservazione di 158 costituzioni reali.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'La virtù nasce dalla contemplazione delle Idee eterne oltre il mondo sensibile.',
      rightStance:
        'La virtù è un’abitudine pratica: il giusto mezzo tra due eccessi (Etica Nicomachea).',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Liberazione dell’anima dalle passioni corporee verso la luce fuori dalla caverna.',
      rightStance:
        'Eudaimonia: fioritura concreta nella polis, includendo amicizia e beni della vita attiva.',
    },
  ],
  'marco-aurelio|machiavelli': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Il potere è un servizio stoico al bene comune della cosmopoli, da esercitare senza arroganza.',
      rightStance:
        'Il potere segue la «verità effettuale»: il principe deve saper essere volpe e leone per salvare lo Stato.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Coerenza morale assoluta: mai tradire la propria coscienza nemmeno per vantaggio politico.',
      rightStance:
        'Autonomia della politica dalla morale privata: la "virtù" è energia e capacità di governare la Fortuna.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Serenità interiore (atarassia) accettando ciò che non dipende da noi.',
      rightStance:
        'Non cerca quiete interiore ma stabilità storica e gloria civile contro il caos dei tempi.',
    },
  ],
  'kant|schopenhauer': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Fiducia nello Stato di diritto, nell’Illuminismo pubblico e nella pace perpetua tra nazioni.',
      rightStance:
        'Scetticismo verso la storia e il progresso politico: lo Stato è solo una museruola contro l’egoismo.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Etica del dovere razionale (imperativo categorico): agisci per rispetto universale della legge morale.',
      rightStance:
        'Etica della compassione: non la ragione fredda, ma il sentire il dolore altrui come proprio.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'La virtù rende degni della felicità, anche se la morale non coincide col calcolo del piacere.',
      rightStance:
        'La vita è un pendolo tra dolore e noia; la pace arriva solo spegnendo la Volontà (arte e ascesi).',
    },
  ],
  'voltaire|rousseau': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Riformismo illuminato, libertà di stampa, commercio e tolleranza civile contro il fanatismo.',
      rightStance:
        'Sovranità popolare diretta e "volontà generale" del Contratto Sociale contro le disuguaglianze.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Civiltà, scienze e arti ingentiliscono i costumi e fanno avanzare la ragione umana.',
      rightStance:
        'L’uomo nasce buono in natura; sono proprietà privata e lusso borghese a corromperne la virtù.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Ironia lucida contro il male del mondo («coltivare il proprio giardino» nel Candido).',
      rightStance:
        'Ritorno all’autenticità del sentimento e a una comunità frugale e solidale.',
    },
  ],
  'socrate|nietzsche': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Accetta persino una condanna ingiusta pur di non violare le leggi della polis (Critone).',
      rightStance:
        'Smonta con il martello istituzioni, morale del gregge e conformismo borghese.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Intellettualismo etico: nessuno compie il male volontariamente, virtù equivale a conoscenza.',
      rightStance:
        'Critica Socrate per aver ucciso gli istinti vitali (Dionisiaco) con l’eccesso di razionalità.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Cura dell’anima e serenità di chi ha vissuto esaminando sé stesso fino alla cicuta.',
      rightStance:
        'Amor fati: dire sì alla tragicità della vita trasformando il dolore in potenza creatrice.',
    },
  ],
  'seneca|epicuro': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Il saggio partecipa alla vita politica e civile finché può essere utile (Seneca fu precettore e ministro).',
      rightStance:
        '«Vivi nascosto» (Láthe biósas): lontano dagli affanni della politica, nel cerchio scelto degli amici.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'La virtù è l’unico vero bene; il dovere verso la ragione universale (Logos) viene prima di tutto.',
      rightStance:
        'La virtù è lo strumento della prudenza per scegliere piaceri naturali, necessari e stabili.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Fortezza interiore: il dolore è indifferente rispetto alla dignità dell’animo.',
      rightStance:
        'Quadrifarmaco: felicità come assenza di dolore nel corpo (aponìa) e di turbamento nell’anima (atarassia).',
    },
  ],
  'adam-smith|marx': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Libero mercato, divisione del lavoro e Stato arbitrale che garantisce giustizia e infrastrutture.',
      rightStance:
        'Lotta di classe e superamento della proprietà privata dei mezzi di produzione capitalistici.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Simpatia morale e interesse personale regolato dalla concorrenza possono generare benessere diffuso.',
      rightStance:
        'Il mercato genera alienazione e appropriazione del plusvalore prodotto dal lavoro operaio.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Emancipazione materiale tramite crescita della produttività, scambio e iniziativa libera.',
      rightStance:
        'Emancipazione umana tramite liberazione dal lavoro alienato e società senza sfruttamento.',
    },
  ],
  'omero|virgilio': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Mondo eroico arcaico centrato sull’onore personale dei capi achei e sulla gloria individuale (kléos).',
      rightStance:
        'Progetto politico-civile di Roma: Enea subordina sé stesso alla missione storica di fondare una civiltà.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Valore guerriero (areté) e astuzia (mêtis) di Achille e Ulisse di fronte agli dèi capricciosi.',
      rightStance:
        'Pietas: devozione verso gli dèi, la famiglia, la patria e compassione per i vinti (Sunt lacrimae rerum).',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Accettazione tragica e limpida della mortalità umana: come le foglie, le generazioni passano.',
      rightStance:
        'Malinconia elegiaca per il prezzo umano della storia, consolata solo dal senso del dovere e della memoria.',
    },
  ],
  'dante-alighieri|shakespeare': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Visione ordinata del cosmo e della storia: Impero e Chiesa devono guidare l’uomo verso pace e giustizia.',
      rightStance:
        'Il potere terreno è teatro instabile di ambizione, congiure e follia (Macbeth, Riccardo III, Re Lear).',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Giudizio morale nitido e architettonico: ogni scelta libera colloca l’anima nel bene o nel male.',
      rightStance:
        'Ambiguità psicologica moderna: nessun personaggio è puro bianco o nero, e Amleto dubita di tutto.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Percorso ascendente dalla selva oscura fino alla pienezza cosmica dell’Amore che muove le stelle.',
      rightStance:
        'Fragilità umana sospesa tra riso tragico e sogno («siamo fatti della stessa sostanza dei sogni»).',
    },
  ],
  'hobbes|rousseau': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Sovranità forte e indivisibile (il Leviatano) necessaria per impedire la guerra di tutti contro tutti.',
      rightStance:
        'Sovranità popolare inalienabile e democrazia diretta fondata sulla "volontà generale" dei cittadini.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'L’uomo in natura è spinto da paura e autoconservazione («Homo homini lupus»); la morale nasce con le leggi.',
      rightStance:
        'L’uomo nasce buono e compassionevole in natura; sono proprietà privata e disuguaglianza a corromperlo.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Sicurezza, pace civile e assenza di guerra civile sono il bene supremo che rende possibile la vita buona.',
      rightStance:
        'Libertà autentica e partecipazione morale alla comunità, contro l’alienazione del lusso borghese.',
    },
  ],
  'dostoevskij|nietzsche': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Diffida delle utopie rivoluzionarie e del razionalismo astratto che pretendono di rifare l’uomo a tavolino.',
      rightStance:
        'Smonta tanto lo Stato borghese quanto la morale egualitaria del gregge in nome della creazione di sé.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Responsabilità infinita e compassione fraterna («ciascuno è colpevole davanti a tutti»); rifiuta il superuomo del delitto (Raskol’nikov).',
      rightStance:
        'Rovescia la morale della pietà e della colpa cristiana proponendo l’Oltreuomo e la trasvalutazione dei valori.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Il dolore scava la coscienza aprendo la via alla redenzione e alla bellezza che salva il mondo.',
      rightStance:
        'Amor fati: trasformare la sofferenza in danza tragica e affermazione incondizionata della terra.',
    },
  ],
  'orwell|machiavelli': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Denuncia come il potere totalitario distrugga libertà e realtà stessa manipolando memoria e linguaggio.',
      rightStance:
        'Studia con freddezza anatomica le tecniche con cui si conquista e si mantiene lo Stato nella crisi.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Onestà intellettuale radicale: difendere la verità oggettiva («due più due fa quattro») anche contro i propri alleati.',
      rightStance:
        'Il governante deve saper «entrare nel male, necessitato» quando è in gioco la sopravvivenza politica.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Tutela della decenza comune ("common decency"), della vita privata e del linguaggio chiaro.',
      rightStance:
        'Stabilità della repubblica e grandezza civile contro la corruzione e la fortuna avversa.',
    },
  ],
  'galileo|einstein': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Rivendica l’autonomia della ricerca sperimentale dall’autorità dogmatica e accademica del Seicento.',
      rightStance:
        'Unisce fisica teorica e coscienza civile pacifista contro nazionalismo e corsa agli armamenti atomici.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Fedeltà alle «sensate esperienze e necessarie dimostrazioni» contro il principio d’autorità.',
      rightStance:
        'Meraviglia davanti al mistero del cosmo e responsabilità morale dello scienziato verso l’umanità.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Gioia intellettuale nel leggere il gran libro della natura scritto in caratteri matematici.',
      rightStance:
        'Estensione della relatività galileiana allo spaziotempo curvo, guidata da immaginazione e armonia.',
    },
  ],
  'giulio-cesare|sun-tzu': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Azione fulminea, conquista personale e controllo diretto della narrazione per rifondare il potere a Roma.',
      rightStance:
        'L’arte suprema è proteggere lo Stato vincendo prima ancora della battaglia tramite diplomazia e conoscenza.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Dignitas, gloria militare e clemenza politica calcolata verso i nemici sconfitti (De bello Gallico).',
      rightStance:
        'Disciplina fredda, pazienza e distacco dall’ego: un comandante impulsivo porta l’esercito alla rovina.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Sfidare la sorte («Alea iacta est») accettando il rischio supremo pur di incidere nella storia.',
      rightStance:
        'Evitare guerre lunghe e dispendiose perché nessun regno ha mai tratto beneficio da un conflitto prolungato.',
    },
  ],
  'isaac-newton|einstein': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Scienza come ordine matematico universale al servizio del rigore istituzionale (Royal Society e Zecca reale).',
      rightStance:
        'Scienza unita a coscienza pacifista e critica verso nazionalismo, dogmi e corsa agli armamenti.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Austerità deduttiva («Hypotheses non fingo»): leggi immutabili in uno spazio e un tempo assoluti.',
      rightStance:
        'Immaginazione teorica ed esperimenti mentali: spazio e tempo si piegano alla massa e alla velocità della luce.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Senso di umiltà davanti al «grande oceano della verità» ancora inesplorato.',
      rightStance:
        'Meraviglia gioiosa davanti all’armonia profonda del cosmo e alla relatività di ogni osservatore.',
    },
  ],
  'galileo|isaac-newton': [
    {
      axis: 'Potere & Società',
      leftStance:
        'Combatte in prima persona contro la censura accademica e inquisitoriale per il diritto di osservare il cielo.',
      rightStance:
        'Trasforma la scienza sperimentale nel sistema matematico trionfante dell’età moderna europea.',
    },
    {
      axis: 'Etica & Virtù',
      leftStance:
        'Osservazione empirica locale (piano inclinato, cannocchiale) descritta in dialoghi vivaci in volgare.',
      rightStance:
        'Sintesi assiomatica universale (Principia) che unifica meccanica terrestre e orbite planetarie in una sola legge.',
    },
    {
      axis: 'Felicità & Dolore',
      leftStance:
        'Piacere polemico e curioso di mostrare coi fatti che il mondo si muove.',
      rightStance:
        'Concentrazione solitaria e rigore matematico per svelare la struttura universale della gravitazione.',
    },
  ],
};

/**
 * Livello 1 del motore "La Differenza Chiave":
 * 18 coppie iconiche con spiegazione logica, concreta e mirata.
 */
const CURATED_KEY_DIFFERENCES: Record<
  string,
  { headline: string; explanation: string }
> = {
  'platone|aristotele': {
    headline: 'Mondo delle Idee eterne vs osservazione della realtà concreta',
    explanation:
      'Platone cerca la verità in un mondo immutabile di Idee al di là dei sensi (La Repubblica), mentre Aristotele parte dall’osservazione concreta della natura e classifica il mondo reale cercando la virtù nel giusto mezzo (Etica Nicomachea).',
  },
  'socrate|nietzsche': {
    headline: 'Ragione dialogica vs affermazione tragica degli istinti vitali',
    explanation:
      'Socrate identifica la virtù con la conoscenza razionale e accetta la cicuta pur di restare fedele alle leggi della polis (Apologia di Socrate), mentre Nietzsche lo accusa di aver soffocato il vitalismo dionisiaco e usa il martello per creare valori nuovi (Così parlò Zarathustra).',
  },
  'omero|virgilio': {
    headline: 'Gloria individuale dell’eroe vs missione civile della pietas',
    explanation:
      'Omero celebra l’onore personale e l’ira degli eroi arcaici sotto Troia (Iliade & Odissea), mentre Virgilio piega il modello epico al destino collettivo di Roma, rendendo Enea un profugo guidato dal dovere e dalla pietà per i vinti (Eneide).',
  },
  'giulio-cesare|sun-tzu': {
    headline: 'Azione fulminea e conquista vs vincere senza combattere',
    explanation:
      'Giulio Cesare fa della velocità d’attacco, del carisma personale e della conquista sul campo il motore del potere (De bello Gallico), mentre Sun Tzu considera la battaglia l’ultima risorsa: la vera maestria strategica è piegare il nemico con conoscenza e diplomazia senza versare sangue (L’arte della guerra).',
  },
  'isaac-newton|einstein': {
    headline: 'Spazio e tempo assoluti vs spaziotempo curvo e relativo',
    explanation:
      'Isaac Newton descrive l’universo come un orologio perfetto in cui spazio e tempo scorrono identici ovunque e la gravità è una forza a distanza (Principia Mathematica), mentre Albert Einstein dimostra che spazio e tempo sono un tessuto elastico curvato da massa ed energia (Teoria della Relatività).',
  },
  'marco-aurelio|machiavelli': {
    headline: 'Il potere come dovere morale vs il potere come tecnica effettuale',
    explanation:
      'Marco Aurelio esercita il potere imperiale sottoponendolo ogni sera al tribunale della coscienza stoica e del bene comune (Colloqui con sé stesso), mentre Machiavelli separa la politica dalla morale privata mostrando che per salvare lo Stato occorre guardare alla «verità effettuale» dei rapporti di forza (Il Principe).',
  },
  'dante-alighieri|shakespeare': {
    headline: 'Ordine morale del cosmo vs ambiguità tragica dell’animo moderno',
    explanation:
      'Dante costruisce un universo architettonico in cui ogni scelta umana ha un senso preciso tra bene e male fino alla luce del Paradiso (La Divina Commedia), mentre Shakespeare mette in scena coscienze divise dal dubbio, dall’ambizione e dall’incertezza senza alcuna armonia garantita (Amleto).',
  },
  'hobbes|rousseau': {
    headline: 'Stato forte contro l’egoismo vs sovranità popolare contro le catene',
    explanation:
      'Thomas Hobbes ritiene l’uomo naturalmente egoista («Homo homini lupus») e affida la pace a uno Stato sovrano fortissimo (Il Leviatano), mentre Jean-Jacques Rousseau considera l’uomo buono in natura e corrotto dalla disuguaglianza sociale, proponendo la democrazia della volontà generale (Il contratto sociale).',
  },
  'kant|schopenhauer': {
    headline: 'Etica del dovere razionale vs etica della compassione contro la Volontà',
    explanation:
      'Immanuel Kant fonda morale e dignità umana sull’autonomia della ragione e sull’imperativo categorico (Critica della ragion pura), mentre Arthur Schopenhauer svela dietro la ragione una Volontà cieca fonte di dolore e noia, indicando come unica vera etica la compassione (Il mondo come volontà e rappresentazione).',
  },
  'voltaire|rousseau': {
    headline: 'Progresso civile e ironia illuminista vs ritorno all’autenticità naturale',
    explanation:
      'Voltaire difende civiltà, tolleranza, commercio e scienze usando l’arma del sarcasmo contro il fanatismo (Candido), mentre Rousseau diffida del lusso borghese e dei salotti parigini, rivendicando l’autenticità del cuore e l’uguaglianza radicale dei cittadini (Il contratto sociale).',
  },
  'seneca|epicuro': {
    headline: 'Dovere stoico nella vita civile vs serenità frugale nel Giardino',
    explanation:
      'Seneca pone la virtù e la fortezza interiore sopra ogni piacere, partecipando alla vita politica fino all’estremo (Lettere a Lucilio), mentre Epicuro invita a «vivere nascosti» lontano dall’ambizione politica, coltivando amicizia e assenza di turbamento (Lettera a Meneceo).',
  },
  'dostoevskij|nietzsche': {
    headline: 'Redenzione attraverso la compassione vs superamento della morale del gregge',
    explanation:
      'Fëdor Dostoevskij mostra che l’uomo che si crede al di sopra della morale finisce divorato dal rimorso e trova salvezza solo nella responsabilità verso gli altri (Delitto e castigo), mentre Friedrich Nietzsche rifiuta la morale della pietà cristiana esaltando la creazione di sé e l’amor fati (Così parlò Zarathustra).',
  },
  'orwell|machiavelli': {
    headline: 'Difesa della verità oggettiva vs anatomia fredda del potere',
    explanation:
      'George Orwell denuncia con sdegno morale come il potere totalitario manipoli linguaggio e memoria per distruggere la libertà individuale (1984), mentre Niccolò Machiavelli analizza con freddezza clinica le regole con cui chi governa conquista e mantiene stabile lo Stato (Il Principe).',
  },
  'galileo|isaac-newton': {
    headline: 'Scoperta sperimentale del metodo vs unificazione matematica universale',
    explanation:
      'Galileo Galilei rompe l’autorità aristotelica combinando cannocchiale, esperimenti locali e dialoghi polemici in italiano (Dialogo sopra i due massimi sistemi), mentre Isaac Newton trasforma quelle intuizioni in un sistema assiomatico completo che unifica Terra e cielo sotto la gravitazione universale (Principia Mathematica).',
  },
  'adam-smith|marx': {
    headline: 'Libero mercato come motore di ricchezza vs conflitto di classe e plusvalore',
    explanation:
      'Adam Smith vede nella divisione del lavoro e nello scambio regolato dalla concorrenza la fonte della prosperità collettiva (La ricchezza delle nazioni), mentre Karl Marx legge nello stesso meccanismo l’appropriazione del plusvalore operaio e l’alienazione che impongono di superare il capitalismo (Il Capitale).',
  },
  'galileo|einstein': {
    headline: 'Relatività classica del moto vs relatività dello spaziotempo curvo',
    explanation:
      'Galileo Galilei fonda il metodo sperimentale e la relatività meccanica osservando il cielo con il cannocchiale (Dialogo sopra i due massimi sistemi), mentre Albert Einstein porta quel principio al limite della luce trasformando la gravità stessa in geometria dello spaziotempo (Teoria della Relatività).',
  },
  'john-locke|hobbes': {
    headline: 'Diritti naturali che limitano lo Stato vs sovranità indivisibile per la sicurezza',
    explanation:
      'John Locke sostiene che vita, libertà e proprietà precedono lo Stato e legittimano i cittadini a revocare un governo tirannico (Due trattati sul governo), mentre Thomas Hobbes sacrifica la libertà politica sull’altare della sicurezza affidando al sovrano un potere indivisibile (Il Leviatano).',
  },
  'cartesio|spinoza': {
    headline: 'Dualismo tra mente e corpo vs unità assoluta di Dio e Natura',
    explanation:
      'Cartesio separa nettamente pensiero (res cogitans) e materia estesa (res extensa) partendo dal dubbio del soggetto (Discorso sul metodo), mentre Baruch Spinoza abbatte quel dualismo dimostrando che esiste un’unica sostanza infinita: Dio coincide con la Natura stessa (Etica).',
  },
};

/**
 * Motore a due livelli "La Differenza Chiave":
 * 1) Coppie iconiche curate (18+ duelli su misura)
 * 2) Motore logico deterministico di fallback per qualsiasi altra coppia,
 *    basato su coreThesis, methodApproach, signatureWork, epoca e temi divergenti.
 */
export function buildKeyDifference(
  left: ThinkerComparisonSide,
  right: ThinkerComparisonSide,
  yearGap: number
): KeyDifferenceSummary {
  const directKey = `${left.seed.id}|${right.seed.id}`;
  if (CURATED_KEY_DIFFERENCES[directKey]) {
    const c = CURATED_KEY_DIFFERENCES[directKey];
    return {
      headline: c.headline,
      explanation: c.explanation,
      leftCore: `${left.seed.coreThesis} (${left.signatureWork.title})`,
      rightCore: `${right.seed.coreThesis} (${right.signatureWork.title})`,
      isCurated: true,
    };
  }

  const reverseKey = `${right.seed.id}|${left.seed.id}`;
  if (CURATED_KEY_DIFFERENCES[reverseKey]) {
    const c = CURATED_KEY_DIFFERENCES[reverseKey];
    const parts = c.headline.split(' vs ');
    return {
      headline:
        parts.length === 2 ? `${parts[1]} vs ${parts[0]}` : c.headline,
      explanation: c.explanation,
      leftCore: `${left.seed.coreThesis} (${left.signatureWork.title})`,
      rightCore: `${right.seed.coreThesis} (${right.signatureWork.title})`,
      isCurated: true,
    };
  }

  // Livello 2: motore logico deterministico su coreThesis + methodApproach + signatureWork + temi
  const sharedThemes = left.keyThemes.filter((t) =>
    right.keyThemes.includes(t)
  );
  const leftUnique = left.keyThemes.find((t) => !right.keyThemes.includes(t));
  const rightUnique = right.keyThemes.find((t) => !left.keyThemes.includes(t));

  const headline =
    leftUnique && rightUnique
      ? `${leftUnique} (${left.seed.name}) vs ${rightUnique} (${right.seed.name})`
      : `${left.constellationName.split(':')[0]} vs ${right.constellationName.split(':')[0]}`;

  const bridgeClause =
    sharedThemes.length > 0
      ? `Pur incrociandosi sul terreno di ${sharedThemes.join(' e ')}, i due divergono nel cuore della loro visione`
      : yearGap > 150
      ? `Separati da circa ${yearGap} anni (${left.epochShortName} vs ${right.epochShortName}), affrontano la realtà con presupposti opposti`
      : `Pur appartenendo a un orizzonte storico ravvicinato, imboccano strade nette e distinte`;

  const explanation = `${bridgeClause}: ${left.seed.name} (${left.signatureWork.title}) sostiene che ${left.seed.coreThesis.charAt(0).toLowerCase() + left.seed.coreThesis.slice(1)} lavorando attraverso ${left.seed.methodApproach.charAt(0).toLowerCase() + left.seed.methodApproach.slice(1)} Al contrario, ${right.seed.name} (${right.signatureWork.title}) afferma che ${right.seed.coreThesis.charAt(0).toLowerCase() + right.seed.coreThesis.slice(1)} affidandosi a ${right.seed.methodApproach.charAt(0).toLowerCase() + right.seed.methodApproach.slice(1)}`;

  return {
    headline,
    explanation,
    leftCore: `${left.seed.coreThesis} — Metodo: ${left.seed.methodApproach}`,
    rightCore: `${right.seed.coreThesis} — Metodo: ${right.seed.methodApproach}`,
    isCurated: false,
  };
}

function inferKeyThemes(seed: AuthorSeed): string[] {
  const raw =
    `${seed.satiricalHook} ${seed.connectionNote} ${seed.historicalEventLabel}`.toLowerCase();
  const themes: string[] = [];
  const rules: [RegExp, string][] = [
    [/ragion|illumin|critica|scienz|metodo/, 'Ragione & Metodo'],
    [/libert|stato|poter|politic|repubblic|legge|giustiz/, 'Potere & Giustizia'],
    [/dolor|pessim|noia|male|sofferen|vinti|morte/, 'Dolore & Condizione Umana'],
    [/io|inconsc|mascher|crisi|follia|esisten/, 'Identità & Crisi dell’Io'],
    [/natur|bellezz|arte|poesi|estet|simbol/, 'Arte, Natura & Simbolo'],
    [/tempo|divenir|storia|progresso/, 'Storia & Tempo'],
    [/dio|fede|spirito|morale|etic|virt/, 'Etica & Spiritualità'],
    [/capital|opera|class|lavor|economia|mercat/, 'Società & Economia'],
  ];

  for (const [re, label] of rules) {
    if (re.test(raw) && !themes.includes(label)) {
      themes.push(label);
    }
    if (themes.length >= 3) break;
  }

  if (themes.length === 0) {
    themes.push(seed.profession, seed.nationality);
  }
  return themes;
}

function inferApproachStyle(seed: AuthorSeed): string {
  switch (seed.profession) {
    case 'Filosofo':
      return 'Indagine concettuale, dialogo critico e costruzione di un’etica del pensiero.';
    case 'Scrittore e Poeta':
      return 'Scrittura narrativa o lirica capace di trasformare la storia in coscienza viva.';
    case 'Drammaturgo e Tragediografo':
      return 'Conflitto scenico, ironia tragica e scontro tra legge umana e destino.';
    case 'Pittore, Artista e Genio Universale':
      return 'Sintesi tra osservazione sperimentale, forma visiva e invenzione.';
    case 'Storico, Politico e Statista':
      return 'Realismo istituzionale, analisi dei rapporti di forza e responsabilità civile.';
    case 'Scienziato e Pensatore':
      return 'Osservazione empirica e rottura dei paradigmi cosmologici consolidati.';
    default:
      return 'Voce sapienziale e riflessione universale sull’esistenza.';
  }
}

function buildSide(seed: AuthorSeed): ThinkerComparisonSide {
  const epoch = EPOCHS.find((e) => e.id === seed.epochId);
  const sf = SUBFOLDER_MOVEMENTS.find((s) => s.id === seed.subfolderId);
  const symEntry = SYMPOSIUM_ENTRIES.find((e) => e.authorId === seed.id);
  const curatedFirst = seed.curatedQuotes?.[0];

  return {
    seed,
    epochName: epoch?.name || seed.epochId,
    epochShortName: epoch?.shortName || seed.epochId,
    constellationName: sf?.name || 'Archivio Libero',
    constellationYears: sf?.yearsLabel || seed.yearBadge,
    approachStyle: inferApproachStyle(seed),
    keyThemes: inferKeyThemes(seed),
    signatureWork: seed.signatureWork,
    emblematicQuote:
      curatedFirst?.text || symEntry?.quote || seed.satiricalHook,
    emblematicWork:
      curatedFirst?.work || symEntry?.work || seed.signatureWork.title,
  };
}

function buildBreakingPoints(
  left: ThinkerComparisonSide,
  right: ThinkerComparisonSide
): BreakingPointRow[] {
  const directKey = `${left.seed.id}|${right.seed.id}`;
  if (CURATED_BREAKING_POINTS[directKey]) {
    return CURATED_BREAKING_POINTS[directKey];
  }
  const reverseKey = `${right.seed.id}|${left.seed.id}`;
  if (CURATED_BREAKING_POINTS[reverseKey]) {
    return CURATED_BREAKING_POINTS[reverseKey].map((row) => ({
      axis: row.axis,
      leftStance: row.rightStance,
      rightStance: row.leftStance,
    }));
  }

  return [
    {
      axis: 'Potere & Società',
      leftStance: `${left.seed.name} interpreta il proprio tempo (${left.seed.yearBadge}) attraverso ${left.constellationName.split(':')[0]}.`,
      rightStance: `${right.seed.name} risponde alle sfide di ${right.epochShortName} nel quadro di ${right.constellationName.split(':')[0]}.`,
    },
    {
      axis: 'Etica & Virtù',
      leftStance: `${left.approachStyle} Focus su: ${left.keyThemes.join(', ')}.`,
      rightStance: `${right.approachStyle} Focus su: ${right.keyThemes.join(', ')}.`,
    },
    {
      axis: 'Felicità & Dolore',
      leftStance: left.seed.connectionNote,
      rightStance: right.seed.connectionNote,
    },
  ];
}

export function compareThinkers(
  leftSeed: AuthorSeed,
  rightSeed: AuthorSeed,
  allSeeds: AuthorSeed[]
): ThinkerComparisonResult {
  const left = buildSide(leftSeed);
  const right = buildSide(rightSeed);

  const yearGap = Math.abs(leftSeed.sortYear - rightSeed.sortYear);
  const chronologicalOrderLabel =
    yearGap === 0
      ? 'Contemporanei'
      : leftSeed.sortYear < rightSeed.sortYear
      ? `${leftSeed.name} precede ${rightSeed.name} di ~${yearGap} anni`
      : `${rightSeed.name} precede ${leftSeed.name} di ~${yearGap} anni`;

  const isDirectlyConnected =
    leftSeed.connectedAuthorIds.includes(rightSeed.id) ||
    rightSeed.connectedAuthorIds.includes(leftSeed.id);

  const sharedIds = leftSeed.connectedAuthorIds.filter((id) =>
    rightSeed.connectedAuthorIds.includes(id)
  );
  const sharedConnections = sharedIds
    .map((id) => allSeeds.find((s) => s.id === id))
    .filter((s): s is AuthorSeed => Boolean(s));

  let relationshipKind: ThinkerComparisonResult['relationshipKind'] = 'distant';
  let relationshipSummary = '';

  if (isDirectlyConnected) {
    relationshipKind = 'direct';
    relationshipSummary = `Collegamento diretto nel catalogo: ${leftSeed.name} e ${rightSeed.name} dialogano esplicitamente lungo lo stesso filo storico-filosofico.`;
  } else if (leftSeed.subfolderId === rightSeed.subfolderId) {
    relationshipKind = 'same_constellation';
    relationshipSummary = `Stessa Costellazione / Corrente (${left.constellationName.split(':')[0]}): condividono il clima culturale ma con sensibilità distinte.`;
  } else if (leftSeed.epochId === rightSeed.epochId) {
    relationshipKind = 'same_epoch';
    relationshipSummary = `Stessa Macro-Era (${left.epochShortName}): rispondono alle stesse trasformazioni storiche da angolazioni differenti.`;
  } else {
    relationshipKind = 'distant';
    relationshipSummary =
      sharedConnections.length > 0
        ? `Epoche diverse (~${yearGap} anni di distanza), ma collegati indirettamente tramite ${sharedConnections
            .map((s) => s.name)
            .join(', ')}.`
        : `Dialogo a distanza di ~${yearGap} anni tra ${left.epochShortName} e ${right.epochShortName}.`;
  }

  return {
    left,
    right,
    yearGap,
    chronologicalOrderLabel,
    relationshipKind,
    relationshipSummary,
    sharedConnections,
    breakingPoints: buildBreakingPoints(left, right),
    keyDifference: buildKeyDifference(left, right, yearGap),
    contrastHighlights: [
      {
        dimension: 'Epoca & Coordinate',
        leftValue: `${left.epochShortName} · ${leftSeed.yearBadge}`,
        rightValue: `${right.epochShortName} · ${rightSeed.yearBadge}`,
      },
      {
        dimension: 'Costellazione / Corrente',
        leftValue: left.constellationName.split(':')[0],
        rightValue: right.constellationName.split(':')[0],
      },
      {
        dimension: 'Ruolo & Provenienza',
        leftValue: `${leftSeed.profession} (${leftSeed.nationality})`,
        rightValue: `${rightSeed.profession} (${rightSeed.nationality})`,
      },
      {
        dimension: 'Approccio & Stile',
        leftValue: left.approachStyle,
        rightValue: right.approachStyle,
      },
      {
        dimension: 'Opera Simbolo',
        leftValue: `${leftSeed.signatureWork.title} (${leftSeed.signatureWork.period})`,
        rightValue: `${rightSeed.signatureWork.title} (${rightSeed.signatureWork.period})`,
      },
      {
        dimension: 'Evento / Svolta Storica',
        leftValue: leftSeed.historicalEventLabel,
        rightValue: rightSeed.historicalEventLabel,
      },
    ],
  };
}
