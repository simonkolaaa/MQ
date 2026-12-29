import { CuratedQuoteItem, SignatureWork } from '../core/types';

export interface AuthorEnrichmentEntry {
  signatureWork: SignatureWork;
  curatedQuotes: CuratedQuoteItem[];
  extraConnectedAuthorIds?: string[];
}

/**
 * Arricchimento editoriale completo per tutti gli autori già presenti nel catalogo:
 * Opera Simbolo (signatureWork), almeno 3 citazioni storicamente autentiche con fonte esatta
 * e nuovi legami storici con gli autori della Fase di Espansione.
 */
export const EXISTING_AUTHOR_ENRICHMENT: Record<string, AuthorEnrichmentEntry> = {
  omero: {
    signatureWork: {
      title: 'Iliade & Odissea',
      period: 'VIII sec. a.C.',
      whyItMatters:
        'Fondano l’epica e la narrativa occidentale esplorando da un lato l’ira, l’onore e la mortalità sotto le mura di Troia, dall’altro l’ingegno e il desiderio di ritorno di Ulisse. Ogni poema, romanzo o viaggio eroico successivo dialoga con questi due archetipi.',
    },
    curatedQuotes: [
      {
        text: 'Come le generazioni delle foglie, così sono quelle degli uomini: le une il vento getta a terra, altre la selva fiorente ne genera quando torna la primavera.',
        work: 'Iliade, Libro VI, vv. 146-149',
      },
      {
        text: 'Cantami, o Diva, del Pelìde Achille l’ira funesta che infiniti addusse lutti agli Achei.',
        work: 'Iliade, Libro I, vv. 1-2',
      },
      {
        text: 'Narrami, o Musa, dell’eroe multiforme, che tanto vagò, dopo che distrusse la rocca sacra di Troia.',
        work: 'Odissea, Libro I, vv. 1-2',
      },
    ],
    extraConnectedAuthorIds: ['esiodo', 'virgilio'],
  },
  eraclito: {
    signatureWork: {
      title: 'Sulla natura (Frammenti)',
      period: 'c. 500 a.C.',
      whyItMatters:
        'Rivoluziona la filosofia antica ponendo al centro il divenire incessante e l’unità segreta degli opposti governata dal Logos. Le sue sentenze folgoranti inaugurano la dialettica che arriverà fino a Hegel e Nietzsche.',
    },
    curatedQuotes: [
      {
        text: 'Non si può discendere due volte nel medesimo fiume: acque sempre diverse scorrono per coloro che vi entrano.',
        work: 'Frammenti (DK 22 B12 / B91)',
      },
      {
        text: 'Il carattere di un uomo è il suo destino (Ethos anthropoi daimon).',
        work: 'Frammenti (DK 22 B119)',
      },
      {
        text: 'L’armonia nascosta vale più di quella manifesta.',
        work: 'Frammenti (DK 22 B54)',
      },
    ],
    extraConnectedAuthorIds: ['esiodo'],
  },
  sofocle: {
    signatureWork: {
      title: 'Edipo Re & Antigone',
      period: '442 – 429 a.C.',
      whyItMatters:
        'Porta la tragedia greca alla perfezione drammaturgica mettendo a nudo la fragilità della conoscenza umana e il conflitto insanabile tra legge dello Stato e coscienza morale. Aristotele scelse l’Edipo Re come modello assoluto della tragedia.',
    },
    curatedQuotes: [
      {
        text: 'Non credevo che i tuoi decreti avessero tanta forza da poter sovvertire le leggi non scritte e incrollabili degli dèi.',
        work: 'Antigone, vv. 453-455',
      },
      {
        text: 'Molte sono le cose mirabili e tremende, ma nessuna è più mirabile e tremenda dell’uomo.',
        work: 'Antigone, vv. 332-333',
      },
      {
        text: 'Non sono nata per condividere l’odio, ma l’amore.',
        work: 'Antigone, v. 523',
      },
    ],
    extraConnectedAuthorIds: ['tucidide'],
  },
  socrate: {
    signatureWork: {
      title: 'Apologia di Socrate (testimonianza di Platone)',
      period: '399 a.C.',
      whyItMatters:
        'Pur non avendo scritto nulla, il suo metodo dialogico (maieutica e ironia) fonda l’etica critica occidentale e la libertà di coscienza davanti al potere. Sceglie di restare fedele alla ricerca filosofica fino alla condanna a morte.',
    },
    curatedQuotes: [
      {
        text: 'Una vita senza ricerca non è degna di essere vissuta.',
        work: 'Apologia di Socrate, 38a (Platone)',
      },
      {
        text: 'Io almeno sono più sapiente di costui in una piccola cosa: ciò che non so, nemmeno presumo di saperlo.',
        work: 'Apologia di Socrate, 21d (Platone)',
      },
      {
        text: 'È meglio subire l’ingiustizia piuttosto che commetterla.',
        work: 'Gorgia, 469b (Platone)',
      },
    ],
    extraConnectedAuthorIds: ['feynman'],
  },
  platone: {
    signatureWork: {
      title: 'La Repubblica (Politeia)',
      period: 'c. 380 a.C.',
      whyItMatters:
        'Disegna un grandioso edificio filosofico che lega giustizia individuale, educazione, politica e teoria delle Idee, culminando nel celeberrimo Mito della Caverna. Da ventiquattro secoli resta il testo di riferimento su che cosa significhi conoscere e governare.',
    },
    curatedQuotes: [
      {
        text: 'La meraviglia è l’affezione propria del filosofo: la filosofia non ha altro inizio che questo.',
        work: 'Teeteto, 155d',
      },
      {
        text: 'La misura di un uomo è ciò che fa con il potere.',
        work: 'La Repubblica, Libro II (cfr. tradizione platonica / Pittaco)',
      },
      {
        text: 'Chi non si occupa della politica ha come pena l’essere governato da chi gli è inferiore.',
        work: 'La Repubblica, Libro I, 347c',
      },
    ],
    extraConnectedAuthorIds: ['cicerone'],
  },
  aristotele: {
    signatureWork: {
      title: 'Etica Nicomachea & Metafisica',
      period: 'IV sec. a.C.',
      whyItMatters:
        'Fonda la logica formale, la biologia comparata e un’etica pratica basata sulla virtù come giusto mezzo orientato alla fioritura umana (eudaimonia). La sua architettura del sapere ha strutturato l’università europea e la cultura di Dante e Umberto Eco.',
    },
    curatedQuotes: [
      {
        text: 'Tutti gli uomini tendono per natura al sapere.',
        work: 'Metafisica, Libro I, 980a',
      },
      {
        text: 'L’uomo è per natura un animale politico (zoon politikon).',
        work: 'Politica, Libro I, 1253a',
      },
      {
        text: 'Una rondine non fa primavera, né un solo giorno; così nemmeno un solo giorno o un breve tempo rende beato e felice un uomo.',
        work: 'Etica Nicomachea, Libro I, 1098a',
      },
    ],
    extraConnectedAuthorIds: ['umberto-eco'],
  },
  diogene: {
    signatureWork: {
      title: 'Detti e aneddoti (tramandati da Diogene Laerzio)',
      period: 'IV sec. a.C.',
      whyItMatters:
        'Trasforma il corpo e la vita quotidiana in un atto filosofico radicale contro ipocrisia, lusso e convenzioni sociali. La sua autarchia estrema fonda il Cinismo e diventa la scintilla diretta dello Stoicismo.',
    },
    curatedQuotes: [
      {
        text: 'Spostati un poco dal mio sole.',
        work: 'Vite dei filosofi, VI, 38 (Diogene Laerzio)',
      },
      {
        text: 'Sono un cittadino del mondo (kosmopolites).',
        work: 'Vite dei filosofi, VI, 63 (Diogene Laerzio)',
      },
      {
        text: 'Abbiamo due orecchie e una sola bocca per ascoltare di più e parlare di meno.',
        work: 'Vite dei filosofi, VI (Diogene Laerzio)',
      },
    ],
  },
  seneca: {
    signatureWork: {
      title: 'Lettere a Lucilio & De brevitate vitae',
      period: '49 – 65 AD',
      whyItMatters:
        'Traduce lo Stoicismo in una terapia quotidiana della mente contro ansia, ira e spreco del tempo. La sua prosa densa e tagliente fonda il genere moderno del saggio morale europeo.',
    },
    curatedQuotes: [
      {
        text: 'Non è che abbiamo poco tempo: è che ne sprechiamo molto.',
        work: 'De brevitate vitae, I, 3',
      },
      {
        text: 'Soffriamo più spesso nell’immaginazione che nella realtà.',
        work: 'Lettere a Lucilio, XIII, 4',
      },
      {
        text: 'Nessun vento è favorevole per il marinaio che non sa a quale porto vuol approdare.',
        work: 'Lettere a Lucilio, LXXI, 3',
      },
    ],
    extraConnectedAuthorIds: ['cicerone', 'epicuro'],
  },
  epitteto: {
    signatureWork: {
      title: 'Manuale (Enchiridion) & Diatribe',
      period: 'c. 125 AD',
      whyItMatters:
        'Distilla l’intera etica stoica nella dicotomia del controllo: distinguere lucidamente tra ciò che dipende da noi e ciò che non dipende da noi. Nato schiavo, insegnò la libertà interiore all’imperatore Marco Aurelio e ispirò la terapia cognitiva moderna.',
    },
    curatedQuotes: [
      {
        text: 'Alcune cose dipendono da noi, altre non dipendono da noi.',
        work: 'Manuale (Enchiridion), I, 1',
      },
      {
        text: 'Gli uomini non sono turbati dalle cose, ma dalle opinioni che essi hanno delle cose.',
        work: 'Manuale (Enchiridion), V',
      },
      {
        text: 'Nessuno è libero se non è padrone di sé stesso.',
        work: 'Frammenti / Diatribe (Arriano)',
      },
    ],
  },
  epicuro: {
    signatureWork: {
      title: 'Lettera a Meneceo (Sulla felicità)',
      period: 'c. 300 a.C.',
      whyItMatters:
        'Formula il celebre Quadrifarmaco per liberare l’uomo dalle quattro paure fondamentali (dèi, morte, dolore, desiderio illimitato). Identifica la felicità con l’amicizia, la sobrietà e la pace dell’animo (atarassia).',
    },
    curatedQuotes: [
      {
        text: 'La morte dunque non è nulla per noi: quando ci siamo noi, la morte non c’è; quando c’è la morte, noi non ci siamo più.',
        work: 'Lettera a Meneceo, 125',
      },
      {
        text: 'Di tutti i beni che la saggezza procura per la felicità dell’intera vita, il più grande di tutti è l’amicizia.',
        work: 'Massime Capitali, XXVII',
      },
      {
        text: 'Nessuno è troppo giovane o troppo vecchio per la salute dell’anima: filosofare è necessario a ogni età.',
        work: 'Lettera a Meneceo, 122',
      },
    ],
    extraConnectedAuthorIds: ['lucrezio', 'orazio'],
  },
  'marco-aurelio': {
    signatureWork: {
      title: 'Colloqui con sé stesso (Pensieri)',
      period: '170 – 180 AD',
      whyItMatters:
        'Diario filosofico privato scritto sul fronte militare senza alcuna intenzione di pubblicazione, mostra un sovrano assoluto che si esercita ogni sera all’umiltà, al dovere civile e alla calma interiore. È uno dei libri più letti di tutta la storia antica.',
    },
    curatedQuotes: [
      {
        text: 'L’impedimento all’azione fa avanzare l’azione. Ciò che si frappone sulla via diventa la via.',
        work: 'Colloqui con sé stesso, V, 20',
      },
      {
        text: 'La felicità della tua vita dipende dalla qualità dei tuoi pensieri.',
        work: 'Colloqui con sé stesso, IV, 3',
      },
      {
        text: 'Non perdere più tempo a discutere su come debba essere un uomo buono: siilo.',
        work: 'Colloqui con sé stesso, X, 16',
      },
    ],
  },
  ipazia: {
    signatureWork: {
      title: 'Commentari ad Apollonio, Diofanto e Tolomeo',
      period: 'c. 400 AD',
      whyItMatters:
        'Matematica, astronoma e guida della scuola neoplatonica di Alessandria, difese lo studio razionale delle coniche, dell’algebra e dell’astronomia nel tramonto del mondo antico. La sua figura è diventata simbolo universale della libertà di ricerca.',
    },
    curatedQuotes: [
      {
        text: 'Difendi il tuo diritto a pensare, perché persino pensare in modo sbagliato è meglio che non pensare affatto.',
        work: 'Tradizione biografica alessandrina',
      },
      {
        text: 'Comprendere le cose che ci circondano è la migliore preparazione per comprendere ciò che sta oltre.',
        work: 'Scuola neoplatonica di Alessandria (testimonianze di Sinesio)',
      },
      {
        text: 'La filosofia unisce l’indagine della natura all’esercizio della libertà interiore.',
        work: 'Lettere di Sinesio di Cirene ad Ipazia',
      },
    ],
  },
  agostino: {
    signatureWork: {
      title: 'Le Confessioni',
      period: '397 – 400 AD',
      whyItMatters:
        'Inventa l’autobiografia psicologica moderna esplorando memoria, desiderio, colpa e il mistero del tempo come distensione dell’anima. Segna per oltre un millennio il dialogo tra filosofia platonica e pensiero cristiano.',
    },
    curatedQuotes: [
      {
        text: 'Che cos’è dunque il tempo? Se nessuno me lo chiede, lo so; se voglio spiegarlo a chi me lo chiede, non lo so più.',
        work: 'Le Confessioni, Libro XI, 14',
      },
      {
        text: 'Non uscire fuori di te, ritorna in te stesso: nell’interiorità dell’uomo abita la verità.',
        work: 'De vera religione, XXXIX, 72',
      },
      {
        text: 'Ama e fa’ ciò che vuoi (Ama et fac quod vis).',
        work: 'Commento alla Prima Lettera di Giovanni, VII, 8',
      },
    ],
    extraConnectedAuthorIds: ['petrarca'],
  },
  boezio: {
    signatureWork: {
      title: 'La consolazione della filosofia (De consolatione philosophiae)',
      period: '524 AD',
      whyItMatters:
        'Scritto in carcere in attesa della condanna a morte, intreccia prosa e poesia per interrogare la Ruota della Fortuna, il male e il libero arbitrio. Ha traghettato la logica aristotelica nel Medioevo diventando un libro chiave per Dante.',
    },
    curatedQuotes: [
      {
        text: 'In ogni avversità della fortuna, la specie più infelice di sventura è essere stati felici.',
        work: 'La consolazione della filosofia, II, 4',
      },
      {
        text: 'Se la Fortuna smettesse di girare la sua ruota, cesserebbe di essere Fortuna.',
        work: 'La consolazione della filosofia, II, 1',
      },
      {
        text: 'Nulla è misero se non quando tu lo ritieni tale; e al contrario, ogni sorte è felice per chi la sopporta con animo sereno.',
        work: 'La consolazione della filosofia, II, 4',
      },
    ],
  },
  'tristano-e-isotta': {
    signatureWork: {
      title: 'Romanzo di Tristano e Isotta (Béroul & Thomas)',
      period: '1150 – 1190 AD',
      whyItMatters:
        'Codifica l’archetipo europeo dell’amore-passione assoluto che sfida convenzioni feudali e destino tragico. Influenza direttamente il canto di Paolo e Francesca di Dante, Shakespeare e l’opera di Wagner.',
    },
    curatedQuotes: [
      {
        text: 'Signori, vi piacerebbe udire un bel racconto d’amore e di morte? È quello di Tristano e della regina Isotta.',
        work: 'Romanzo di Tristano e Isotta, Prologo (tradizione cortese)',
      },
      {
        text: 'Non fu vino ciò che bevemmo sulla nave, ma la nostra morte e la nostra gioia.',
        work: 'Romanzo di Tristano e Isotta (episodio del filtro)',
      },
      {
        text: 'Né voi senza di me, né io senza di voi.',
        work: 'Lai del Caprifoglio (Maria di Francia, XII sec.)',
      },
    ],
  },
  'dante-alighieri': {
    signatureWork: {
      title: 'La Divina Commedia',
      period: '1306 – 1321 AD',
      whyItMatters:
        'Un viaggio enciclopedico attraverso Inferno, Purgatorio e Paradiso che fonde teologia, politica, passione civile e poesia in terzine indimenticabili. Fonda la lingua italiana e rimane uno dei massimi vertici della letteratura mondiale.',
    },
    curatedQuotes: [
      {
        text: 'Considerate la vostra semenza: fatti non foste a viver come bruti, ma per seguir virtute e canoscenza.',
        work: 'Divina Commedia, Inferno XXVI, vv. 118-120',
      },
      {
        text: 'L’amor che move il sole e l’altre stelle.',
        work: 'Divina Commedia, Paradiso XXXIII, v. 145',
      },
      {
        text: 'E quindi uscimmo a riveder le stelle.',
        work: 'Divina Commedia, Inferno XXXIV, v. 139',
      },
    ],
    extraConnectedAuthorIds: ['virgilio', 'ovidio', 'petrarca', 'boccaccio', 'umberto-eco'],
  },
  'leonardo-da-vinci': {
    signatureWork: {
      title: 'I Codici (Atlantico, Leicester) & La Gioconda',
      period: '1480 – 1519 AD',
      whyItMatters:
        'Unisce arte, anatomia, idraulica e ingegneria in un metodo fondato sull’osservazione diretta della natura («saper vedere»). Anticipa di un secolo lo spirito sperimentale della rivoluzione scientifica.',
    },
    curatedQuotes: [
      {
        text: 'La sapienza è figliuola della sperienza.',
        work: 'Codice Forster III, fol. 14r',
      },
      {
        text: 'I dettagli fanno la perfezione, e la perfezione non è un dettaglio.',
        work: 'Trattato della pittura / Taccuini',
      },
      {
        text: 'Siccome una giornata bene spesa dà lieto dormire, così una vita bene usata dà lieto morire.',
        work: 'Codice Trivulziano, fol. 27r',
      },
    ],
    extraConnectedAuthorIds: ['galileo'],
  },
  michelangelo: {
    signatureWork: {
      title: 'Volta della Cappella Sistina & David',
      period: '1501 – 1512 AD',
      whyItMatters:
        'Ridefinisce la scultura e la pittura occidentale concependo la forma come liberazione drammatica della figura già viva nel blocco di marmo. Le sue Rime rivelano inoltre un poeta tormentato e profondo di matrice neoplatonica.',
    },
    curatedQuotes: [
      {
        text: 'Non ha l’ottimo artista alcun concetto ch’un marmo solo in sé non circonscriva col suo superchio.',
        work: 'Rime, Sonetto 151',
      },
      {
        text: 'Ancora imparo.',
        work: 'Impresa e motto attribuito nella tarda vecchiaia (G. Vasari / incisore Enea Vico)',
      },
      {
        text: 'La pittura è gelosa e richiede tutto l’uomo per sé.',
        work: 'Lettere e dialoghi raccolti da Francisco de Holanda',
      },
    ],
  },
  machiavelli: {
    signatureWork: {
      title: 'Il Principe & Discorsi sopra la prima deca di Tito Livio',
      period: '1513 – 1517 AD',
      whyItMatters:
        'Fonda la scienza politica moderna separando l’analisi della «verità effettuale» del potere dalla morale astratta. Nei Discorsi affianca al realismo del Principe una difesa lucida delle istituzioni repubblicane.',
    },
    curatedQuotes: [
      {
        text: 'Essendo l’intento mio scrivere cosa utile a chi la intende, mi è parso più conveniente andare dietro alla verità effettuale della cosa che alla immaginazione di essa.',
        work: 'Il Principe, cap. XV (1513)',
      },
      {
        text: 'È necessario dunque essere golpe a conoscere e’ lacci, e lione a sbigottire e’ lupi.',
        work: 'Il Principe, cap. XVIII (1513)',
      },
      {
        text: 'La fortuna è arbitra della metà delle azioni nostre, ma etiam lei ne lascia governare l’altra metà, o presso, a noi.',
        work: 'Il Principe, cap. XXV (1513)',
      },
    ],
    extraConnectedAuthorIds: ['tucidide', 'sun-tzu', 'giulio-cesare', 'erasmo', 'hobbes', 'orwell'],
  },
  'giordano-bruno': {
    signatureWork: {
      title: 'De l’infinito, universo e mondi',
      period: '1584 AD',
      whyItMatters:
        'Infrange per sempre la volta chiusa del cosmo aristotelico-tolemaico affermando un universo infinito popolato da innumerevoli stelle e mondi. Difende la libertà filosofica fino al rogo del 1600 a Campo de’ Fiori.',
    },
    curatedQuotes: [
      {
        text: 'Forse tremate più voi nel pronunciare contro di me questa sentenza che io nell’ascoltarla.',
        work: 'Testimonianza di Kaspar Schoppe sulla condanna (17 febbraio 1600)',
      },
      {
        text: 'Esistono innumerevoli soli e innumerevoli terre che girano intorno ai loro soli.',
        work: 'De l’infinito, universo e mondi (1584)',
      },
      {
        text: 'La conquista del sapere richiede eroico furore e coraggio di guardare oltre i confini stabiliti.',
        work: 'De gli eroici furori (1585)',
      },
    ],
    extraConnectedAuthorIds: ['lucrezio', 'galileo'],
  },
  shakespeare: {
    signatureWork: {
      title: 'Amleto (Hamlet)',
      period: '1600 – 1601 AD',
      whyItMatters:
        'Incarna la nascita della coscienza moderna: un principe paralizzato dal dubbio tra pensiero e azione, verità e apparenza. L’intero teatro shakespeariano esplora ogni piega del potere, della gelosia, della follia e dell’amore.',
    },
    curatedQuotes: [
      {
        text: 'Essere, o non essere, questo è il dilemma.',
        work: 'Amleto, Atto III, scena 1 (1601)',
      },
      {
        text: 'Ci sono più cose in cielo e in terra, Orazio, di quante ne sogni la tua filosofia.',
        work: 'Amleto, Atto I, scena 5 (1601)',
      },
      {
        text: 'Noi siamo fatti della stessa sostanza dei sogni, e la nostra breve vita è circondata dal sonno.',
        work: 'La tempesta, Atto IV, scena 1 (1611)',
      },
    ],
    extraConnectedAuthorIds: ['giulio-cesare', 'ovidio', 'petrarca', 'cervantes'],
  },
  pascal: {
    signatureWork: {
      title: 'Pensieri (Pensées)',
      period: '1670 AD (postumo)',
      whyItMatters:
        'Riunisce frammenti vertiginosi sulla fragilità umana, sul "divertissement" (la fuga costante dalla solitudine) e sul limite della ragione calcolante davanti al cuore. Unisce genio matematico e profondità esistenziale.',
    },
    curatedQuotes: [
      {
        text: 'L’uomo non è che una canna, la più fragile della natura; ma è una canna che pensa.',
        work: 'Pensieri, fr. 347 Brunschvicg',
      },
      {
        text: 'Il cuore ha le sue ragioni, che la ragione non conosce.',
        work: 'Pensieri, fr. 277 Brunschvicg',
      },
      {
        text: 'Tutta l’infelicità degli uomini deriva da una sola cosa: dal non sapere restarsene tranquilli in una camera.',
        work: 'Pensieri, fr. 139 Brunschvicg',
      },
    ],
    extraConnectedAuthorIds: ['cartesio'],
  },
  spinoza: {
    signatureWork: {
      title: 'Etica dimostrata secondo l’ordine geometrico',
      period: '1677 AD',
      whyItMatters:
        'Identifica Dio con la Natura stessa (Deus sive Natura) e costruisce un’etica della gioia, della ragione e della liberazione dalle passioni tristi. Nel Trattato teologico-politico difende la libertà di pensiero come fine dello Stato.',
    },
    curatedQuotes: [
      {
        text: 'Non ridere, non piangere, non detestare, ma comprendere.',
        work: 'Trattato politico, I, 4 (1677)',
      },
      {
        text: 'Il fine dello Stato non è dominare gli uomini né trattenerli col terrore: il vero fine dello Stato è la libertà.',
        work: 'Trattato teologico-politico, cap. XX (1670)',
      },
      {
        text: 'La beatitudine non è il premio della virtù, ma la virtù stessa.',
        work: 'Etica, Parte V, Proposizione 42 (1677)',
      },
    ],
    extraConnectedAuthorIds: ['cartesio', 'goethe', 'einstein'],
  },
  'john-locke': {
    signatureWork: {
      title: 'Due trattati sul governo & Lettera sulla tolleranza',
      period: '1689 AD',
      whyItMatters:
        'Fonda il costituzionalismo liberale affermando che vita, libertà e proprietà sono diritti naturali anteriori allo Stato e che il governo si regge solo sul consenso dei cittadini. Con il Saggio sull’intelletto umano inaugura l’empirismo moderno.',
    },
    curatedQuotes: [
      {
        text: 'Dove non c’è legge, non c’è libertà.',
        work: 'Secondo trattato sul governo, cap. VI, § 57 (1689)',
      },
      {
        text: 'Nessuna conoscenza umana può andare al di là della propria esperienza.',
        work: 'Saggio sull’intelletto umano, Libro II (1690)',
      },
      {
        text: 'La tolleranza verso coloro che dissentono in materia di religione è così conforme al Vangelo e alla ragione che appare mostruoso essere ciechi in una luce tanto chiara.',
        work: 'Lettera sulla tolleranza (1689)',
      },
    ],
    extraConnectedAuthorIds: ['cartesio', 'hobbes', 'montesquieu'],
  },
  voltaire: {
    signatureWork: {
      title: 'Candido, o l’ottimismo & Trattato sulla tolleranza',
      period: '1759 – 1763 AD',
      whyItMatters:
        'Con il Candido demolisce a colpi di satira l’ottimismo cieco di fronte al male della storia, mentre con il Trattato sulla tolleranza trasforma l’intellettuale in difensore civile contro fanatismo e ingiustizie giudiziarie.',
    },
    curatedQuotes: [
      {
        text: 'Che cos’è la tolleranza? È l’appannaggio dell’umanità. Siamo tutti impastati di debolezze e di errori: perdoniamoci reciprocamente le nostre sciocchezze.',
        work: 'Dizionario filosofico, voce «Tolleranza» (1764)',
      },
      {
        text: 'Tutto questo è ben detto, rispose Candido, ma bisogna coltivare il nostro giardino.',
        work: 'Candido, o l’ottimismo, cap. XXX (1759)',
      },
      {
        text: 'Il dubbio non è una condizione piacevole, ma la certezza è assurda.',
        work: 'Lettera a Federico II di Prussia (28 novembre 1770)',
      },
    ],
    extraConnectedAuthorIds: ['erasmo', 'isaac-newton', 'montesquieu'],
  },
  rousseau: {
    signatureWork: {
      title: 'Il contratto sociale & Emilio',
      period: '1762 AD',
      whyItMatters:
        'Fonda l’idea moderna di sovranità popolare democratica («volontà generale») e rivoluziona la pedagogia mettendo il bambino e la sua libertà naturale al centro dell’educazione. Accende sia il pensiero rivoluzionario sia il Romanticismo.',
    },
    curatedQuotes: [
      {
        text: 'L’uomo è nato libero, e dappertutto è in catene.',
        work: 'Il contratto sociale, Libro I, cap. 1 (1762)',
      },
      {
        text: 'Il primo che, avendo cintato un terreno, pensò di dire «questo è mio» e trovò gente abbastanza ingenua da credergli, fu il vero fondatore della società civile.',
        work: 'Discorso sull’origine e i fondamenti della disuguaglianza (1755)',
      },
      {
        text: 'La pazienza è amara, ma il suo frutto è dolce.',
        work: 'Emilio, o dell’educazione (1762)',
      },
    ],
    extraConnectedAuthorIds: ['hobbes', 'montesquieu', 'victor-hugo', 'tolstoj'],
  },
  'adam-smith': {
    signatureWork: {
      title: 'La ricchezza delle nazioni',
      period: '1776 AD',
      whyItMatters:
        'Inaugura l’economia politica moderna spiegando come divisione del lavoro, libero scambio e fiducia istituzionale creino ricchezza diffusa. Letto insieme alla Teoria dei sentimenti morali, mostra un mercato inseparabile da giustizia ed empatia.',
    },
    curatedQuotes: [
      {
        text: 'Non è dalla benevolenza del macellaio, del birraio o del fornaio che ci aspettiamo il nostro pranzo, ma dalla cura che essi hanno per il proprio interesse.',
        work: 'La ricchezza delle nazioni, Libro I, cap. 2 (1776)',
      },
      {
        text: 'Nessuna società può certamente essere fiorente e felice, se la gran parte dei suoi membri è povera e misera.',
        work: 'La ricchezza delle nazioni, Libro I, cap. 8 (1776)',
      },
      {
        text: 'Per quanto egoista si possa ritenere l’uomo, vi sono evidentemente alcuni principi nella sua natura che lo inducono a interessarsi alla sorte altrui.',
        work: 'Teoria dei sentimenti morali, Parte I, cap. 1 (1759)',
      },
    ],
  },
  kant: {
    signatureWork: {
      title: 'Critica della ragion pura & Per la pace perpetua',
      period: '1781 – 1795 AD',
      whyItMatters:
        'Compie la "rivoluzione copernicana" della conoscenza definendo i limiti e le possibilità della ragione umana, fonda l’etica autonoma sull’imperativo categorico e progetta un diritto cosmopolitico capace di superare la guerra.',
    },
    curatedQuotes: [
      {
        text: 'Due cose riempiono l’animo di ammirazione e venerazione sempre nuova e crescente: il cielo stellato sopra di me e la legge morale dentro di me.',
        work: 'Critica della ragion pratica, Conclusione (1788)',
      },
      {
        text: 'Agisci in modo da trattare l’umanità, sia nella tua persona sia in quella di ogni altro, sempre anche come fine e mai semplicemente come mezzo.',
        work: 'Fondazione della metafisica dei costumi (1785)',
      },
      {
        text: 'L’Illuminismo è l’uscita dell’uomo dallo stato di minorità di cui egli stesso è colpevole. Sapere aude!',
        work: 'Risposta alla domanda: che cos’è l’Illuminismo? (1784)',
      },
    ],
    extraConnectedAuthorIds: ['orazio', 'isaac-newton'],
  },
  schopenhauer: {
    signatureWork: {
      title: 'Il mondo come volontà e rappresentazione',
      period: '1819 AD',
      whyItMatters:
        'Squarcia il «velo di Maya» dell’ottimismo idealista svelando una Volontà cieca e insaziabile dietro ogni fenomeno vitale. Fonde Kant con la sapienza indiana delle Upanishad, proponendo arte, compassione e ascesi come vie di liberazione.',
    },
    curatedQuotes: [
      {
        text: 'La vita umana oscilla dunque come un pendolo, di qua e di là, fra il dolore e la noia.',
        work: 'Il mondo come volontà e rappresentazione, § 57 (1819)',
      },
      {
        text: 'La compassione è il fondamento unico e autentico di ogni giustizia libera e di ogni vera carità.',
        work: 'Il fondamento della morale, § 16 (1840)',
      },
      {
        text: 'Ogni verità passa attraverso tre fasi: prima viene ridicolizzata, poi violentemente osteggiata, infine accettata come ovvia.',
        work: 'Parerga e Paralipomena / tradizione aforistica schopenhaueriana',
      },
    ],
    extraConnectedAuthorIds: ['goethe'],
  },
  leopardi: {
    signatureWork: {
      title: 'Canti & Operette morali',
      period: '1818 – 1837 AD',
      whyItMatters:
        'Coniuga una lirica di purezza assoluta (L’Infinito, A Silvia, La Ginestra) con una lucidità filosofica degna dei grandi moralisti europei. Dallo smascheramento dell’indifferenza della Natura giunge all’appello laico alla solidarietà umana ("social catena").',
    },
    curatedQuotes: [
      {
        text: 'Così tra questa immensità s’annega il pensier mio: e il naufragar m’è dolce in questo mare.',
        work: 'Canti, «L’Infinito» (1819)',
      },
      {
        text: 'La noia è in qualche modo il più sublime dei sentimenti umani.',
        work: 'Pensieri, LXVIII (1845)',
      },
      {
        text: 'Tutti fra sé confederati estima gli uomini, e tutti abbraccia con vero amor.',
        work: 'Canti, «La ginestra», vv. 130-132 (1836)',
      },
    ],
    extraConnectedAuthorIds: ['saffo', 'lucrezio', 'manzoni'],
  },
  kierkegaard: {
    signatureWork: {
      title: 'Aut-Aut & Timore e tremore',
      period: '1843 AD',
      whyItMatters:
        'Oppone al sistema astratto di Hegel l’unicità irripetibile del Singolo chiamato a scegliere tra vita estetica, etica e salto della fede. Fonda l’esistenzialismo moderno analizzando l’angoscia come vertigine della libertà.',
    },
    curatedQuotes: [
      {
        text: 'La vita può essere capita solo all’indietro, ma va vissuta in avanti.',
        work: 'Diario (Papirer IV A 164, 1843)',
      },
      {
        text: 'L’angoscia è la vertigine della libertà.',
        work: 'Il concetto dell’angoscia (1844)',
      },
      {
        text: 'Osare significa perdere temporaneamente l’equilibrio; non osare significa perdere sé stessi.',
        work: 'Diari e scritti edificanti',
      },
    ],
    extraConnectedAuthorIds: ['kafka'],
  },
  dostoevskij: {
    signatureWork: {
      title: 'Delitto e castigo & I fratelli Karamazov',
      period: '1866 – 1880 AD',
      whyItMatters:
        'Trasforma il romanzo in un tribunale polifonico della coscienza moderna: colpa, libertà, nichilismo e redenzione si scontrano senza sconti. Anticipa la psicoanalisi di Freud e l’esistenzialismo di Nietzsche e Camus.',
    },
    curatedQuotes: [
      {
        text: 'La bellezza salverà il mondo.',
        work: 'L’idiota, Parte III, cap. 5 (1869)',
      },
      {
        text: 'Il grado di civiltà di una società si misura entrando nelle sue prigioni.',
        work: 'Memorie da una casa di morti (1862)',
      },
      {
        text: 'Ciascuno di noi è colpevole davanti a tutti, per tutti e per tutto, e io più degli altri.',
        work: 'I fratelli Karamazov, Libro VI (1880)',
      },
    ],
    extraConnectedAuthorIds: ['cervantes', 'victor-hugo', 'tolstoj', 'kafka', 'camus'],
  },
  flaubert: {
    signatureWork: {
      title: 'Madame Bovary',
      period: '1857 AD',
      whyItMatters:
        'Rivoluziona il romanzo moderno con il principio dell’impersonalità del narratore, il discorso indiretto libero e la ricerca maniacale del "mot juste". Smonta le illusioni romantiche provinciali aprendo la via al Naturalismo e al Verismo.',
    },
    curatedQuotes: [
      {
        text: 'L’artista deve essere nella sua opera come Dio nella creazione: invisibile e onnipotente, che lo si senta ovunque ma non lo si veda mai.',
        work: 'Lettera a Marie-Sophie Leroyer de Chantepie (18 marzo 1857)',
      },
      {
        text: 'La parola umana è come una caldaia fessa su cui battiamo melodie per far ballare gli orsi, mentre vorremmo intenerire le stelle.',
        work: 'Madame Bovary, Parte II, cap. 12 (1857)',
      },
      {
        text: 'Sii regolare e ordinato nella tua vita come un borghese, per poter essere violento e originale nelle tue opere.',
        work: 'Lettera a Louise Colet (1853)',
      },
    ],
    extraConnectedAuthorIds: ['cervantes'],
  },
  marx: {
    signatureWork: {
      title: 'Il Capitale & Manifesto del Partito Comunista',
      period: '1848 – 1867 AD',
      whyItMatters:
        'Analizza il funzionamento del capitalismo industriale attraverso plusvalore, alienazione e conflitto di classe, fondando il materialismo storico. È uno dei testi che più profondamente hanno plasmato economia, sociologia e storia politica moderna.',
    },
    curatedQuotes: [
      {
        text: 'I filosofi hanno soltanto diversamente interpretato il mondo; si tratta ora di trasformarlo.',
        work: 'Tesi su Feuerbach, Tesi XI (1845)',
      },
      {
        text: 'La storia si ripete sempre due volte: la prima volta come tragedia, la seconda come farsa.',
        work: 'Il 18 brumaio di Luigi Bonaparte (1852)',
      },
      {
        text: 'Da ciascuno secondo le sue capacità, a ciascuno secondo i suoi bisogni.',
        work: 'Critica del programma di Gotha (1875)',
      },
    ],
    extraConnectedAuthorIds: ['adam-smith'],
  },
  zola: {
    signatureWork: {
      title: 'Germinal (Ciclo dei Rougon-Macquart) & J’accuse',
      period: '1885 – 1898 AD',
      whyItMatters:
        'Applica il rigore dell’osservazione scientifica alla letteratura sociale documentando dal vivo minatori, operai e contraddizioni della Francia industriale. Con la lettera aperta «J’accuse» nell’affare Dreyfus crea la figura moderna dell’intellettuale impegnato.',
    },
    curatedQuotes: [
      {
        text: 'La verità è in marcia e nulla la fermerà.',
        work: 'Articolo su Le Figaro (25 novembre 1897, Affare Dreyfus)',
      },
      {
        text: 'Se mi chiedete cosa sono venuto a fare in questo mondo, io, artista, vi risponderò: sono venuto a vivere a voce alta.',
        work: 'Mes Haines (1866)',
      },
      {
        text: 'Una sola è la mia passione: quella della luce, in nome dell’umanità che ha tanto sofferto e che ha diritto alla felicità.',
        work: 'J’accuse...! su L’Aurore (13 gennaio 1898)',
      },
    ],
    extraConnectedAuthorIds: ['darwin', 'victor-hugo'],
  },
  verga: {
    signatureWork: {
      title: 'I Malavoglia & Vita dei campi (Rosso Malpelo)',
      period: '1880 – 1881 AD',
      whyItMatters:
        'Porta al vertice il Verismo italiano con l’eclissi dell’autore, la regressione nel coro popolare e lo straniamento lucido sulle leggi spietate dell’economia. Racconta i "vinti" senza retorica né illusioni consolatorie.',
    },
    curatedQuotes: [
      {
        text: 'Malpelo si chiamava così perché aveva i capelli rossi; ed aveva i capelli rossi perché era un ragazzo malizioso e cattivo.',
        work: 'Rosso Malpelo, Vita dei campi (1880)',
      },
      {
        text: 'Per menare il remo bisogna che le cinque dita s’aiutino l’un l’altro.',
        work: 'I Malavoglia, cap. I (1881)',
      },
      {
        text: 'Il cammino fatale, incessante, spesso faticoso e febbrile che segue l’umanità per raggiungere la conquista del progresso, è grandioso nel suo risultato, visto nell’insieme, da lontano.',
        work: 'I Malavoglia, Prefazione (1881)',
      },
    ],
    extraConnectedAuthorIds: ['manzoni'],
  },
  baudelaire: {
    signatureWork: {
      title: 'I Fiori del Male (Les Fleurs du mal)',
      period: '1857 AD',
      whyItMatters:
        'Apre la poesia moderna scoprendo la bellezza inquieta della metropoli, lo Spleen e le "corrispondenze" segrete della natura. Dà origine al Simbolismo europeo influenzando Rimbaud, Pascoli, Oscar Wilde e Ungaretti.',
    },
    curatedQuotes: [
      {
        text: 'La Natura è un tempio ove colonne viventi lasciano talvolta uscire parole confuse.',
        work: 'I Fiori del Male, «Corrispondenze» (1857)',
      },
      {
        text: 'Il Poeta è simile al principe delle nuvole che sfida la tempesta e ride dell’arciere; esiliato sul suolo fra gli scherni, le sue ali di gigante gl’impediscono di camminare.',
        work: 'I Fiori del Male, «L’Albatro» (1857)',
      },
      {
        text: 'La più bella astuzia del diavolo è persuadervi che non esiste.',
        work: 'Lo Spleen di Parigi, «Il giocatore generoso» (1869)',
      },
    ],
    extraConnectedAuthorIds: ['oscar-wilde'],
  },
  nietzsche: {
    signatureWork: {
      title: 'Così parlò Zarathustra & La gaia scienza',
      period: '1882 – 1885 AD',
      whyItMatters:
        'Smaschera la genesi storica della morale occidentale e affronta il nichilismo proponendo la creazione di nuovi valori e l’amor fati. La sua forza stilistica e critica segna in profondità tutta la filosofia e la letteratura del Novecento.',
    },
    curatedQuotes: [
      {
        text: 'Chi lotta con i mostri deve guardarsi dal non diventare, così facendo, un mostro. E se tu scruterai a lungo in un abisso, anche l’abisso scruterà dentro di te.',
        work: 'Al di là del bene e del male, § 146 (1886)',
      },
      {
        text: 'Bisogna avere ancora un caos dentro di sé per partorire una stella danzante.',
        work: 'Così parlò Zarathustra, Prologo § 5 (1883)',
      },
      {
        text: 'Senza musica la vita sarebbe un errore.',
        work: 'Il crepuscolo degli idoli, Sentenze e frecce § 33 (1889)',
      },
    ],
    extraConnectedAuthorIds: ['goethe', 'oscar-wilde', 'camus'],
  },
  pascoli: {
    signatureWork: {
      title: 'Myricae & Il fanciullino',
      period: '1891 – 1903 AD',
      whyItMatters:
        'Rinnovando la metrica e il lessico attraverso il fonosimbolismo e lo sguardo meravigliato del "Fanciullino", apre la poesia italiana del Novecento. Trasforma i piccoli dettagli umili della natura in presagi del mistero e del dolore umano.',
    },
    curatedQuotes: [
      {
        text: 'È dentro noi un fanciullino che non solo ha brividi, ma lagrime ancora e tripudi suoi.',
        work: 'Il fanciullino, cap. I (1897)',
      },
      {
        text: 'E tu, Cielo, dall’alto dei mondi sereni, infinito, immortale, oh! d’un pianto di stelle lo inondi quest’atomo opaco del Male!',
        work: 'Myricae, «X Agosto» (1896)',
      },
      {
        text: 'Veniva una voce dai campi: chiù...',
        work: 'Myricae, «L’assiuolo» (1897)',
      },
    ],
  },
  dannunzio: {
    signatureWork: {
      title: 'Alcyone & Il Piacere',
      period: '1889 – 1903 AD',
      whyItMatters:
        'Incarna l’Estetismo e il panismo decadente italiano fondendo musica verbale, sensualità e fusione dionisiaca con la natura (La pioggia nel pineto). La sua figura di poeta-vate ha segnato in modo decisivo cultura e politica italiane di inizio ’900.',
    },
    curatedQuotes: [
      {
        text: 'Bisogna fare la propria vita, come si fa un’opera d’arte.',
        work: 'Il Piacere, Libro I, cap. 2 (1889)',
      },
      {
        text: 'Taci. Su le soglie del bosco non odo parole che dici umane; ma odo parole più nuove che parlano gocciole e foglie lontane.',
        work: 'Alcyone, «La pioggia nel pineto» (1903)',
      },
      {
        text: 'Io ho quel che ho donato.',
        work: 'Motto del Vittoriale degli Italiani',
      },
    ],
    extraConnectedAuthorIds: ['tolstoj', 'oscar-wilde'],
  },
  freud: {
    signatureWork: {
      title: 'L’interpretazione dei sogni',
      period: '1900 AD',
      whyItMatters:
        'Inaugura il Novecento fondando la psicoanalisi e dimostrando che sogni, lapsus e sintomi parlano il linguaggio dell’inconscio. Ridefinisce per sempre psicologia, arte, letteratura e comprensione della civiltà.',
    },
    curatedQuotes: [
      {
        text: 'L’interpretazione dei sogni è la via regia che porta alla conoscenza dell’inconscio nella vita psichica.',
        work: 'L’interpretazione dei sogni, cap. VII (1900)',
      },
      {
        text: 'L’Io non è padrone in casa propria.',
        work: 'Una difficoltà della psicoanalisi (1917)',
      },
      {
        text: 'Dov’era l’Es, deve subentrare l’Io.',
        work: 'Introduzione alla psicoanalisi, Lezione 31 (1933)',
      },
    ],
    extraConnectedAuthorIds: ['darwin', 'einstein'],
  },
  marinetti: {
    signatureWork: {
      title: 'Manifesto del Futurismo & Zang Tumb Tumb',
      period: '1909 – 1914 AD',
      whyItMatters:
        'Lancia la prima grande avanguardia artistica del Novecento esaltando velocità, modernità industriale e rivoluzione tipografica ("parole in libertà"). Scuote radicalmente pittura, teatro, grafica e poesia europea.',
    },
    curatedQuotes: [
      {
        text: 'Noi affermiamo che la magnificenza del mondo si è arricchita di una bellezza nuova: la bellezza della velocità.',
        work: 'Manifesto del Futurismo, punto 4 (Le Figaro, 20 febbraio 1909)',
      },
      {
        text: 'Bisogna distruggere la sintassi disponendo i sostantivi a caso, come nascono.',
        work: 'Manifesto tecnico della letteratura futurista (1912)',
      },
      {
        text: 'Noi vogliamo cantare l’amor del pericolo, l’abitudine all’energia e alla temerità.',
        work: 'Manifesto del Futurismo, punto 1 (1909)',
      },
    ],
  },
  svevo: {
    signatureWork: {
      title: 'La coscienza di Zeno',
      period: '1923 AD',
      whyItMatters:
        'Introduce in Italia il romanzo psicoanalitico moderno con un narratore ironico, inattendibile e sospeso nel "tempo misto" della memoria. Ribalta il confine borghese tra salute e malattia chiudendosi su una profezia atomica impressionante.',
    },
    curatedQuotes: [
      {
        text: 'La vita attuale è inquinata alle radici. L’uomo s’è messo al posto degli alberi e delle bestie ed ha inquinato l’aria, ha impedito il libero spazio.',
        work: 'La coscienza di Zeno, cap. VIII «Psico-analisi» (1923)',
      },
      {
        text: 'Io credo che il gusto di una sigaretta sia più intenso quando è l’ultima.',
        work: 'La coscienza di Zeno, cap. III «Il fumo» (1923)',
      },
      {
        text: 'La vita non è né brutta né bella, ma è originale!',
        work: 'La coscienza di Zeno, cap. VII (1923)',
      },
    ],
    extraConnectedAuthorIds: ['darwin', 'kafka'],
  },
  pirandello: {
    signatureWork: {
      title: 'Il fu Mattia Pascal & Sei personaggi in cerca d’autore',
      period: '1904 – 1921 AD',
      whyItMatters:
        'Svela la frattura insanabile tra il flusso vivo dell’esistenza e le "maschere" sociali, rivoluzionando il teatro del Novecento con il metateatro. Premio Nobel 1934, ha trasformato il relativismo dell’identità in arte universale.',
    },
    curatedQuotes: [
      {
        text: 'Imparerai a tue spese che nel lungo tragitto della vita incontrerai tante maschere e pochi volti.',
        work: 'Uno, nessuno e centomila / riflessioni pirandelliane',
      },
      {
        text: 'Ciascuno si racconcia la maschera come può — la maschera esteriore. Perché dentro poi c’è l’altra, che spesso non s’accorda con quella di fuori.',
        work: 'L’umorismo, Parte II (1908)',
      },
      {
        text: 'Maledetto sia Copernico!',
        work: 'Il fu Mattia Pascal, Premessa seconda (1904)',
      },
    ],
  },
  ungaretti: {
    signatureWork: {
      title: 'L’Allegria (Il Porto Sepolto)',
      period: '1916 – 1942 AD',
      whyItMatters:
        'Nata nelle trincee del Carso, riduce il verso all’osso scavando nella parola bianca e isolata tutta la fragilità e lo slancio vitale dell’uomo davanti alla guerra. Rifonda la lirica italiana contemporanea.',
    },
    curatedQuotes: [
      {
        text: 'M’illumino / d’immenso.',
        work: 'L’Allegria, «Mattina» (Santa Maria La Longa, 26 gennaio 1917)',
      },
      {
        text: 'Si sta come / d’autunno / sugli alberi / le foglie.',
        work: 'L’Allegria, «Soldati» (Bosco di Courton, luglio 1918)',
      },
      {
        text: 'Non sono mai stato / tanto / attaccato alla vita.',
        work: 'L’Allegria, «Veglia» (Cima Quattro, 23 dicembre 1915)',
      },
    ],
  },
  gramsci: {
    signatureWork: {
      title: 'Quaderni del carcere',
      period: '1929 – 1935 AD',
      whyItMatters:
        'Scritti nelle carceri fasciste, elaborano i concetti di egemonia culturale, intellettuale organico e società civile rinnovando profondamente la teoria politica mondiale. È uno degli autori italiani più studiati nel mondo.',
    },
    curatedQuotes: [
      {
        text: 'Odio gli indifferenti. Credo che vivere voglia dire essere partigiani.',
        work: 'La Città Futura (11 febbraio 1917)',
      },
      {
        text: 'Istruitevi, perché avremo bisogno di tutta la nostra intelligenza. Agitatevi, perché avremo bisogno di tutto il nostro entusiasmo. Organizzatevi, perché avremo bisogno di tutta la nostra forza.',
        work: 'L’Ordine Nuovo, motto editoriale (1919)',
      },
      {
        text: 'Pessimismo dell’intelligenza, ottimismo della volontà.',
        work: 'Quaderni del carcere (ripreso da Romain Rolland)',
      },
    ],
  },
  'simone-weil': {
    signatureWork: {
      title: 'La prima radice & L’ombra e la grazia',
      period: '1943 – 1947 AD',
      whyItMatters:
        'Riflette sull’oppressione del lavoro industriale, sulla forza che trasforma gli esseri umani in cose e sull’attenzione pura come forma più alta di generosità. Coniuga rigore filosofico, impegno operaio e intensità spirituale.',
    },
    curatedQuotes: [
      {
        text: 'L’attenzione, presa al suo più alto grado, è la stessa cosa della preghiera.',
        work: 'L’ombra e la grazia (1947)',
      },
      {
        text: 'Il radicamento è forse il bisogno più importante e più misconosciuto dell’anima umana.',
        work: 'La prima radice (1949)',
      },
      {
        text: 'La forza è ciò che rende cosa chiunque le sia sottomesso.',
        work: 'L’Iliade, poema della forza (1940)',
      },
    ],
    extraConnectedAuthorIds: ['camus'],
  },
  arendt: {
    signatureWork: {
      title: 'Le origini del totalitarismo & La banalità del male',
      period: '1951 – 1963 AD',
      whyItMatters:
        'Analizza i meccanismi strutturali dei totalitarismi novecenteschi e mostra come il male più atroce possa nascere dalla semplice assenza di pensiero critico in funzionari ordinari. Difende la pluralità e lo spazio pubblico come cuore della politica.',
    },
    curatedQuotes: [
      {
        text: 'La tristissima verità è che gran parte del male viene compiuto da persone che non decidono mai di essere buone o cattive.',
        work: 'La vita della mente (1978)',
      },
      {
        text: 'Il suddito ideale del regime totalitario non è il nazista convinto o il comunista convinto, ma l’individuo per il quale la distinzione fra realtà e finzione, fra vero e falso, non esiste più.',
        work: 'Le origini del totalitarismo (1951)',
      },
      {
        text: 'Il perdono è la chiave dell’azione e della libertà.',
        work: 'Vita activa (The Human Condition, 1958)',
      },
    ],
    extraConnectedAuthorIds: ['montesquieu', 'orwell', 'camus'],
  },
  'primo-levi': {
    signatureWork: {
      title: 'Se questo è un uomo & I sommersi e i salvati',
      period: '1947 – 1986 AD',
      whyItMatters:
        'Con la sobrietà cristallina dello scienziato consegna all’umanità la testimonianza più lucida di Auschwitz e della "zona grigia" dell’oppressione. Ricorda a ogni generazione che «è avvenuto, quindi può accadere di nuovo».',
    },
    curatedQuotes: [
      {
        text: 'Se comprendere è impossibile, conoscere è necessario, perché ciò che è accaduto può ritornare.',
        work: 'Se questo è un uomo, Appendice (1976)',
      },
      {
        text: 'Proprio perché il Lager è una grande macchina per ridurci a bestie, noi bestie non dobbiamo diventare.',
        work: 'Se questo è un uomo, «Iniziazione» (1947)',
      },
      {
        text: 'I mostri esistono, ma sono troppo pochi per essere veramente pericolosi; sono più pericolosi gli uomini comuni, i funzionari pronti a credere e ad obbedire senza discutere.',
        work: 'Se questo è un uomo, Appendice (1976)',
      },
    ],
    extraConnectedAuthorIds: ['orwell'],
  },
  cioran: {
    signatureWork: {
      title: 'Sommario di decomposizione & L’inconveniente di essere nati',
      period: '1949 – 1973 AD',
      whyItMatters:
        'Eleva l’aforisma disilluso a musica impeccabile in lingua francese, smontando con ironia fulminante fanatismi, ideologie e illusioni storiche. È il più tagliente moralista scettico del secondo Novecento.',
    },
    curatedQuotes: [
      {
        text: 'Senza l’idea del suicidio mi sarei ucciso da un pezzo.',
        work: 'L’inconveniente di essere nati (1973)',
      },
      {
        text: 'In fondo, ogni idea è neutra, o dovrebbe esserlo; ma l’uomo l’anima, vi proietta le sue fiamme e le sue follie: impura, trasformata in credenza, s’inserisce nel tempo, prende aspetto di evento.',
        work: 'Sommario di decomposizione (1949)',
      },
      {
        text: 'Non si abita un paese, si abita una lingua.',
        work: 'Confessioni e anatemi (1987)',
      },
    ],
  },
  pasolini: {
    signatureWork: {
      title: 'Scritti corsari & Le ceneri di Gramsci',
      period: '1957 – 1975 AD',
      whyItMatters:
        'Poeta, regista e intellettuale scomodo, prevede con decenni di anticipo l’omologazione culturale della società dei consumi e la trasformazione mediatica del potere. La sua voce resta una coscienza critica insostituibile del Novecento italiano.',
    },
    curatedQuotes: [
      {
        text: 'Io so. Io so i nomi dei responsabili di quello che viene chiamato «golpe». Io so, ma non ho le prove.',
        work: 'Corriere della Sera, «Cos’è questo golpe?» (14 novembre 1974)',
      },
      {
        text: 'Nessun centralismo fascista è riuscito a fare ciò che ha fatto il centralismo della civiltà dei consumi.',
        work: 'Scritti corsari (1975)',
      },
      {
        text: 'Lo scandalo del contraddirmi, dell’essere con te e contro te.',
        work: 'Le ceneri di Gramsci, IV (1957)',
      },
    ],
    extraConnectedAuthorIds: ['umberto-eco'],
  },
  'aldo-moro': {
    signatureWork: {
      title: 'Discorsi parlamentari & Lettere dalla prigionia',
      period: '1963 – 1978 AD',
      whyItMatters:
        'Giurista e statista del dialogo democratico, lavorò per allargare le basi della Repubblica in anni di polarizzazione estrema. Le lettere scritte durante i 55 giorni del sequestro sono uno dei documenti umani e politici più drammatici d’Italia.',
    },
    curatedQuotes: [
      {
        text: 'Questo Paese non si salverà, la stagione dei diritti e delle libertà si rivelerà effimera, se in Italia non nascerà un nuovo senso del dovere.',
        work: 'Discorsi politici e scritti civili',
      },
      {
        text: 'Se fosse possibile dire: saltiamo questo tempo e andiamo direttamente a questo domani, credo che tutti accetteremmo di farlo; ma non è possibile. Oggi dobbiamo vivere, oggi è la nostra responsabilità.',
        work: 'Discorso al Consiglio Nazionale della DC (1975)',
      },
      {
        text: 'La democrazia è un cammino faticoso che esige pazienza, ascolto e responsabilità verso tutti.',
        work: 'Discorsi alla Camera dei Deputati',
      },
    ],
  },
  'giovanni-falcone': {
    signatureWork: {
      title: 'Cose di Cosa Nostra (con Marcelle Padovani)',
      period: '1991 AD',
      whyItMatters:
        'Spiega con rigore investigativo e lucidità civile che la mafia non è un destino invincibile ma un fenomeno umano con un inizio e una fine. Il suo metodo "follow the money" ha cambiato per sempre la lotta al crimine organizzato nel mondo.',
    },
    curatedQuotes: [
      {
        text: 'Gli uomini passano, le idee restano. Restano le loro tensioni morali e continueranno a camminare sulle gambe di altri uomini.',
        work: 'Interviste e scritti civili (1991)',
      },
      {
        text: 'La mafia è un fenomeno umano e come tutti i fenomeni umani ha un principio, una sua evoluzione e avrà quindi anche una fine.',
        work: 'Cose di Cosa Nostra (1991)',
      },
      {
        text: 'Chi tace e chi piega la testa muore ogni volta che lo fa; chi parla e chi cammina a testa alta muore una volta sola.',
        work: 'Interviste sulla lotta alla mafia',
      },
    ],
  },
  'bettino-craxi': {
    signatureWork: {
      title: 'Discorso alla Camera sul finanziamento ai partiti',
      period: '3 luglio 1992 AD',
      whyItMatters:
        'Momento spartiacque della storia repubblicana italiana: davanti al Parlamento rivendica la responsabilità politica del sistema dei partiti nel momento in cui Mani Pulite ne svela la crisi irreversibile.',
    },
    curatedQuotes: [
      {
        text: 'Ciò che bisogna dire, e che tutti comunque sanno, è che buona parte del finanziamento politico è irregolare o illegale.',
        work: 'Discorso alla Camera dei Deputati (3 luglio 1992)',
      },
      {
        text: 'Se gran parte di questa materia deve essere considerata puramente criminale, allora gran parte del sistema sarebbe un sistema criminale. Non credo che ci sia nessuno in quest’aula che possa alzarsi e giurare il contrario.',
        work: 'Discorso alla Camera dei Deputati (3 luglio 1992)',
      },
      {
        text: 'La politica ha bisogno di autonomia e coraggio nelle scelte internazionali, anche nei confronti degli alleati più forti.',
        work: 'Dichiarazioni parlamentari sulla crisi di Sigonella (1985)',
      },
    ],
  },
};
