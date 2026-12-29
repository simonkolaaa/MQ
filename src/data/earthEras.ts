export interface EarthEraSubPeriod {
  name: string;
  span: string;
  note: string;
}

export interface EarthEraItem {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  geologicalLabel: string;
  timeframe: string;
  startMya: number;
  endMya: number;
  durationNote: string;
  earthConditions: string;
  lifeHighlights: string[];
  turningPoint: string;
  whyItMattersToday: string;
  subPeriods: EarthEraSubPeriod[];
  imageUrl: string;
  imageCredit: string;
  accentColor: string;
}

/**
 * Le 6 grandi tappe dall'origine dell'Universo (Big Bang) fino a Homo sapiens
 * e alla nascita della scrittura, con dati scientifici rigorosi e immagini reali
 * verificate da Wikimedia Commons / NASA / archivi museali.
 */
export const EARTH_LIFE_ERAS: EarthEraItem[] = [
  {
    id: 'big-bang-cosmologia',
    order: 1,
    title: 'Big Bang & Cosmologia',
    shortTitle: 'Big Bang',
    geologicalLabel: 'Cosmologia Primordiale · Nascita del Sistema Solare',
    timeframe: '13,8 → 4,6 miliardi di anni fa',
    startMya: 13800,
    endMya: 4600,
    durationNote: 'Oltre 9,2 miliardi di anni prima che esistesse la Terra',
    earthConditions:
      'Nessun pianeta ancora formato: espansione dello spazio-tempo, plasma primordiale, accensione delle prime stelle di Popolazione III, esplosioni di supernove e formazione della nebulosa proto-solare.',
    lifeHighlights: [
      'Nucleosintesi primordiale: nei primi 3 minuti nascono idrogeno ed elio',
      'Prime galassie e stelle giganti che fondono carbonio, ossigeno e ferro nei loro nuclei',
      'Esplosioni di supernove e collisioni di stelle di neutroni che seminano elementi pesanti nello spazio',
      '4,6 miliardi di anni fa: collasso della nebulosa solare che accende il Sole e i pianeti',
    ],
    turningPoint:
      'La morte delle prime generazioni di stelle: senza le loro esplosioni in supernova l’universo conterrebbe quasi solo idrogeno ed elio e nessun pianeta roccioso o molecola biologica potrebbe esistere.',
    whyItMattersToday:
      'Ogni atomo di ferro nel nostro sangue, di calcio nelle ossa e di ossigeno nei polmoni è stato forgiato miliardi di anni fa nel cuore di stelle ormai spente; e il segnale fossile del Big Bang pervade ancora l’intero cielo come radiazione cosmica di fondo.',
    subPeriods: [
      {
        name: 'Inflazione & Nucleosintesi',
        span: '13,8 mld di anni fa',
        note: 'Nascita dello spazio-tempo e dei primi nuclei leggeri',
      },
      {
        name: 'Ricombinazione (CMB)',
        span: '380.000 anni dopo',
        note: 'L’universo diventa trasparente alla luce',
      },
      {
        name: 'Alba Cosmica & Supernove',
        span: '13,5 – 5 mld di anni fa',
        note: 'Galassie, stelle e forgiatura degli elementi chimici',
      },
      {
        name: 'Nebulosa Solare',
        span: '4,6 mld di anni fa',
        note: 'Accensione del Sole e disco protoplanetario',
      },
    ],
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Eagle_nebula_pillars.jpg/960px-Eagle_nebula_pillars.jpg',
    imageCredit: 'NASA / ESA · Hubble Space Telescope (Pilastri della Creazione), Wikimedia Commons',
    accentColor: '#f59e0b',
  },
  {
    id: 'adeano-archeano',
    order: 2,
    title: 'Adeano & Archeano — Nascita della Terra e della Vita',
    shortTitle: 'Adeano & Archeano',
    geologicalLabel: 'Eoni Adeano e Archeano',
    timeframe: '4,5 → 2,5 miliardi di anni fa',
    startMya: 4540,
    endMya: 2500,
    durationNote: 'Quasi metà dell’intera storia del pianeta Terra (~2 miliardi di anni)',
    earthConditions:
      'Crosta inizialmente fusa e bombardata da asteroidi; atmosfera densa di CO₂, metano e vapore acqueo (zero ossigeno libero), oceani caldi formatisi appena la crosta si raffredda e primi protocontinenti.',
    lifeHighlights: [
      'Impatto gigante con il protopianeta Theia (~4,5 mld): nasce la Luna che stabilizza l’asse terrestre e le maree',
      'Sorgenti idrotermali sottomarine ("camini neri") ricche di minerali e gradienti chimici',
      'LUCA (Last Universal Common Ancestor, ~3,8-4 mld): l’antenato unicellulare comune di tutta la vita terrestre',
      'Primi batteri e archei anaerobi che colonizzano gli oceani primordiali',
    ],
    turningPoint:
      'L’emergere della chimica autoreplicante (RNA/DNA e membrane cellulari) vicino alle sorgenti idrotermali: la materia inerte inizia a conservare informazione, duplicarsi ed evolvere per selezione naturale.',
    whyItMattersToday:
      'Condividiamo ancora lo stesso codice genetico e lo stesso meccanismo energetico cellulare (ATP) con i batteri di 3,8 miliardi di anni fa; senza la Luna nata dall’impatto di Theia il clima terrestre sarebbe caotico e inospitale.',
    subPeriods: [
      {
        name: 'Adeano',
        span: '4,54 – 4,0 mld',
        note: 'Impatto di Theia (Luna), oceani primordiali e bombardamento meteoritico',
      },
      {
        name: 'Eoarcheano',
        span: '4,0 – 3,6 mld',
        note: 'Prime rocce continentali stabili e tracce biochimiche di LUCA',
      },
      {
        name: 'Paleo & Mesoarcheano',
        span: '3,6 – 2,8 mld',
        note: 'Diffusione dei procarioti e prime stromatoliti fossili',
      },
      {
        name: 'Neoarcheano',
        span: '2,8 – 2,5 mld',
        note: 'Compare la fotosintesi ossigenica nei cianobatteri',
      },
    ],
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Blacksmoker_in_Atlantic_Ocean.jpg/960px-Blacksmoker_in_Atlantic_Ocean.jpg',
    imageCredit: 'NOAA / P. Rona · Sorgente idrotermale atlantica, Wikimedia Commons',
    accentColor: '#e07652',
  },
  {
    id: 'proterozoico',
    order: 3,
    title: 'Proterozoico — Grande Ossidazione & Primi Pluricellulari',
    shortTitle: 'Proterozoico',
    geologicalLabel: 'Eone Proterozoico',
    timeframe: '2,5 miliardi → 541 milioni di anni fa',
    startMya: 2500,
    endMya: 541,
    durationNote: 'Quasi 2 miliardi di anni di trasformazione lenta e decisiva',
    earthConditions:
      'L’ossigeno prodotto dai cianobatteri arrugginisce gli oceani e invade l’atmosfera, formando lo strato di ozono; il crollo del metano innesca glaciazioni estreme ("Terra a palla di neve" / Snowball Earth).',
    lifeHighlights: [
      'Cianobatteri e stromatoliti: inventano la fotosintesi ossigenica cambiando per sempre il chimismo del pianeta',
      'Endosimbiosi (~1,8-2 mld): nascono le prime cellule eucariote dotate di nucleo e mitocondri',
      'Comparsa della riproduzione sessuata, che accelera vertiginosamente la variabilità evolutiva',
      'Fauna di Ediacara (~600-541 mln): primi organismi pluricellulari molli macroscopici sui fondali marini',
    ],
    turningPoint:
      'Il Grande Evento Ossidativo (~2,4 miliardi di anni fa): veleno letale per la maggior parte dei microbi anaerobi allora esistenti, ma carburante ad altissima resa energetica indispensabile per animali complessi.',
    whyItMattersToday:
      'Ogni respiro che facciamo e lo scudo di ozono che ci protegge dai raggi ultravioletti sono l’eredità diretta dei cianobatteri del Proterozoico; inoltre i mitocondri nelle nostre cellule erano un tempo batteri autonomi.',
    subPeriods: [
      {
        name: 'Paleoproterozoico',
        span: '2,5 – 1,6 mld',
        note: 'Grande Ossidazione e nascita delle prime cellule eucariote',
      },
      {
        name: 'Mesoproterozoico',
        span: '1,6 – 1,0 mld',
        note: 'Supercontinente Rodinia e riproduzione sessuata',
      },
      {
        name: 'Criogeniano',
        span: '720 – 635 mln',
        note: 'Glaciazioni globali "Snowball Earth"',
      },
      {
        name: 'Ediacarano',
        span: '635 – 541 mln',
        note: 'Primi grandi organismi pluricellulari (Fauna di Ediacara)',
      },
    ],
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Stromatolithe_Pal%C3%A9oarch%C3%A9en_-_MNHT.PAL.2009.10.1.jpg/960px-Stromatolithe_Pal%C3%A9oarch%C3%A9en_-_MNHT.PAL.2009.10.1.jpg',
    imageCredit: 'Muséum de Toulouse · Stromatolite fossile, Wikimedia Commons',
    accentColor: '#10b981',
  },
  {
    id: 'paleozoico',
    order: 4,
    title: 'Paleozoico — Dai Trilobiti alla Conquista della Terra',
    shortTitle: 'Paleozoico',
    geologicalLabel: 'Era Paleozoica (Eone Fanerozoico)',
    timeframe: '541 → 252 milioni di anni fa',
    startMya: 541,
    endMya: 252,
    durationNote: '289 milioni di anni di esplosione biologica e conquista dei continenti',
    earthConditions:
      'Mari caldi e ricchi di vita, foreste tropicali gigantesche che spingono l’ossigeno fino al 35% nel Carbonifero, fino alla fusione di tutte le terre emerse nel supercontinente Pangea.',
    lifeHighlights: [
      'Esplosione del Cambriano: compaiono occhi, gusci, predatori, trilobiti e quasi tutti i grandi piani corporei animali',
      'Primi pesci vertebrati e conquista delle terre emerse da parte di piante vascolari, funghi e insetti',
      'Devoniano e Carbonifero: dai pesci con pinne lobate (Tiktaalik) nascono anfibi, rettili e foreste sterminate',
      'Permiano: fioriscono i sinapsidi (antenati lontani dei mammiferi) sulla Pangea',
    ],
    turningPoint:
      'La Grande Estinzione del Permiano-Triassico (252 milioni di anni fa, "The Great Dying"): immani eruzioni vulcaniche in Siberia scatenano riscaldamento estremo e anossia marina, spazzando via oltre il 90% delle specie marine e il 70% di quelle terrestri.',
    whyItMattersToday:
      'La nostra colonna vertebrale, gli occhi, i quattro arti e i polmoni nascono nel Paleozoico; inoltre le immense foreste sepolte del Carbonifero hanno formato i giacimenti di carbone che hanno alimentato la Rivoluzione Industriale.',
    subPeriods: [
      {
        name: 'Cambriano',
        span: '541 – 485 mln',
        note: 'Esplosione della biodiversità marina e trilobiti',
      },
      {
        name: 'Ordoviciano',
        span: '485 – 444 mln',
        note: 'Primi vertebrati marini e prime piante terrestri',
      },
      {
        name: 'Siluriano',
        span: '444 – 419 mln',
        note: 'Piante vascolari e artropodi sulle terre emerse',
      },
      {
        name: 'Devoniano',
        span: '419 – 359 mln',
        note: 'Età dei pesci e primi tetrapodi anfibi',
      },
      {
        name: 'Carbonifero',
        span: '359 – 299 mln',
        note: 'Foreste gigantesche, insetti enormi e primi rettili',
      },
      {
        name: 'Permiano',
        span: '299 – 252 mln',
        note: 'Supercontinente Pangea e Grande Estinzione finale',
      },
    ],
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Trilobita_Diversity.png/960px-Trilobita_Diversity.png',
    imageCredit: 'Wikimedia Commons · Diversità fossile dei Trilobiti (Paleozoico)',
    accentColor: '#38bdf8',
  },
  {
    id: 'mesozoico',
    order: 5,
    title: 'Mesozoico — L’Era dei Dinosauri',
    shortTitle: 'Mesozoico',
    geologicalLabel: 'Era Mesozoica (Triassico · Giurassico · Cretaceo)',
    timeframe: '252 → 66 milioni di anni fa',
    startMya: 252,
    endMya: 66,
    durationNote: '186 milioni di anni di dominio dei rettili e fioritura del mondo moderno',
    earthConditions:
      'Clima generalmente caldo e privo di calotte polari estese; la Pangea si frattura aprendo l’Oceano Atlantico e separando i continenti verso la loro geografia moderna.',
    lifeHighlights: [
      'Dinosauri padroni degli ecosistemi terrestri per oltre 160 milioni di anni (erbivori giganti e teropodi)',
      'Comparsa dei primi piccoli mammiferi notturni e dei primi uccelli piumati evoluti dai dinosauri teropodi',
      'Rettili marini (ittiosauri, plesiosauri) e pterosauri padroni dei cieli',
      'Rivoluzione delle angiosperme nel Cretaceo: compaiono i fiori e la coevoluzione con api e impollinatori',
    ],
    turningPoint:
      'L’impatto dell’asteroide di Chicxulub (66 milioni di anni fa, Yucatán): un corpo di ~10 km oscura il cielo per anni causando l’estinzione di tutti i dinosauri non-aviani e liberando le nicchie ecologiche per i mammiferi.',
    whyItMattersToday:
      'Gli uccelli che volano oggi sopra le nostre città sono letteralmente dinosauri sopravvissuti; e fiori, frutti e impollinatori che sostengono l’agricoltura umana sono nati nel Cretaceo.',
    subPeriods: [
      {
        name: 'Triassico',
        span: '252 – 201 mln',
        note: 'Ripresa dopo il Permiano, primi dinosauri e primi mammiferi',
      },
      {
        name: 'Giurassico',
        span: '201 – 145 mln',
        note: 'Dinosauri giganti (sauropodi), primi uccelli (Archaeopteryx)',
      },
      {
        name: 'Cretaceo',
        span: '145 – 66 mln',
        note: 'Comparsa dei fiori, T. rex e asteroide di Chicxulub',
      },
    ],
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Tyrannosaurus_Rex_Holotype.jpg/960px-Tyrannosaurus_Rex_Holotype.jpg',
    imageCredit: 'Carnegie Museum of Natural History · Tyrannosaurus rex, Wikimedia Commons',
    accentColor: '#a855f7',
  },
  {
    id: 'cenozoico',
    order: 6,
    title: 'Cenozoico — Mammiferi & Evoluzione di Homo sapiens',
    shortTitle: 'Cenozoico & Homo sapiens',
    geologicalLabel: 'Era Cenozoica · Dalle Savane alla Scrittura',
    timeframe: '66 milioni di anni fa → 3000 a.C.',
    startMya: 66,
    endMya: 0.005,
    durationNote: 'Gli ultimi 66 milioni di anni (Homo sapiens appare solo 300.000 anni fa!)',
    earthConditions:
      'Sollevamento di Alpi e Himalaya, raffreddamento graduale con nascita delle calotte polari, espansione delle savane africane e cicli glaciali del Pleistocene seguiti dal clima stabile dell’Olocene.',
    lifeHighlights: [
      'Radiazione dei mammiferi, nascita dei primati e divergenza degli ominini in Africa (~6-7 mln di anni fa)',
      'Australopithecus (bipedismo), Homo habilis (primi strumenti litici) e Homo erectus (controllo del fuoco e migrazioni)',
      'Homo sapiens (~300.000 anni fa in Africa): linguaggio simbolico complesso, arte rupestre di Lascaux e cooperazione su larga scala',
      'Rivoluzione Agricola (~10.000 a.C.) e invenzione della scrittura (~3200 a.C.) in Mesopotamia ed Egitto: nasce la Storia',
    ],
    turningPoint:
      'La Rivoluzione Cognitiva e la nascita della scrittura: per la prima volta l’evoluzione non passa più solo attraverso la lentezza del DNA, ma attraverso cultura, memoria esterna, leggi, miti e filosofia.',
    whyItMattersToday:
      'In un pianeta vecchio 4,54 miliardi di anni, l’intera storia delle civiltà umane occupa meno dello 0,0002% del tempo terrestre — eppure in quell’istante siamo arrivati a scrivere Omero, scoprire la relatività e interrogarci sulle stelle da cui proveniamo.',
    subPeriods: [
      {
        name: 'Paleogene',
        span: '66 – 23 mln',
        note: 'Espansione dei mammiferi e comparsa dei primi primati',
      },
      {
        name: 'Neogene',
        span: '23 – 2,6 mln',
        note: 'Savane africane, Australopithecus e primi utensili (Homo habilis)',
      },
      {
        name: 'Pleistocene',
        span: '2,6 mln – 11.700 fa',
        note: 'Homo erectus e fuoco, Homo sapiens, glaciazioni e arte rupestre',
      },
      {
        name: 'Olocene · Rivoluzione Agricola',
        span: '10.000 – 3000 a.C.',
        note: 'Agricoltura, prime città e nascita della scrittura',
      },
    ],
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/1/1e/Lascaux_painting.jpg',
    imageCredit: 'Grotte di Lascaux (~17.000 a.C.) · Arte Paleolitica, Wikimedia Commons',
    accentColor: '#d4a959',
  },
];
