export type ZodiacElement = 'Fuoco' | 'Terra' | 'Aria' | 'Acqua';
export type ZodiacModality = 'Cardinale' | 'Fisso' | 'Mobile';

export interface ZodiacSignItem {
  id: string;
  name: string;
  latinName: string;
  symbol: string;
  dates: string;
  element: ZodiacElement;
  modality: ZodiacModality;
  constellation: string;
  classicalPlanet: string;
  archetypeTitle: string;
  symbolicMeaning: string;
  culturalTraits: string[];
  whyItEndured: string;
  babylonianRoots: string;
  grecoRomanMyth: string;
  imageUrl: string;
  imageCredit: string;
}

export const ZODIAC_ELEMENTS: ZodiacElement[] = [
  'Fuoco',
  'Terra',
  'Aria',
  'Acqua',
];

/**
 * I 12 segni dello Zodiaco letti con taglio astronomico, storico-culturale e mitologico
 * (non oroscopo generico), corredati dalle tavole celesti storiche Urania's Mirror (1825,
 * Sidney Hall / Richard Rouse Bloxam) da Wikimedia Commons.
 */
export const ZODIAC_SIGNS: ZodiacSignItem[] = [
  {
    id: 'ariete',
    name: 'Ariete',
    latinName: 'Aries',
    symbol: '♈',
    dates: '21 marzo – 19 aprile',
    element: 'Fuoco',
    modality: 'Cardinale',
    constellation: 'Ariete (Hamal, Sheratan)',
    classicalPlanet: 'Marte',
    archetypeTitle: 'L’Iniziatore · La Scintilla dell’Equinozio',
    symbolicMeaning:
      'Apre il ciclo zodiacale occidentale coincidendo storicamente con l’equinozio di primavera (il "Punto Vernale"): incarna la rottura dell’inverno, lo slancio primordiale e il coraggio dell’inizio.',
    culturalTraits: [
      'Impulso pionieristico e iniziativa diretta',
      'Franchezza immediata e energia competitiva',
      'Tensione tra ardore eroico e impazienza',
    ],
    whyItEndured:
      'Per oltre duemila anni il "Primo Punto d’Ariete" è stato lo zero delle coordinate celesti astronomiche (anche dopo che la precessione degli equinozi lo ha spostato nei Pesci).',
    babylonianRoots:
      'Nei cataloghi stellari babilonesi MUL.APIN (II millennio a.C.) questa fascia del cielo era chiamata LU.HUN.GA, «Il Lavoratore Agricolo», legata all’inizio della stagione dei campi e solo in epoca tardo-babilonese associata al montone sacrificale.',
    grecoRomanMyth:
      'Nel mito greco rappresenta Crisomallo, il leggendario ariete alato dal Vello d’Oro inviato da Zeus per salvare i fratelli Frisso ed Elle; il suo vello in Colchide diventerà l’obiettivo della spedizione di Giasone e degli Argonauti.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Sidney_Hall_-_Urania%27s_Mirror_-_Aries_and_Musca_Borealis.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Aries_and_Musca_Borealis.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'toro',
    name: 'Toro',
    latinName: 'Taurus',
    symbol: '♉',
    dates: '20 aprile – 20 maggio',
    element: 'Terra',
    modality: 'Fisso',
    constellation: 'Toro (Aldebaran, Pleiadi, Iadi)',
    classicalPlanet: 'Venere',
    archetypeTitle: 'Il Costruttore · Fertilità e Permanenza',
    symbolicMeaning:
      'Simboleggia la consolidazione della primavera: dalla scintilla si passa alla materia viva, alla tenacia agricola, ai sensi e alla capacità di costruire opere durevoli.',
    culturalTraits: [
      'Costanza paziente e radicamento concreto',
      'Senso estetico, piacere materiale e cura della forma',
      'Fermezza che può irrigidirsi in ostinazione',
    ],
    whyItEndured:
      'Ospita le Pleiadi e la gigante rossa Aldebaran, tra gli asterismi più riconosciuti fin dal Paleolitico (alcuni studiosi li individuano perfino sulle pareti delle grotte di Lascaux).',
    babylonianRoots:
      'In Mesopotamia era GU4.AN.NA, «Il Toro Celeste» dell’Epopea di Gilgamesh, inviato dalla dea Ishtar contro l’eroe di Uruk. Tra il 4000 e il 2000 a.C. segnava addirittura l’equinozio di primavera.',
    grecoRomanMyth:
      'I Greci vi riconobbero il candido toro in cui Zeus si trasformò per rapire la principessa fenicia Europa e condurla a Creta — mito da cui deriva il nome stesso del continente europeo.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Sidney_Hall_-_Urania%27s_Mirror_-_Taurus.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Taurus.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'gemelli',
    name: 'Gemelli',
    latinName: 'Gemini',
    symbol: '♊',
    dates: '21 maggio – 20 giugno',
    element: 'Aria',
    modality: 'Mobile',
    constellation: 'Gemelli (Castore e Polluce)',
    classicalPlanet: 'Mercurio',
    archetypeTitle: 'Il Messaggero · Dualità, Parola e Scambio',
    symbolicMeaning:
      'Chiude la primavera aprendo il passaggio verso l’estate: rappresenta il doppio, la curiosità instancabile, la mediazione linguistica e il dialogo tra poli opposti.',
    culturalTraits: [
      'Agilità mentale, ironia e versatilità comunicativa',
      'Attrazione per la novità e il confronto di idee',
      'Oscillazione tra brillantezza e dispersione',
    ],
    whyItEndured:
      'Le due stelle gemelle Castore e Polluce erano considerate nel Mediterraneo antico i fari protettori dei marinai in tempesta (e nel folklore il "fuoco di Sant’Elmo" sugli alberi delle navi).',
    babylonianRoots:
      'I Babilonesi la chiamavano MASH.TAB.BA.GAL.GAL, «I Grandi Gemelli», identificandoli con le divinità guardiane Meshlamtaea e Lugalirra poste a presidio dei confini tra mondo visibile e inferi.',
    grecoRomanMyth:
      'Sono i Dioscuri Castore (mortale) e Polluce (immortale), figli di Leda: alla morte del fratello, Polluce chiese a Zeus di condividere la propria immortalità, ottenendo di alternarsi insieme tra l’Olimpo e l’Ade e brillare uniti in cielo.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Sidney_Hall_-_Urania%27s_Mirror_-_Gemini.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Gemini.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'cancro',
    name: 'Cancro',
    latinName: 'Cancer',
    symbol: '♋',
    dates: '21 giugno – 22 luglio',
    element: 'Acqua',
    modality: 'Cardinale',
    constellation: 'Cancro (Ammasso del Presepe / M44)',
    classicalPlanet: 'Luna',
    archetypeTitle: 'Il Custode · Memoria, Casa e Solstizio',
    symbolicMeaning:
      'Segna il solstizio d’estate, momento in cui il Sole raggiunge la massima altezza e inizia simbolicamente a "retrocedere" come un granchio: incarna radici, protezione e sensibilità emotiva.',
    culturalTraits: [
      'Memoria profonda, empatia e senso di appartenenza',
      'Immaginazione intensa e istinto protettivo',
      'Corazza esterna a difesa di un animo vulnerabile',
    ],
    whyItEndured:
      'Ha dato il nome geografico al Tropico del Cancro (23°26’ Nord), perché nell’antichità classica il Sole sostava proprio in questa costellazione al solstizio estivo.',
    babylonianRoots:
      'Nell’astronomia mesopotamica era AL.LUL, il Granchio o la Tartaruga delle acque primordiali, legato all’ammasso stellare del Presepe (Praesepe) usato dagli antichi anche per prevedere le piogge.',
    grecoRomanMyth:
      'Nel mito di Eracle è il granchio Karkinos, inviato da Era a mordere il tallone dell’eroe durante la lotta contro l’Idra di Lerna: schiacciato da Eracle, venne ricompensato dalla dea con un posto tra le stelle.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Sidney_Hall_-_Urania%27s_Mirror_-_Cancer.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Cancer.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'leone',
    name: 'Leone',
    latinName: 'Leo',
    symbol: '♌',
    dates: '23 luglio – 22 agosto',
    element: 'Fuoco',
    modality: 'Fisso',
    constellation: 'Leone (Regolo, Denebola)',
    classicalPlanet: 'Sole',
    archetypeTitle: 'Il Sovrano · Splendore Solare e Magnanimità',
    symbolicMeaning:
      'Nel cuore dell’estate incarna la luce piena, la creatività teatrale, il coraggio regale e il desiderio umano di lasciare un’impronta luminosa nel mondo.',
    culturalTraits: [
      'Carisma naturale, generosità e fierezza',
      'Vocazione creativa e leadership visibile',
      'Rischio di orgoglio eccessivo quando manca ascolto',
    ],
    whyItEndured:
      'La sua stella più brillante, Regolo («Piccolo Re»), era una delle quattro "Stelle Reali" della Persia antica ed è visibile con una sagoma inconfondibile a falce nel cielo primaverile.',
    babylonianRoots:
      'In Mesopotamia era UR.GU.LA, «Il Grande Leone», associato alla calura estiva più intensa e alla piena del Nilo in Egitto (dove le chiuse d’irrigazione avevano spesso teste leonine).',
    grecoRomanMyth:
      'Rappresenta il leggendario Leone di Nemea dalla pelle impenetrabile, prima delle dodici fatiche di Eracle: dopo averlo sconfitto a mani nude, l’eroe ne indossò la pelliccia e Zeus pose la fiera nello zodiaco.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Sidney_Hall_-_Urania%27s_Mirror_-_Leo_Major_and_Leo_Minor.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Leo_Major_and_Leo_Minor.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'vergine',
    name: 'Vergine',
    latinName: 'Virgo',
    symbol: '♍',
    dates: '23 agosto – 22 settembre',
    element: 'Terra',
    modality: 'Mobile',
    constellation: 'Vergine (Spica, Vindemiatrix)',
    classicalPlanet: 'Mercurio',
    archetypeTitle: 'L’Analista · Raccolto, Ordine e Discernimento',
    symbolicMeaning:
      'Coincide col tempo della mietitura e della separazione del grano dalla pula: rappresenta il metodo critico, la precisione artigianale, il servizio utile e la chiarezza intellettuale.',
    culturalTraits: [
      'Spirito osservatore, rigore analitico e misura',
      'Dedizione concreta e cura dei dettagli',
      'Tendenza all’ipercriticismo verso sé e gli altri',
    ],
    whyItEndured:
      'È la seconda costellazione più estesa dell’intero cielo e ospita Spica («Spiga di grano») oltre al Superammasso della Vergine, cuore gravitazionale del nostro angolo di universo.',
    babylonianRoots:
      'I Babilonesi la chiamavano AB.SIN, «Il Solco» o la dea della fertilità Shala con in mano una spiga d’orzo, calendario celeste della semina e del raccolto mesopotamico.',
    grecoRomanMyth:
      'Identificata con Demetra/Persefone o con Astrea (Dike), la dea della Giustizia che visse tra gli uomini durante l’Età dell’Oro e fu l’ultima immortale ad abbandonare la Terra salendo in cielo nell’Età del Ferro.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Sidney_Hall_-_Urania%27s_Mirror_-_Virgo.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Virgo.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'bilancia',
    name: 'Bilancia',
    latinName: 'Libra',
    symbol: '♎',
    dates: '23 settembre – 22 ottobre',
    element: 'Aria',
    modality: 'Cardinale',
    constellation: 'Bilancia (Zubenelgenubi, Zubeneschamali)',
    classicalPlanet: 'Venere',
    archetypeTitle: 'Il Mediatore · Equilibrio, Diritto e Armonia',
    symbolicMeaning:
      'Apre l’equinozio d’autunno, quando giorno e notte hanno identica durata: unico segno inanimato dello zodiaco, incarna la giustizia imparziale, la diplomazia e la misura estetica.',
    culturalTraits: [
      'Ricerca di equità, dialogo e armonia sociale',
      'Gusto per la proporzione e il confronto civile',
      'Indecisione quando pesa troppo a lungo i pro e i contro',
    ],
    whyItEndured:
      'La bilancia a due piatti è rimasta nell’iconografia giuridica mondiale come emblema universale della legge e dell’equilibrio dei poteri.',
    babylonianRoots:
      'Nei testi babilonesi era ZIB.BA.AN.NA, «La Bilancia del Cielo», strumento sacro al dio solare Shamash — custode della verità e della giustizia — prima che i Greci antichi la unissero per secoli alle chele dello Scorpione.',
    grecoRomanMyth:
      'Furono i Romani (in particolare in età augustea, cantati da Virgilio nelle Georgiche) a ripristinarla stabilmente come la bilancia impugnata dalla dea della Giustizia Astrea per pesare il destino e le azioni umane.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Sidney_Hall_-_Urania%27s_Mirror_-_Libra.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Libra.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'scorpione',
    name: 'Scorpione',
    latinName: 'Scorpius',
    symbol: '♏',
    dates: '23 ottobre – 21 novembre',
    element: 'Acqua',
    modality: 'Fisso',
    constellation: 'Scorpione (Antares, Shaula)',
    classicalPlanet: 'Marte (e Plutone nella tradizione moderna)',
    archetypeTitle: 'L’Indagatore · Profondità, Crisi e Trasformazione',
    symbolicMeaning:
      'Nel cuore dell’autunno, quando la natura si spoglia per rigenerarsi, incarna l’intensità emotiva, lo sguardo che scava sotto le apparenze e la capacità di rinascere dalle crisi.',
    culturalTraits: [
      'Lucidità psicologica, determinazione e magnetismo',
      'Fedeltà assoluta alla verità anche quando brucia',
      'Intensità che teme il tradimento e la superficialità',
    ],
    whyItEndured:
      'La sua stella cuore, la supergigante rossa Antares («Rivale di Marte»), disegna una delle figure celesti più spettacolari e antiche dell’emisfero australe e mediterraneo.',
    babylonianRoots:
      'In Mesopotamia era GIR.TAB, «Lo Scorpione» o «Colui che morde col pungiglione», creatura guardiana delle porte della montagna solare nell’Epopea di Gilgamesh.',
    grecoRomanMyth:
      'Secondo il mito greco fu lo scorpione gigante evocato da Gea (o da Artemide) per punire l’arroganza del cacciatore Orione: per questo Zeus li pose agli estremi opposti del cielo, così che quando sorge lo Scorpione, Orione tramonta sempre all’orizzonte.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Sidney_Hall_-_Urania%27s_Mirror_-_Scorpio.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Scorpio.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'sagittario',
    name: 'Sagittario',
    latinName: 'Sagittarius',
    symbol: '♐',
    dates: '22 novembre – 21 dicembre',
    element: 'Fuoco',
    modality: 'Mobile',
    constellation: 'Sagittario (Kaus Australis, centro della Via Lattea)',
    classicalPlanet: 'Giove',
    archetypeTitle: 'L’Esploratore · Orizzonte, Viaggio e Filosofia',
    symbolicMeaning:
      'Una freccia tesa oltre l’orizzonte dell’inverno imminente: rappresenta l’espansione culturale, l’amore per il viaggio, la ricerca di senso filosofico e l’entusiasmo ideale.',
    culturalTraits: [
      'Slancio esplorativo, ottimismo e respiro cosmopolita',
      'Sete di conoscenza, ironia diretta e libertà',
      'Insofferenza verso dogmi chiusi e routine rigide',
    ],
    whyItEndured:
      'Guardando verso la costellazione del Sagittario si guarda letteralmente verso il centro galattico della Via Lattea e il buco nero supermassiccio Sagittarius A*.',
    babylonianRoots:
      'I Babilonesi vi vedevano PA.BIL.SAG, divinità guerriera alata con arco e coda di scorpione, protettrice delle rotte carovaniere e dei confini lontani.',
    grecoRomanMyth:
      'I Greci lo identificarono spesso con il centauro Chirone — saggio educatore di Achille, Asclepio e Giasone — oppure con il satiro Crotone, inventore dell’arco, celebrato dalle Muse tra le stelle.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Sidney_Hall_-_Urania%27s_Mirror_-_Sagittarius_and_Corona_Australis%2C_Microscopium%2C_and_Telescopium.png/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Sagittarius_and_Corona_Australis%2C_Microscopium%2C_and_Telescopium.png',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'capricorno',
    name: 'Capricorno',
    latinName: 'Capricornus',
    symbol: '♑',
    dates: '22 dicembre – 19 gennaio',
    element: 'Terra',
    modality: 'Cardinale',
    constellation: 'Capricorno (Deneb Algedi)',
    classicalPlanet: 'Saturno',
    archetypeTitle: 'Lo Stratega · Disciplina, Tempo e Vetta',
    symbolicMeaning:
      'Inaugura il solstizio d’inverno, la notte più lunga da cui la luce ricomincia lentamente a salire: simboleggia ambizione paziente, senso di responsabilità, legge e resistenza.',
    culturalTraits: [
      'Autodisciplina, visione di lungo periodo e concretezza',
      'Senso del dovere, integrità e sobrietà',
      'Rischio di durezza emotiva sotto il peso della responsabilità',
    ],
    whyItEndured:
      'Ha dato il nome al Tropico del Capricorno (23°26’ Sud) e fu scelto dall’imperatore Augusto come proprio emblema personale sulle monete romane in quanto segno della rinascita della luce.',
    babylonianRoots:
      'È una delle immagini più fedelmente conservate dalla Mesopotamia: SUHUR.MASH, la «Capra-Pesce», animale sacro al dio Enki/Ea, signore della saggezza, delle acque profonde e delle arti civili.',
    grecoRomanMyth:
      'Nel mito greco racconta la metamorfosi del dio Pan che, per sfuggire al mostro Tifone, si tuffò nel Nilo trasformando la metà inferiore in coda di pesce; oppure ricorda la capra Amaltea che nutrì Zeus bambino.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Sidney_Hall_-_Urania%27s_Mirror_-_Capricornus.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Capricornus.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'acquario',
    name: 'Acquario',
    latinName: 'Aquarius',
    symbol: '♒',
    dates: '20 gennaio – 18 febbraio',
    element: 'Aria',
    modality: 'Fisso',
    constellation: 'Acquario (Sadalmelik, Sadalsuud)',
    classicalPlanet: 'Saturno (e Urano nella tradizione moderna)',
    archetypeTitle: 'Il Visionario · Utopia, Scienza e Fratellanza',
    symbolicMeaning:
      'Raffigurato come il portatore d’acqua che versa onde di conoscenza sul mondo: simboleggia pensiero anticonformista, spirito comunitario, innovazione e sguardo rivolto al futuro.',
    culturalTraits: [
      'Indipendenza intellettuale e originalità di visione',
      'Sensibilità verso cause collettive e progresso civile',
      'Distacco emotivo quando l’ideale supera il singolo',
    ],
    whyItEndured:
      'Per effetto della precessione degli equinozi, l’ingresso del punto vernale in questa costellazione ha alimentato per tutto il Novecento il mito culturale della "Nuova Era dell’Acquario".',
    babylonianRoots:
      'In Mesopotamia era GU.LA, «Il Grande» (il dio Ea stesso che regge i vasi da cui sgorgano il Tigri e l’Eufrate), associato alla stagione delle grandi piogge invernali che rigeneravano i raccolti.',
    grecoRomanMyth:
      'I Greci lo collegarono sia a Deucalione (il sopravvissuto al Diluvio universale greco) sia al giovane principe troiano Ganimede, rapito dall’aquila di Zeus per diventare il coppiere immortale degli dèi.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Sidney_Hall_-_Urania%27s_Mirror_-_Aquarius%2C_Piscis_Australis_%26_Ballon_Aerostatique.jpg/960px-Sidney_Hall_-_Urania%27s_Mirror_-_Aquarius%2C_Piscis_Australis_%26_Ballon_Aerostatique.jpg',
    imageCredit: 'Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
  {
    id: 'pesci',
    name: 'Pesci',
    latinName: 'Pisces',
    symbol: '♓',
    dates: '19 febbraio – 20 marzo',
    element: 'Acqua',
    modality: 'Mobile',
    constellation: 'Pesci (Alrescha)',
    classicalPlanet: 'Giove (e Nettuno nella tradizione moderna)',
    archetypeTitle: 'Il Poeta · Sogno, Compassione e Confine del Ciclo',
    symbolicMeaning:
      'Chiude l’anno zodiacale sciogliendo i ghiacci dell’inverno nell’oceano comune: simboleggia empatia universale, immaginazione artistica, misticismo e sintesi di tutte le esperienze precedenti.',
    culturalTraits: [
      'Sensibilità intuitiva, empatia e immaginazione poetica',
      'Capacità di cogliere sfumature invisibili alla logica pura',
      'Bisogno di confini chiari per non disperdersi nel sogno',
    ],
    whyItEndured:
      'Oggi il punto equinoziale di primavera cade proprio nella costellazione dei Pesci (da circa duemila anni), unendo il simbolo dei due pesci alla storia religiosa e artistica del Mediterraneo.',
    babylonianRoots:
      'I Babilonesi riconoscevano qui KUN.MESH («Le Code»), due pesci o una rondine e un pesce legati da un cordone celeste che rappresentava i corsi gemelli del Tigri e dell’Eufrate.',
    grecoRomanMyth:
      'Narra la fuga di Afrodite e del figlio Eros dal mostro Tifone lungo le rive dell’Eufrate: per non perdersi nella corrente si trasformarono in due pesci legati insieme da un nastro d’argento, poi eternati nel cielo.',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Aspin-1825-Pisces.jpg/960px-Aspin-1825-Pisces.jpg',
    imageCredit: 'Jehoshaphat Aspin / Sidney Hall · Urania’s Mirror (1825), Wikimedia Commons',
  },
];
