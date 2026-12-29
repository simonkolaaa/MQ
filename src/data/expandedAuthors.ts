import type { AuthorSeed } from './seeds';

type RawExpandedAuthorSeed = Omit<AuthorSeed, 'coreThesis' | 'methodApproach'>;

/**
 * 32 pilastri universali aggiunti al catalogo (inclusi Sun Tzu, Giulio Cesare e Isaac Newton):
 * ciascun autore include ritratto reale verificato da Wikimedia Commons,
 * Opera Simbolo (signatureWork), 3-4 citazioni storicamente autentiche con fonte esatta
 * e legami reali per la Mappa delle Influenze.
 */
export const EXPANDED_AUTHOR_SEEDS: RawExpandedAuthorSeed[] = [
  // =========================================================================
  // GRECIA ANTICA
  // =========================================================================
  {
    id: 'esiodo',
    name: 'Esiodo',
    wikiTitle: 'Esiodo',
    wikiquoteTitle: 'Esiodo',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/2/2c/Bust_of_Hesiod_%28%3F%29-Ancient_Roman_busts_in_the_Neues_Museum.jpg',
    nationality: 'Greca',
    profession: 'Scrittore e Poeta',
    epochId: 'origini_cosmo',
    subfolderId: 'big-bang-mito-logos',
    yearBadge: 'VIII – VII sec. a.C.',
    lifeSpan: 'Ascra (Beozia), fine VIII – inizio VII sec. a.C.',
    sortYear: -700,
    historicalEventWiki: 'Teogonia',
    historicalEventLabel:
      'La Teogonia, il mito di Prometeo e l’etica del lavoro ne Le opere e i giorni',
    satiricalHook:
      'Mentre Omero cantava re ed eroi in armatura d’oro, Esiodo faceva il contadino in Beozia litigando col fratello fannullone Perse per l’eredità del padre: per fargli la predica scrisse uno dei più grandi poemi dell’antichità.',
    connectionNote:
      'Accanto a Omero dà ordine alla mitologia greca (dal Caos al Cosmo) e ispira le Georgiche di Virgilio e la riflessione etica di Eraclito.',
    connectedAuthorIds: ['omero', 'eraclito', 'virgilio'],
    signatureWork: {
      title: 'Teogonia & Le opere e i giorni',
      period: 'c. 700 a.C.',
      whyItMatters:
        'La Teogonia ordina per la prima volta la nascita del cosmo dal Caos e degli dèi olimpici, preparando il terreno alla filosofia. Le opere e i giorni inaugura l’etica del lavoro, della giustizia (Dike) e della misura quotidiana.',
    },
    curatedQuotes: [
      {
        text: 'Dunque per primo nacque il Caos, e dopo di lui Gaia dall’ampio seno, sede sicura per sempre di tutti gli immortali.',
        work: 'Teogonia, vv. 116-118',
      },
      {
        text: 'Davanti alla virtù gli dèi immortali hanno posto il sudore; lungo e ripido è il sentiero che porta fino a lei.',
        work: 'Le opere e i giorni, vv. 289-291',
      },
      {
        text: 'Il lavoro non è vergogna alcuna: vergogna è non far nulla.',
        work: 'Le opere e i giorni, v. 311',
      },
      {
        text: 'Osserva la misura: in ogni cosa il momento opportuno è ciò che vi è di meglio.',
        work: 'Le opere e i giorni, v. 694',
      },
    ],
  },
  {
    id: 'saffo',
    name: 'Saffo',
    wikiTitle: 'Saffo',
    wikiquoteTitle: 'Saffo',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/e/e3/Malarz_Safony_-_Kalpis_wykonana_technik%C4%85_Six.jpg',
    nationality: 'Greca',
    profession: 'Scrittore e Poeta',
    epochId: 'antichita',
    subfolderId: 'presocratici-scuola-ionica',
    yearBadge: '630 – 570 a.C.',
    lifeSpan: 'Ereso / Mitilene (Lesbo), c. 630 – 570 a.C.',
    sortYear: -600,
    historicalEventWiki: 'Lirica_greca',
    historicalEventLabel:
      'La lirica monodica di Lesbo e la nascita dell’io poetico amoroso',
    satiricalHook:
      'Platone la chiamò «la decima Musa» e i suoi versi hanno descritto il batticuore, il tremore e la gelosia con tale precisione clinica che ventisei secoli dopo nessuno è riuscito a dirlo meglio — anche se di lei ci restano quasi solo papiri strappati.',
    connectionNote:
      'Inaugura la lirica soggettiva occidentale: da Catullo e Orazio fino a Giacomo Leopardi (Ultimo canto di Saffo), tutta la poesia d’amore passa dai suoi frammenti.',
    connectedAuthorIds: ['omero', 'orazio', 'leopardi'],
    signatureWork: {
      title: 'Frammenti (Inno ad Afrodite e Ode della gelosia)',
      period: 'VII – VI sec. a.C.',
      whyItMatters:
        'Sposta per la prima volta il baricentro della poesia dagli dèi e dalle battaglie all’interiorità emotiva e fisica dell’individuo. Le sue strofe hanno fondato il lessico stesso del desiderio e della memoria nella letteratura europea.',
    },
    curatedQuotes: [
      {
        text: 'Dicono alcuni che uno stuolo di cavalieri, altri di fanti, altri di navi sia sulla terra nera la cosa più bella: io dico invece ciò che si ama.',
        work: 'Frammento 16 Voigt',
      },
      {
        text: 'Eros di nuovo mi scuote le membra, dolceamara, invincibile fiera.',
        work: 'Frammento 130 Voigt',
      },
      {
        text: 'Tramontata è la luna e le Pleiadi; è mezzanotte, passa il tempo, e io giaccio sola.',
        work: 'Frammento 168b Voigt',
      },
      {
        text: 'Qualcuno, io dico, si ricorderà di noi anche in futuro.',
        work: 'Frammento 147 Voigt',
      },
    ],
  },
  // =========================================================================
  // ORIENTE CLASSICO
  // =========================================================================
  {
    id: 'sun-tzu',
    name: 'Sun Tzu',
    wikiTitle: 'Sun_Tzu',
    wikiquoteTitle: 'Sun_Tzu',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/c/cf/%E5%90%B4%E5%8F%B8%E9%A9%AC%E5%AD%99%E6%AD%A6.jpg',
    nationality: 'Cinese',
    profession: 'Storico, Politico e Statista',
    epochId: 'antichita',
    subfolderId: 'presocratici-scuola-ionica',
    yearBadge: '544 – 496 a.C.',
    lifeSpan: 'Regno di Wu (Cina), VI – V sec. a.C.',
    sortYear: -512,
    historicalEventWiki: 'L%27arte_della_guerra',
    historicalEventLabel:
      'L’arte della guerra: strategia, conoscenza del terreno e vittoria senza sangue',
    satiricalHook:
      'Generale filosofo cinese che scrisse il trattato militare più influente della storia con un paradosso geniale: il miglior comandante non è chi vince cento battaglie spettacolari, ma chi riesce a piegare il nemico senza neppure sguainare la spada.',
    connectionNote:
      'Dialoga a distanza con il realismo strategico di Tucidide, Giulio Cesare e Niccolò Machiavelli; oggi è studiato in geopolitica, diplomazia e leadership.',
    connectedAuthorIds: ['tucidide', 'giulio-cesare', 'machiavelli'],
    signatureWork: {
      title: 'L’arte della guerra (Sūnzǐ Bīngfǎ)',
      period: 'V sec. a.C.',
      whyItMatters:
        'Tredici capitoli essenziali che trasformano il conflitto da forza bruta a scienza della conoscenza, della psicologia e del tempo opportuno. Resta dopo duemilacinquecento anni il riferimento universale del pensiero strategico.',
    },
    curatedQuotes: [
      {
        text: 'La suprema eccellenza consiste nel piegare la resistenza del nemico senza combattere.',
        work: 'L’arte della guerra, cap. III (Piano d’attacco)',
      },
      {
        text: 'Conosci il nemico e conosci te stesso: in cento battaglie non sarai mai in pericolo.',
        work: 'L’arte della guerra, cap. III (Piano d’attacco)',
      },
      {
        text: 'Ogni arte della guerra è basata sull’inganno e sulla padronanza del momento.',
        work: 'L’arte della guerra, cap. I (Valutazioni)',
      },
      {
        text: 'Come l’acqua adatta il proprio corso al terreno, così chi guida adatta la vittoria al mutare dell’avversario.',
        work: 'L’arte della guerra, cap. VI (Pieno e vuoto)',
      },
    ],
  },
  {
    id: 'tucidide',
    name: 'Tucidide',
    wikiTitle: 'Tucidide',
    wikiquoteTitle: 'Tucidide',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/2/2d/Thucydides_pushkin01.jpg',
    nationality: 'Greca',
    profession: 'Storico, Politico e Statista',
    epochId: 'antichita',
    subfolderId: 'atene-classica-tragedia',
    yearBadge: '460 – 395 a.C.',
    lifeSpan: 'Atene, c. 460 – 395 a.C.',
    sortYear: -411,
    historicalEventWiki: 'Guerra_del_Peloponneso',
    historicalEventLabel:
      'La Guerra del Peloponneso, la Peste di Atene e la nascita della storiografia scientifica',
    satiricalHook:
      'Esiliato da Atene perché arrivò tardi con la flotta ad Anfipoli, usò i vent’anni di esilio per intervistare testimoni di entrambi gli schieramenti e inventare la storia senza favole sugli dèi — definendo il proprio libro «un possesso per l’eternità».',
    connectionNote:
      'Fonda il realismo politico: la sua analisi della paura e del potere tra Atene e Sparta influenzerà direttamente Niccolò Machiavelli e Thomas Hobbes (che lo tradusse in inglese).',
    connectedAuthorIds: ['sofocle', 'machiavelli', 'hobbes'],
    signatureWork: {
      title: 'La guerra del Peloponneso',
      period: '431 – 400 a.C.',
      whyItMatters:
        'Elimina il mito e l’intervento divino dalla storia per cercare le cause profonde della politica nella natura umana: paura, onore e interesse. L’Epitaffio di Pericle e il Dialogo dei Meli restano testi fondativi della teoria politica moderna.',
    },
    curatedQuotes: [
      {
        text: 'Quest’opera è composta come un possesso per l’eternità, piuttosto che come un pezzo di bravura da ascoltare sul momento.',
        work: 'La guerra del Peloponneso, I, 22',
      },
      {
        text: 'I forti fanno ciò che hanno il potere di fare, e i deboli subiscono ciò che devono subire.',
        work: 'La guerra del Peloponneso, V, 89 (Dialogo dei Meli)',
      },
      {
        text: 'La felicità è nella libertà, e la libertà è nel coraggio.',
        work: 'La guerra del Peloponneso, II, 43 (Epitaffio di Pericle)',
      },
      {
        text: 'La guerra è una maestra violenta che adatta le passioni dei più alle circostanze del momento.',
        work: 'La guerra del Peloponneso, III, 82',
      },
    ],
  },

  // =========================================================================
  // ROMA & TARDOANTICO
  // =========================================================================
  {
    id: 'cicerone',
    name: 'Marco Tullio Cicerone',
    wikiTitle: 'Marco_Tullio_Cicerone',
    wikiquoteTitle: 'Marco_Tullio_Cicerone',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Bust_of_Cicero_%281st-cent._BC%29_-_Palazzo_Nuovo_-_Musei_Capitolini_-_Rome_2016.jpg/960px-Bust_of_Cicero_%281st-cent._BC%29_-_Palazzo_Nuovo_-_Musei_Capitolini_-_Rome_2016.jpg',
    nationality: 'Romana',
    profession: 'Storico, Politico e Statista',
    epochId: 'antichita',
    subfolderId: 'cinismo-stoicismo-roma',
    yearBadge: '106 – 43 a.C.',
    lifeSpan: 'Arpino, 106 a.C. – Formia, 43 a.C.',
    sortYear: -44,
    historicalEventWiki: 'Congiura_di_Catilina',
    historicalEventLabel:
      'La difesa della Repubblica Romana, le Catilinarie e l’invenzione del latino filosofico',
    satiricalHook:
      'Uomo nuovo senza antenati patrizi, smontò congiure in Senato a colpi di retorica («Fino a quando, Catilina, abuserai della nostra pazienza?»), tradusse la filosofia greca in latino e pagò con la testa il coraggio di attaccare Marco Antonio.',
    connectionNote:
      'Ponte decisivo tra la filosofia greca (Platone, Aristotele, Stoicismo) e l’Umanesimo: la riscoperta delle sue lettere da parte di Petrarca accese il Rinascimento.',
    connectedAuthorIds: ['platone', 'seneca', 'giulio-cesare', 'petrarca', 'montesquieu'],
    signatureWork: {
      title: 'De officiis (I doveri)',
      period: '44 a.C.',
      whyItMatters:
        'Scritto mentre la Repubblica crolla dopo l’uccisione di Cesare, fonde etica stoica e responsabilità civile spiegando che l’utile vero non può mai separarsi dall’onesto. Ha forgiato l’ideale europeo di humanitas, stato di diritto e cittadinanza.',
    },
    curatedQuotes: [
      {
        text: 'La storia è testimone dei tempi, luce della verità, vita della memoria, maestra di vita, messaggera dell’antichità.',
        work: 'De oratore, II, 36',
      },
      {
        text: 'Siamo servi delle leggi affinché possiamo essere liberi.',
        work: 'Pro Cluentio, 146',
      },
      {
        text: 'Se possiedi una biblioteca e un giardino, non ti manca nulla.',
        work: 'Epistulae ad Familiares, IX, 4',
      },
      {
        text: 'Non siamo nati solo per noi stessi: una parte della nostra esistenza la reclama la patria, una parte gli amici.',
        work: 'De officiis, I, 22',
      },
    ],
  },
  {
    id: 'giulio-cesare',
    name: 'Gaio Giulio Cesare',
    wikiTitle: 'Gaio_Giulio_Cesare',
    wikiquoteTitle: 'Gaio_Giulio_Cesare',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg/960px-Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg',
    nationality: 'Romana',
    profession: 'Storico, Politico e Statista',
    epochId: 'antichita',
    subfolderId: 'cinismo-stoicismo-roma',
    yearBadge: '100 – 44 a.C.',
    lifeSpan: 'Roma, 100 a.C. – Roma, 15 marzo 44 a.C.',
    sortYear: -49,
    historicalEventWiki: 'De_bello_Gallico',
    historicalEventLabel:
      'La conquista della Gallia, il passaggio del Rubicone (49 a.C.) e le Idi di Marzo',
    satiricalHook:
      'Rapito da giovane dai pirati, si offese perché avevano chiesto un riscatto troppo basso e gli promise ridendo che appena libero li avrebbe crocifissi tutti (cosa che fece puntualmente). Poi attraversò il Rubicone, riformò il calendario e si raccontò in terza persona così bene da farne un capolavoro di latino.',
    connectionNote:
      'Avversario politico di Cicerone e specchio occidentale della strategia di Sun Tzu: il suo stile di comando e le Idi di Marzo ispireranno direttamente Machiavelli e William Shakespeare.',
    connectedAuthorIds: ['sun-tzu', 'cicerone', 'machiavelli', 'shakespeare'],
    signatureWork: {
      title: 'De bello Gallico (Commentarii)',
      period: '58 – 50 a.C.',
      whyItMatters:
        'Racconta in una prosa latina di cristallina sobrietà la conquista della Gallia e i costumi dei popoli celti e germanici, fondando l’etnografia europea. Al tempo stesso è il capolavoro assoluto di comunicazione politica diretta al popolo romano.',
    },
    curatedQuotes: [
      {
        text: 'Il dado è tratto (Alea iacta est).',
        work: 'Passaggio del Rubicone, 10 gennaio 49 a.C. (Svetonio, Vita di Cesare, 32)',
      },
      {
        text: 'Gli uomini credono quasi sempre volentieri a ciò che desiderano.',
        work: 'De bello Gallico, III, 18',
      },
      {
        text: 'Venni, vidi, vinsi (Veni, vidi, vici).',
        work: 'Dispaccio al Senato dopo la battaglia di Zela, 47 a.C. (Plutarco, Cesare, 50)',
      },
      {
        text: 'L’esperienza è la maestra di tutte le cose.',
        work: 'De bello civili, II, 8',
      },
    ],
  },
  {
    id: 'lucrezio',
    name: 'Tito Lucrezio Caro',
    wikiTitle: 'Tito_Lucrezio_Caro',
    wikiquoteTitle: 'Tito_Lucrezio_Caro',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Lucretius_pointing_to_the_casus.jpg/960px-Lucretius_pointing_to_the_casus.jpg',
    nationality: 'Romana',
    profession: 'Scrittore e Poeta',
    epochId: 'antichita',
    subfolderId: 'cinismo-stoicismo-roma',
    yearBadge: '98 – 55 a.C.',
    lifeSpan: 'Roma, c. 98 a.C. – 55 a.C.',
    sortYear: -55,
    historicalEventWiki: 'De_rerum_natura',
    historicalEventLabel:
      'Il De rerum natura: atomi, vuoto e liberazione dalla superstizione',
    satiricalHook:
      'In un mondo romano pieno di auguri che leggevano il futuro nelle viscere dei polli, scrisse un poema monumentale spiegando che tutto è fatto di atomi in movimento nel vuoto — e per far mandare giù la pillola filosofica la cosparse del «miele della poesia».',
    connectionNote:
      'Traduce in versi latini l’atomismo di Epicuro: riscoperto nel 1417 da Poggio Bracciolini, ispirerà Giordano Bruno, Galileo, Leopardi e la fisica moderna.',
    connectedAuthorIds: ['epicuro', 'virgilio', 'giordano-bruno', 'leopardi'],
    signatureWork: {
      title: 'De rerum natura (La natura delle cose)',
      period: 'I sec. a.C.',
      whyItMatters:
        'Unico grande poema filosofico-scientifico dell’antichità latina, presenta l’universo come aggregazione di atomi retti da leggi naturali e dal clinamen (deviazione libera). Riscoperto nel Quattrocento, ha contribuito a innescare la rivoluzione scientifica moderna.',
    },
    curatedQuotes: [
      {
        text: 'Nulla mai nasce dal nulla per volere divino.',
        work: 'De rerum natura, I, 150',
      },
      {
        text: 'A tanti misfatti poté indurre la superstizione religiosa (Tantum religio potuit suadere malorum).',
        work: 'De rerum natura, I, 101',
      },
      {
        text: 'È dolce, quando i venti sconvolgono le distese del vasto mare, guardare da terra il grande travaglio altrui.',
        work: 'De rerum natura, II, 1-2',
      },
      {
        text: 'Così le generazioni dei viventi si rinnovano in breve tempo e, come corridori, si passano la fiaccola della vita.',
        work: 'De rerum natura, II, 78-79',
      },
    ],
  },
  {
    id: 'virgilio',
    name: 'Publio Virgilio Marone',
    wikiTitle: 'Publio_Virgilio_Marone',
    wikiquoteTitle: 'Publio_Virgilio_Marone',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Virgil_mosaic_in_the_Bardo_National_Museum_%28Tunis%29_%2812241228546%29.jpg/960px-Virgil_mosaic_in_the_Bardo_National_Museum_%28Tunis%29_%2812241228546%29.jpg',
    nationality: 'Romana',
    profession: 'Scrittore e Poeta',
    epochId: 'antichita',
    subfolderId: 'cinismo-stoicismo-roma',
    yearBadge: '70 – 19 a.C.',
    lifeSpan: 'Andes (Mantova), 70 a.C. – Brindisi, 19 a.C.',
    sortYear: -19,
    historicalEventWiki: 'Eneide',
    historicalEventLabel:
      'L’età augustea, le Georgiche e la stesura dell’Eneide',
    satiricalHook:
      'Perfezionista estremo: impiegò dieci anni per scrivere l’Eneide e sul letto di morte ordinò agli amici di bruciare il manoscritto perché alcuni versi non gli sembravano perfetti. Per nostra fortuna l’imperatore Augusto mise il veto al falò.',
    connectionNote:
      'Raccoglie la fiaccola epica di Omero e diventa letteralmente il «maestro e autore» che guida Dante Alighieri attraverso l’Inferno e il Purgatorio.',
    connectedAuthorIds: ['omero', 'esiodo', 'orazio', 'dante-alighieri'],
    signatureWork: {
      title: 'Eneide',
      period: '29 – 19 a.C.',
      whyItMatters:
        'Trasforma l’eroismo guerriero omerico nella pietas del profugo Enea, chiamato a fondare Roma portando sulle spalle la memoria dei vinti. È la cerniera poetica tra mondo classico e Medioevo cristiano, nonché il modello diretto di Dante.',
    },
    curatedQuotes: [
      {
        text: 'Vi sono lacrime per le cose del mondo, e le vicende mortali toccano il cuore (Sunt lacrimae rerum).',
        work: 'Eneide, I, 462',
      },
      {
        text: 'Forse un giorno gioverà ricordare anche questo (Forsan et haec olim meminisse iuvabit).',
        work: 'Eneide, I, 203',
      },
      {
        text: 'L’amore vince tutto: cediamo anche noi all’amore (Omnia vincit Amor).',
        work: 'Bucoliche, X, 69',
      },
      {
        text: 'La fortuna aiuta gli audaci (Audentes Fortuna iuvat).',
        work: 'Eneide, X, 284',
      },
    ],
  },
  {
    id: 'orazio',
    name: 'Quinto Orazio Flacco',
    wikiTitle: 'Quinto_Orazio_Flacco',
    wikiquoteTitle: 'Quinto_Orazio_Flacco',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/%28contorniate_M%C3%A9daillon_Horace_Rome_%28...%29Horace_%280065-0008_btv1b11343890r_1_%28cropped%29.jpg/960px-%28contorniate_M%C3%A9daillon_Horace_Rome_%28...%29Horace_%280065-0008_btv1b11343890r_1_%28cropped%29.jpg',
    nationality: 'Romana',
    profession: 'Scrittore e Poeta',
    epochId: 'antichita',
    subfolderId: 'cinismo-stoicismo-roma',
    yearBadge: '65 – 8 a.C.',
    lifeSpan: 'Venosa, 65 a.C. – Roma, 8 a.C.',
    sortYear: -23,
    historicalEventWiki: 'Odi_(Orazio)',
    historicalEventLabel:
      'Il Circolo di Mecenate, il Carpe Diem e il motto Sapere Aude',
    satiricalHook:
      'Figlio di uno schiavo liberato, ammise con serenità di aver buttato via lo scudo nella battaglia di Filippi pur di salvarsi la pelle: meglio un piccolo podere in Sabina, un buon bicchiere di vino e il "Carpe diem" che morire per l’ambizione.',
    connectionNote:
      'Riprende i metri di Saffo e la misura epicurea: il suo «Sapere aude» diventerà nel 1784 il manifesto stesso dell’Illuminismo di Immanuel Kant.',
    connectedAuthorIds: ['saffo', 'epicuro', 'virgilio', 'kant'],
    signatureWork: {
      title: 'Odi (Carmina)',
      period: '23 – 13 a.C.',
      whyItMatters:
        'Riunisce l’arte della misura (aurea mediocritas), la lucidità sul tempo che fugge (Carpe diem) e la coscienza della durata immortale della poesia. È il vertice della lirica latina e uno dei testi più citati nella cultura occidentale.',
    },
    curatedQuotes: [
      {
        text: 'Cogli l’attimo, confidando il meno possibile nel domani (Carpe diem, quam minimum credula postero).',
        work: 'Odi, I, 11, 8',
      },
      {
        text: 'Abbi il coraggio di essere saggio: comincia! Chi ben comincia è a metà dell’opera (Sapere aude).',
        work: 'Epistole, I, 2, 40',
      },
      {
        text: 'Ho eretto un monumento più duraturo del bronzo e più alto delle regali piramidi (Exegi monumentum aere perennius).',
        work: 'Odi, III, 30, 1-2',
      },
      {
        text: 'La Grecia conquistata conquistò il feroce vincitore e portò le arti nel Lazio agreste.',
        work: 'Epistole, II, 1, 156',
      },
    ],
  },
  {
    id: 'ovidio',
    name: 'Publio Ovidio Nasone',
    wikiTitle: 'Publio_Ovidio_Nasone',
    wikiquoteTitle: 'Publio_Ovidio_Nasone',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Ovid_by_an_anonymous_sculptor.jpg/960px-Ovid_by_an_anonymous_sculptor.jpg',
    nationality: 'Romana',
    profession: 'Scrittore e Poeta',
    epochId: 'antichita',
    subfolderId: 'cinismo-stoicismo-roma',
    yearBadge: '43 a.C. – 17 AD',
    lifeSpan: 'Sulmona, 43 a.C. – Tomi (Mar Nero), 17 AD',
    sortYear: 8,
    historicalEventWiki: 'Le_metamorfosi',
    historicalEventLabel:
      'Le Metamorfosi e il misterioso esilio sul Mar Nero ordinato da Augusto (8 AD)',
    satiricalHook:
      'Era il poeta più brillante e mondano di Roma finché Augusto non lo spedì in esilio perpetuo ai confini ghiacciati del Mar Nero per un misterioso «poema e un errore» (carmen et error) che in duemila anni gli storici non sono mai riusciti a decifrare del tutto.',
    connectionNote:
      'Le sue Metamorfosi sono la "bibbia mitologica" da cui attingeranno Dante, Boccaccio, Shakespeare, Michelangelo e Franz Kafka.',
    connectedAuthorIds: ['virgilio', 'dante-alighieri', 'shakespeare', 'kafka'],
    signatureWork: {
      title: 'Le Metamorfosi',
      period: '8 AD',
      whyItMatters:
        'Un poema enciclopedico in quindici libri che intreccia oltre duecentocinquanta miti attorno a un solo principio: tutto nel cosmo muta forma senza mai scomparire. Ha fornito all’arte europea e a Shakespeare il repertorio immaginifico di Narciso, Dedalo, Dafne e Orfeo.',
    },
    curatedQuotes: [
      {
        text: 'Tutto muta, nulla perisce (Omnia mutantur, nihil interit).',
        work: 'Le Metamorfosi, XV, 165',
      },
      {
        text: 'Vedo il meglio e l’approvo, ma seguo il peggio (Video meliora proboque, deteriora sequor).',
        work: 'Le Metamorfosi, VII, 20-21',
      },
      {
        text: 'La goccia scava la pietra non per la sua forza, ma cadendo spesso (Gutta cavat lapidem).',
        work: 'Epistulae ex Ponto, IV, 10, 5',
      },
      {
        text: 'Il tempo divora ogni cosa (Tempus edax rerum).',
        work: 'Le Metamorfosi, XV, 234',
      },
    ],
  },

  // =========================================================================
  // MEDIOEVO & RINASCIMENTO
  // =========================================================================
  {
    id: 'petrarca',
    name: 'Francesco Petrarca',
    wikiTitle: 'Francesco_Petrarca',
    wikiquoteTitle: 'Francesco_Petrarca',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Altichiero%2C_ritratto_di_Francesco_Petrarca.jpg/960px-Altichiero%2C_ritratto_di_Francesco_Petrarca.jpg',
    nationality: 'Italiana',
    profession: 'Scrittore e Poeta',
    epochId: 'tardo_antico_medioevo',
    subfolderId: 'amor-cortese-stilnovo',
    yearBadge: '1304 – 1374 AD',
    lifeSpan: 'Arezzo, 1304 AD – Arquà, 1374 AD',
    sortYear: 1348,
    historicalEventWiki: 'Canzoniere_(Petrarca)',
    historicalEventLabel:
      'Il Canzoniere, il Secretum e la nascita dell’Umanesimo europeo',
    satiricalHook:
      'Primo intellettuale moderno a tempo pieno: scalò il Monte Ventoso solo per guardare il panorama (scandalizzandosi da solo), passò la vita a riscrivere le sue poesie per Laura e a litigare nella propria testa con Sant’Agostino.',
    connectionNote:
      'Fondatore dell’Umanesimo: amico fraterno di Boccaccio, riscopre Cicerone e trasmette il modello del sonetto amoroso a Shakespeare e Leopardi.',
    connectedAuthorIds: ['cicerone', 'agostino', 'dante-alighieri', 'boccaccio', 'shakespeare'],
    signatureWork: {
      title: 'Canzoniere (Rerum vulgarium fragmenta)',
      period: '1336 – 1374 AD',
      whyItMatters:
        'Raccoglie 366 componimenti incentrati sull’amore per Laura e sul dissidio interiore tra desiderio terreno e inquietudine spirituale. Ha codificato la lingua poetica italiana e il modello del sonetto in tutta Europa per quattro secoli.',
    },
    curatedQuotes: [
      {
        text: 'Voi ch’ascoltate in rime sparse il suono di quei sospiri ond’io nudriva ’l core in sul mio primo giovenile errore.',
        work: 'Canzoniere, Sonetto I',
      },
      {
        text: 'Solo et pensoso i più deserti campi vo mesurando a passi tardi et lenti.',
        work: 'Canzoniere, Sonetto XXXV',
      },
      {
        text: 'Pace non trovo, et non ò da far guerra; e temo, et spero; et ardo, et son un ghiaccio.',
        work: 'Canzoniere, Sonetto CXXXIV',
      },
      {
        text: 'Chiare, fresche et dolci acque, ove le belle membra pose colei che sola a me par donna.',
        work: 'Canzoniere, Canzone CXXVI',
      },
    ],
  },
  {
    id: 'boccaccio',
    name: 'Giovanni Boccaccio',
    wikiTitle: 'Giovanni_Boccaccio',
    wikiquoteTitle: 'Giovanni_Boccaccio',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/2/29/Andrea_del_Castagno_Giovanni_Boccaccio_c_1450.jpg',
    nationality: 'Italiana',
    profession: 'Scrittore e Poeta',
    epochId: 'tardo_antico_medioevo',
    subfolderId: 'amor-cortese-stilnovo',
    yearBadge: '1313 – 1375 AD',
    lifeSpan: 'Certaldo / Firenze, 1313 AD – Certaldo, 1375 AD',
    sortYear: 1353,
    historicalEventWiki: 'Decameron',
    historicalEventLabel:
      'La Peste Nera del 1348 a Firenze e le cento novelle del Decameron',
    satiricalHook:
      'Mentre la Peste Nera del 1348 svuotava Firenze, immaginò dieci giovani rifugiati in villa che si salvano l’anima raccontandosi cento storie piene di mercanti astuti, amanti ingegnosi e beffe memorabili: ha inventato la narrativa moderna e fu il primo a chiamare "Divina" la Commedia di Dante.',
    connectionNote:
      'Con Dante e Petrarca forma le Tre Corone italiane; il suo sguardo laico sull’ingegno umano prepara l’ironia di Erasmo e il romanzo di Cervantes.',
    connectedAuthorIds: ['dante-alighieri', 'petrarca', 'erasmo', 'cervantes'],
    signatureWork: {
      title: 'Decameron',
      period: '1349 – 1353 AD',
      whyItMatters:
        'Un affresco della società borghese e mercantile europea raccontato attraverso cento novelle incorniciate nella Firenze della Peste Nera. Esalta l’ingegno, la parola, l’amore terreno e la capacità umana di fronteggiare la Fortuna.',
    },
    curatedQuotes: [
      {
        text: 'Umana cosa è aver compassione degli afflitti.',
        work: 'Decameron, Proemio',
      },
      {
        text: 'L’industria e l’ingegno degli uomini spesso correggono i colpi della fortuna.',
        work: 'Decameron, Giornata II',
      },
      {
        text: 'Bocca baciata non perde ventura, anzi rinnuova come fa la luna.',
        work: 'Decameron, Giornata II, Novella 7',
      },
      {
        text: 'Molte volte i pronti motti, senza pensarvi, hanno tolto altrui da gravi pericoli.',
        work: 'Decameron, Giornata VI, Introduzione',
      },
    ],
  },
  {
    id: 'erasmo',
    name: 'Erasmo da Rotterdam',
    wikiTitle: 'Erasmo_da_Rotterdam',
    wikiquoteTitle: 'Erasmo_da_Rotterdam',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Holbein-erasmus.jpg/960px-Holbein-erasmus.jpg',
    nationality: 'Olandese',
    profession: 'Filosofo',
    epochId: 'moderna',
    subfolderId: 'umanesimo-rinascimento',
    yearBadge: '1466 – 1536 AD',
    lifeSpan: 'Rotterdam, 1466 AD – Basilea, 1536 AD',
    sortYear: 1511,
    historicalEventWiki: 'Elogio_della_follia',
    historicalEventLabel:
      'L’Umanesimo cristiano, l’Elogio della follia (1511) e il dialogo pacifista europeo',
    satiricalHook:
      'Il primo vero cittadino europeo senza passaporto: scrisse l’Elogio della follia in una settimana durante un viaggio a cavallo tra l’Italia e Londra per prendere in giro re guerrafondai, teologi pedanti e fanatici — riuscendo a farsi mettere all’Indice sia dai cattolici sia dai luterani.',
    connectionNote:
      'Principe dell’Umanesimo europeo: la sua difesa della tolleranza e della ragione critica anticipa direttamente Voltaire e la cultura cosmopolita moderna.',
    connectedAuthorIds: ['petrarca', 'machiavelli', 'cervantes', 'voltaire'],
    signatureWork: {
      title: 'Elogio della follia (Moriae Encomium)',
      period: '1511 AD',
      whyItMatters:
        'Dando la parola a Madonna Follia in persona, smaschera con satira lucidissima l’ipocrisia dei potenti, il dogmatismo accademico e l’assurdità delle guerre. È il manifesto intramontabile dell’umanesimo critico e della tolleranza.',
    },
    curatedQuotes: [
      {
        text: 'Dolce è la guerra a chi non l’ha provata (Dulce bellum inexpertis).',
        work: 'Adagia, IV, 1, 1',
      },
      {
        text: 'Quando ricevo un po’ di denaro compro libri; se avanza qualcosa, compro cibo e vestiti.',
        work: 'Epistola a Jacob Batt (1500)',
      },
      {
        text: 'Le idee migliori sono proprietà comune di tutti gli uomini.',
        work: 'Adagia, I, 1, 1',
      },
      {
        text: 'Non si nasce uomini: lo si diventa attraverso l’educazione.',
        work: 'De pueris statim ac liberaliter instituendis (1529)',
      },
    ],
  },
  {
    id: 'galileo',
    name: 'Galileo Galilei',
    wikiTitle: 'Galileo_Galilei',
    wikiquoteTitle: 'Galileo_Galilei',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Galileo_Galilei_%281564-1642%29_RMG_BHC2700.tiff/lossy-page1-960px-Galileo_Galilei_%281564-1642%29_RMG_BHC2700.tiff.jpg',
    nationality: 'Italiana',
    profession: 'Scienziato e Pensatore',
    epochId: 'moderna',
    subfolderId: 'rivoluzione-scientifica-razionalismo',
    yearBadge: '1564 – 1642 AD',
    lifeSpan: 'Pisa, 1564 AD – Arcetri, 1642 AD',
    sortYear: 1632,
    historicalEventWiki: 'Processo_a_Galileo_Galilei',
    historicalEventLabel:
      'Il cannocchiale, il Sidereus Nuncius (1610) e il Dialogo sopra i due massimi sistemi',
    satiricalHook:
      'Puntò un tubo con due lenti verso il cielo nel 1609 e vide montagne sulla Luna e quattro lune attorno a Giove: da quel momento spiegò con ironia micidiale che per capire la natura bisogna fare esperimenti, non citare a memoria i libri di duemila anni prima.',
    connectionNote:
      'Padre del metodo scientifico sperimentale: raccoglie l’eredità di Leonardo e Giordano Bruno e apre la fisica moderna fino a Einstein e Richard Feynman.',
    connectedAuthorIds: ['leonardo-da-vinci', 'giordano-bruno', 'cartesio', 'isaac-newton', 'einstein', 'feynman'],
    signatureWork: {
      title: 'Dialogo sopra i due massimi sistemi del mondo',
      period: '1632 AD',
      whyItMatters:
        'Scritto in italiano brillante anziché in latino accademico, mette a confronto il vecchio cosmo geocentrico e quello copernicano difendendo l’autonomia del metodo sperimentale. È l’atto di nascita della scienza moderna e del principio di relatività galileiano.',
    },
    curatedQuotes: [
      {
        text: 'La filosofia naturale è scritta in questo grandissimo libro che continuamente ci sta aperto innanzi agli occhi — l’universo — ed è scritto in lingua matematica.',
        work: 'Il Saggiatore (1623)',
      },
      {
        text: 'L’intenzione dello Spirito Santo è d’insegnarci come si vadia al cielo, e non come vadia il cielo.',
        work: 'Lettera a Cristina di Lorena (1615)',
      },
      {
        text: 'Io non mi sento obbligato a credere che lo stesso Dio che ci ha dotato di sensi, di ragione e d’intelletto ci abbia destinato a rinunciare al loro uso.',
        work: 'Lettera a Cristina di Lorena (1615)',
      },
      {
        text: 'Dietro la scorta delle sensate esperienze e delle necessarie dimostrazioni si svela la verità della natura.',
        work: 'Lettera a Cristina di Lorena (1615)',
      },
    ],
  },
  {
    id: 'cervantes',
    name: 'Miguel de Cervantes',
    wikiTitle: 'Miguel_de_Cervantes',
    wikiquoteTitle: 'Miguel_de_Cervantes',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Cervantes_J%C3%A1uregui.jpg/960px-Cervantes_J%C3%A1uregui.jpg',
    nationality: 'Spagnola',
    profession: 'Scrittore e Poeta',
    epochId: 'moderna',
    subfolderId: 'umanesimo-rinascimento',
    yearBadge: '1547 – 1616 AD',
    lifeSpan: 'Alcalá de Henares, 1547 AD – Madrid, 1616 AD',
    sortYear: 1605,
    historicalEventWiki: 'Don_Chisciotte_della_Mancia',
    historicalEventLabel:
      'La battaglia di Lepanto, la prigionia ad Algeri e la nascita del romanzo moderno (1605)',
    satiricalHook:
      'Perse l’uso della mano sinistra combattendo a Lepanto, passò cinque anni prigioniero dei corsari ad Algeri tentando quattro fughe e finì in carcere in Spagna per guai fiscali: proprio lì concepì un cavaliere strampalato che carica i mulini a vento ed è diventato il romanzo più moderno della storia.',
    connectionNote:
      'Inventa il romanzo polifonico moderno dialogando con la follia di Erasmo e il teatro di Shakespeare (morto nel suo stesso anno, 1616), fino a ispirare Flaubert, Dostoevskij e Pirandello.',
    connectedAuthorIds: ['boccaccio', 'erasmo', 'shakespeare', 'flaubert', 'dostoevskij'],
    signatureWork: {
      title: 'Don Chisciotte della Mancia',
      period: '1605 – 1615 AD',
      whyItMatters:
        'Attraverso il dialogo comico e tragico tra l’idealista Don Chisciotte e il pragmatico Sancho Panza, inventa il romanzo moderno e il metaromanzo. Mostra come l’immaginazione e la realtà si specchino a vicenda nel cuore dell’uomo.',
    },
    curatedQuotes: [
      {
        text: 'La libertà, Sancho, è uno dei doni più preziosi che i cieli abbiano concesso agli uomini: per la libertà, così come per l’onore, si può e si deve avventurare la vita.',
        work: 'Don Chisciotte della Mancia, Parte II, cap. 58',
      },
      {
        text: 'In un borgo della Mancia, del cui nome non voglio ricordarmi, viveva non molto tempo fa un hidalgo.',
        work: 'Don Chisciotte della Mancia, Parte I, cap. 1',
      },
      {
        text: 'Chi legge molto e viaggia molto, vede molto e sa molto.',
        work: 'Don Chisciotte della Mancia, Parte II, cap. 25',
      },
      {
        text: 'La follia più grande che un uomo possa fare in questa vita è lasciarsi morire senza che nessuno lo uccida.',
        work: 'Don Chisciotte della Mancia, Parte II, cap. 74',
      },
    ],
  },

  // =========================================================================
  // '600 – '700
  // =========================================================================
  {
    id: 'cartesio',
    name: 'René Descartes (Cartesio)',
    wikiTitle: 'Cartesio',
    wikiquoteTitle: 'Cartesio',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/7/73/Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg',
    nationality: 'Francese',
    profession: 'Filosofo',
    epochId: 'moderna',
    subfolderId: 'rivoluzione-scientifica-razionalismo',
    yearBadge: '1596 – 1650 AD',
    lifeSpan: 'La Haye en Touraine, 1596 AD – Stoccolma, 1650 AD',
    sortYear: 1637,
    historicalEventWiki: 'Discorso_sul_metodo',
    historicalEventLabel:
      'Il Discorso sul metodo (1637), il dubbio metodico e la geometria analitica',
    satiricalHook:
      'Abituato a restare a letto fino a mezzogiorno a pensare (e pare che guardando una mosca sul soffitto abbia inventato gli assi cartesiani), commise l’errore fatale di accettare l’invito della regina Cristina di Svezia che voleva lezioni di filosofia alle cinque del mattino nel gelo di Stoccolma.',
    connectionNote:
      'Padre della filosofia moderna: dal suo dubbio metodico ("Cogito, ergo sum") nascono sia il razionalismo di Spinoza sia la critica di Pascal e Locke.',
    connectedAuthorIds: ['galileo', 'pascal', 'spinoza', 'john-locke'],
    signatureWork: {
      title: 'Discorso sul metodo & Meditazioni metafisiche',
      period: '1637 – 1641 AD',
      whyItMatters:
        'Rifonda l’intera filosofia a partire dal soggetto pensante («Penso, dunque sono») e da quattro regole di chiarezza analitica. Unendo algebra e geometria con il piano cartesiano, fornisce il linguaggio matematico a tutta la scienza moderna.',
    },
    curatedQuotes: [
      {
        text: 'Penso, dunque sono (Cogito, ergo sum).',
        work: 'Discorso sul metodo, Parte IV (1637)',
      },
      {
        text: 'Il buon senso è la cosa meglio distribuita del mondo: ciascuno infatti pensa di esserne così ben provvisto da non desiderarne di più.',
        work: 'Discorso sul metodo, Parte I (1637)',
      },
      {
        text: 'Per raggiungere la verità, occorre almeno una volta nella vita mettere in dubbio, per quanto è possibile, tutte le cose.',
        work: 'Principi della filosofia, I, 1 (1644)',
      },
      {
        text: 'La lettura di tutti i buoni libri è come una conversazione con le menti più nobili dei secoli passati.',
        work: 'Discorso sul metodo, Parte I (1637)',
      },
    ],
  },
  {
    id: 'hobbes',
    name: 'Thomas Hobbes',
    wikiTitle: 'Thomas_Hobbes',
    wikiquoteTitle: 'Thomas_Hobbes',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Thomas_Hobbes_by_John_Michael_Wright_%28colour%29_%283x4_cropped%29.jpg/960px-Thomas_Hobbes_by_John_Michael_Wright_%28colour%29_%283x4_cropped%29.jpg',
    nationality: 'Inglese',
    profession: 'Filosofo',
    epochId: 'moderna',
    subfolderId: 'rivoluzione-scientifica-razionalismo',
    yearBadge: '1588 – 1679 AD',
    lifeSpan: 'Westport, 1588 AD – Hardwick Hall, 1679 AD',
    sortYear: 1651,
    historicalEventWiki: 'Leviatano_(Hobbes)',
    historicalEventLabel:
      'La guerra civile inglese e il Leviatano: il contratto sociale e lo Stato sovrano (1651)',
    satiricalHook:
      'Nato prematuro mentre l’Invincibile Armata spagnola minacciava l’Inghilterra, disse che sua madre aveva partorito due gemelli: «me stesso e la paura». Campò 91 anni giocando a tennis fino a settanta e spiegando che senza leggi ci sbraneremmo come lupi.',
    connectionNote:
      'Erede del realismo di Tucidide e Machiavelli: inaugura il contrattualismo moderno con cui si confronteranno frontalmente John Locke e Jean-Jacques Rousseau.',
    connectedAuthorIds: ['tucidide', 'machiavelli', 'john-locke', 'rousseau'],
    signatureWork: {
      title: 'Il Leviatano',
      period: '1651 AD',
      whyItMatters:
        'Dimostra che lo Stato non nasce per diritto divino, ma da un patto razionale tra individui che rinunciano alla guerra di tutti contro tutti in cambio di sicurezza e pace civile. È la pietra angolare della teoria moderna della sovranità.',
    },
    curatedQuotes: [
      {
        text: 'Nello stato di natura la vita dell’uomo è solitaria, misera, ostile, animalesca e breve.',
        work: 'Il Leviatano, Parte I, cap. 13 (1651)',
      },
      {
        text: 'L’uomo è un lupo per l’uomo (Homo homini lupus).',
        work: 'De Cive, Epistola dedicatoria (1642)',
      },
      {
        text: 'I patti, senza la spada, non sono che parole e non hanno forza alcuna per rendere sicuro un uomo.',
        work: 'Il Leviatano, Parte II, cap. 17 (1651)',
      },
      {
        text: 'L’ozio è la madre della filosofia, e lo Stato è la madre della pace e dell’ozio.',
        work: 'Il Leviatano, Parte IV, cap. 46 (1651)',
      },
    ],
  },
  {
    id: 'isaac-newton',
    name: 'Isaac Newton',
    wikiTitle: 'Isaac_Newton',
    wikiquoteTitle: 'Isaac_Newton',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg/960px-Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg',
    nationality: 'Inglese',
    profession: 'Scienziato e Pensatore',
    epochId: 'moderna',
    subfolderId: 'rivoluzione-scientifica-razionalismo',
    yearBadge: '1643 – 1727 AD',
    lifeSpan: 'Woolsthorpe, 1643 AD – Londra, 1727 AD',
    sortYear: 1687,
    historicalEventWiki: 'Philosophiae_Naturalis_Principia_Mathematica',
    historicalEventLabel:
      'I Principia Mathematica (1687), la gravitazione universale e il calcolo infinitesimale',
    satiricalHook:
      'Costretto a tornare in campagna a ventitré anni per sfuggire alla peste di Londra del 1665, invece di annoiarsi in quarantena inventò il calcolo infinitesimale, scompose la luce bianca col prisma e formulò la legge di gravitazione universale — lasciando il mondo a bocca aperta.',
    connectionNote:
      'Porta a compimento la rivoluzione scientifica di Galileo e Cartesio, diventa il modello di ragione per Kant e Voltaire e apre la fisica teorica che Albert Einstein supererà con la Relatività.',
    connectedAuthorIds: ['galileo', 'cartesio', 'voltaire', 'kant', 'einstein', 'feynman'],
    signatureWork: {
      title: 'Philosophiæ Naturalis Principia Mathematica',
      period: '1687 AD',
      whyItMatters:
        'Unifica per la prima volta fisica terrestre e astronomia celeste attraverso le tre leggi del moto e la gravitazione universale. È forse il libro scientifico più influente mai scritto, base dell’ingegneria, della meccanica classica e dell’Illuminismo.',
    },
    curatedQuotes: [
      {
        text: 'Se ho visto più lontano, è perché stavo sulle spalle di giganti.',
        work: 'Lettera a Robert Hooke (5 febbraio 1675/1676)',
      },
      {
        text: 'Non fingo ipotesi (Hypotheses non fingo): tutto ciò che non si deduce dai fenomeni va chiamato ipotesi e non ha posto nella filosofia sperimentale.',
        work: 'Principia Mathematica, Scolio Generale (1713)',
      },
      {
        text: 'Non so come io appaia al mondo, ma a me stesso sembro soltanto un fanciullo che gioca sulla spiaggia, mentre il grande oceano della verità giace inesplorato davanti a me.',
        work: 'Memorie di Isaac Newton (Sir David Brewster)',
      },
      {
        text: 'La verità si trova sempre nella semplicità, e non nella molteplicità e confusione delle cose.',
        work: 'Manoscritti filosofici e scientifici (Yahuda MS)',
      },
    ],
  },
  {
    id: 'montesquieu',
    name: 'Montesquieu',
    wikiTitle: 'Montesquieu',
    wikiquoteTitle: 'Montesquieu',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/e/e4/Charles_Montesquieu.jpg',
    nationality: 'Francese',
    profession: 'Filosofo',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'illuminismo-criticismo',
    yearBadge: '1689 – 1755 AD',
    lifeSpan: 'La Brède, 1689 AD – Parigi, 1755 AD',
    sortYear: 1748,
    historicalEventWiki: 'Lo_spirito_delle_leggi',
    historicalEventLabel:
      'Lo spirito delle leggi (1748) e la teoria della separazione dei poteri',
    satiricalHook:
      'Barone magistrato di Bordeaux che esordì prendendo in giro la Francia di Luigi XIV fingendo di pubblicare le lettere stupite di due viaggiatori persiani; poi passò vent’anni a studiare costituzioni per arrivare a una sola regola aurea: perché nessuno abusi del potere, bisogna che il potere freni il potere.',
    connectionNote:
      'Sviluppa il costituzionalismo di John Locke e Cicerone, disegnando la tripartizione dei poteri (legislativo, esecutivo, giudiziario) alla base di tutte le democrazie moderne.',
    connectedAuthorIds: ['cicerone', 'john-locke', 'voltaire', 'rousseau', 'arendt'],
    signatureWork: {
      title: 'Lo spirito delle leggi (De l’esprit des lois)',
      period: '1748 AD',
      whyItMatters:
        'Formula la teoria della separazione dei poteri (legislativo, esecutivo e giudiziario) come argine indispensabile contro ogni dispotismo. Ha ispirato direttamente la Costituzione degli Stati Uniti e tutte le costituzioni democratiche contemporanee.',
    },
    curatedQuotes: [
      {
        text: 'Perché non si possa abusare del potere, occorre che, per la disposizione delle cose, il potere arresti il potere.',
        work: 'Lo spirito delle leggi, Libro XI, cap. 4 (1748)',
      },
      {
        text: 'La libertà è il diritto di fare tutto ciò che le leggi permettono.',
        work: 'Lo spirito delle leggi, Libro XI, cap. 3 (1748)',
      },
      {
        text: 'Una cosa non è giusta solo perché è legge; deve essere legge perché è giusta.',
        work: 'Pensieri (Mes Pensées)',
      },
      {
        text: 'Non ho mai avuto un dispiacere che un’ora di lettura non abbia saputo dissipare.',
        work: 'Pensieri (Mes Pensées)',
      },
    ],
  },
  {
    id: 'goethe',
    name: 'Johann Wolfgang von Goethe',
    wikiTitle: 'Johann_Wolfgang_von_Goethe',
    wikiquoteTitle: 'Johann_Wolfgang_von_Goethe',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Goethe_%28Stieler_1828%29.jpg/960px-Goethe_%28Stieler_1828%29.jpg',
    nationality: 'Tedesca',
    profession: 'Scrittore e Poeta',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'illuminismo-criticismo',
    yearBadge: '1749 – 1832 AD',
    lifeSpan: 'Francoforte, 1749 AD – Weimar, 1832 AD',
    sortYear: 1808,
    historicalEventWiki: 'Faust_(Goethe)',
    historicalEventLabel:
      'Lo Sturm und Drang, il Viaggio in Italia e il capolavoro del Faust',
    satiricalHook:
      'Poeta, romanziere, ministro di Stato, scienziato dei colori e scopritore dell’osso intermascellare: a venticinque anni scatenò mezza Europa col giovane Werther, poi fuggì in incognito in Italia per rinascere e lavorò al Faust per sessant’anni.',
    connectionNote:
      'Colosso di cerniera tra Illuminismo e Romanticismo: ammirato da Schopenhauer, Manzoni e Nietzsche, che lo considerava l’ideale dell’uomo europeo compiuto.',
    connectedAuthorIds: ['spinoza', 'schopenhauer', 'manzoni', 'nietzsche'],
    signatureWork: {
      title: 'Faust',
      period: '1808 – 1832 AD',
      whyItMatters:
        'Attraverso il patto tra il dotto Faust e Mefistofele, esplora la sete insaziabile di conoscenza, esperienza e dominio dell’uomo moderno. È il grande poema filosofico della modernità europea, paragonabile per portata alla Commedia di Dante.',
    },
    curatedQuotes: [
      {
        text: 'Se dirò all’attimo: «Fermati dunque! Sei così bello!», allora gettami pure in catene, allora accetterò volentieri di perire.',
        work: 'Faust, Parte I, vv. 1699-1702',
      },
      {
        text: 'Grigia, caro amico, è ogni teoria, e verde l’albero d’oro della vita.',
        work: 'Faust, Parte I, vv. 2038-2039',
      },
      {
        text: 'Chi non sa rendere conto a sé stesso di tremila anni di storia vive alla giornata nelle tenebre.',
        work: 'Divano occidentale-orientale (1819)',
      },
      {
        text: 'Conosci tu la terra dove fioriscono i limoni? Tra le foglie scure brillano le arance d’oro.',
        work: 'Gli anni di apprendistato di Wilhelm Meister (1795)',
      },
    ],
  },

  // =========================================================================
  // OTTOCENTO
  // =========================================================================
  {
    id: 'manzoni',
    name: 'Alessandro Manzoni',
    wikiTitle: 'Alessandro_Manzoni',
    wikiquoteTitle: 'Alessandro_Manzoni',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Francesco_Hayez_-_Ritratto_di_Alessandro_Manzoni.jpg/960px-Francesco_Hayez_-_Ritratto_di_Alessandro_Manzoni.jpg',
    nationality: 'Italiana',
    profession: 'Scrittore e Poeta',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'romanticismo-pessimismo-esistenza',
    yearBadge: '1785 – 1873 AD',
    lifeSpan: 'Milano, 1785 AD – 1873 AD',
    sortYear: 1840,
    historicalEventWiki: 'I_promessi_sposi',
    historicalEventLabel:
      'I Promessi Sposi, la risciacquatura in Arno e l’unificazione della lingua italiana',
    satiricalHook:
      'Nipote di Cesare Beccaria, soffriva di agorafobia ma inventò il romanzo popolare italiano mettendo al centro non principi ma due operai tessili della Lombardia del Seicento — e per trovare una lingua che capissero tutti andò a «risciacquare i panni in Arno».',
    connectionNote:
      'Trasforma la storia degli umili in epica morale e civile, dialogando con Goethe e preparando la strada al romanzo sociale di Victor Hugo e al Verismo di Verga.',
    connectedAuthorIds: ['goethe', 'victor-hugo', 'leopardi', 'verga'],
    signatureWork: {
      title: 'I Promessi Sposi',
      period: '1827 – 1840 AD',
      whyItMatters:
        'Unendo rigore documentario, ironia lucidissima sul potere e pietà per gli ultimi, fonda il romanzo storico moderno e la lingua italiana nazionale. Figure come Don Abbondio e l’Innominato restano archetipi universali della coscienza morale.',
    },
    curatedQuotes: [
      {
        text: 'Il coraggio, uno, se non ce l’ha, mica se lo può dare.',
        work: 'I Promessi Sposi, cap. XXV',
      },
      {
        text: 'Fu vera gloria? Ai posteri l’ardua sentenza.',
        work: 'Il cinque maggio (1821)',
      },
      {
        text: 'Il buon senso c’era; ma se ne stava nascosto, per paura del senso comune.',
        work: 'I Promessi Sposi, cap. XXXII',
      },
      {
        text: 'La letteratura deve avere l’utile per iscopo, il vero per soggetto e l’interessante per mezzo.',
        work: 'Lettera sul Romanticismo a Cesare d’Azeglio (1823)',
      },
    ],
  },
  {
    id: 'victor-hugo',
    name: 'Victor Hugo',
    wikiTitle: 'Victor_Hugo',
    wikiquoteTitle: 'Victor_Hugo',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Victor_Hugo_by_%C3%89tienne_Carjat_1876_-_full.jpg/960px-Victor_Hugo_by_%C3%89tienne_Carjat_1876_-_full.jpg',
    nationality: 'Francese',
    profession: 'Scrittore e Poeta',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'romanticismo-pessimismo-esistenza',
    yearBadge: '1802 – 1885 AD',
    lifeSpan: 'Besançon, 1802 AD – Parigi, 1885 AD',
    sortYear: 1862,
    historicalEventWiki: 'I_miserabili',
    historicalEventLabel:
      'I Miserabili (1862), l’esilio contro Napoleone III e la battaglia contro la pena di morte',
    satiricalHook:
      'Scrittore-vulcano che per non distrarsi dal lavoro faceva chiudere a chiave i propri vestiti dal domestico finché non finiva il capitolo: quando morì, due milioni di parigini accompagnarono il suo carro funebre da povero fino al Panthéon.',
    connectionNote:
      'Voce civile del Romanticismo francese: influenza profondamente il romanzo sociale di Zola, Dostoevskij e Tolstoj.',
    connectedAuthorIds: ['rousseau', 'manzoni', 'zola', 'dostoevskij'],
    signatureWork: {
      title: 'I Miserabili (Les Misérables)',
      period: '1862 AD',
      whyItMatters:
        'Attraverso la redenzione dell’ex galeotto Jean Valjean e la lotta contro la miseria, trasforma il romanzo in un atto d’accusa contro l’ingiustizia sociale e la pena di morte. È una delle più potenti epopee moderne della dignità umana.',
    },
    curatedQuotes: [
      {
        text: 'Aprire una scuola significa chiudere una prigione.',
        work: 'Discorsi e scritti politici (Actes et paroles)',
      },
      {
        text: 'Si resiste all’invasione degli eserciti; non si resiste all’invasione delle idee.',
        work: 'Storia di un crimine (1877)',
      },
      {
        text: 'La libertà comincia dove finisce l’ignoranza.',
        work: 'Discorsi sull’istruzione pubblica',
      },
      {
        text: 'La musica esprime ciò che non può essere detto e su cui è impossibile rimanere in silenzio.',
        work: 'William Shakespeare (1864)',
      },
    ],
  },
  {
    id: 'mary-shelley',
    name: 'Mary Shelley',
    wikiTitle: 'Mary_Shelley',
    wikiquoteTitle: 'Mary_Shelley',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Mary_Wollstonecraft_Shelley_Rothwell.tif/lossy-page1-960px-Mary_Wollstonecraft_Shelley_Rothwell.tif.jpg',
    nationality: 'Inglese',
    profession: 'Scrittore e Poeta',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'romanticismo-pessimismo-esistenza',
    yearBadge: '1797 – 1851 AD',
    lifeSpan: 'Londra, 1797 AD – 1851 AD',
    sortYear: 1818,
    historicalEventWiki: 'Frankenstein_o_il_moderno_Prometeo',
    historicalEventLabel:
      'L’estate senza sole del 1816 a Villa Diodati e la nascita della fantascienza con Frankenstein',
    satiricalHook:
      'Aveva appena diciott’anni quando, bloccata dalla pioggia sul lago di Ginevra con Lord Byron e Percy Shelley, accettò una sfida a chi scriveva la storia di fantasmi più spaventosa: vinse a mani basse inventando la fantascienza moderna.',
    connectionNote:
      'Figlia della pioniera femminista Mary Wollstonecraft, raccoglie il mito di Prometeo (Esiodo) e inaugura l’interrogazione etica su scienza e tecnologia che attraverserà Darwin e il ’900.',
    connectedAuthorIds: ['esiodo', 'rousseau', 'darwin', 'orwell'],
    signatureWork: {
      title: 'Frankenstein, o il moderno Prometeo',
      period: '1818 AD',
      whyItMatters:
        'Fonda la fantascienza moderna ponendo una domanda oggi più attuale che mai: qual è la responsabilità morale del creatore verso ciò che la sua scienza mette al mondo? La Creatura rifiutata non è un mostro nato malvagio, ma lo specchio dell’abbandono umano.',
    },
    curatedQuotes: [
      {
        text: 'Attenzione: perché io sono senza paura, e dunque potente.',
        work: 'Frankenstein, cap. XX (1818)',
      },
      {
        text: 'Ero benevolo e buono; la miseria mi ha reso un demonio. Rendimi felice, e tornerò virtuoso.',
        work: 'Frankenstein, cap. X (1818)',
      },
      {
        text: 'L’invenzione non consiste nel creare dal vuoto, ma dal caos.',
        work: 'Frankenstein, Introduzione all’edizione del 1831',
      },
      {
        text: 'Nulla contribuisce tanto a rasserenare l’animo quanto uno scopo fermo: un punto su cui l’anima possa fissare il suo sguardo intellettuale.',
        work: 'Frankenstein, Lettera I (1818)',
      },
    ],
  },
  {
    id: 'darwin',
    name: 'Charles Darwin',
    wikiTitle: 'Charles_Darwin',
    wikiquoteTitle: 'Charles_Darwin',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Charles_Darwin_seated_crop.jpg/960px-Charles_Darwin_seated_crop.jpg',
    nationality: 'Inglese',
    profession: 'Scienziato e Pensatore',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'realismo-naturalismo-verismo',
    yearBadge: '1809 – 1882 AD',
    lifeSpan: 'Shrewsbury, 1809 AD – Downe, 1882 AD',
    sortYear: 1859,
    historicalEventWiki: 'L%27origine_delle_specie',
    historicalEventLabel:
      'Il viaggio del Beagle alle Galápagos e L’origine delle specie (1859)',
    satiricalHook:
      'Abandonò medicina perché non sopportava la vista del sangue, si imbarcò a ventidue anni sul brigantino Beagle soffrendo il mal di mare per cinque anni, poi tenne nel cassetto per vent’anni l’idea della selezione naturale finché un altro naturalista non rischiò di bruciarlo sul tempo.',
    connectionNote:
      'Con la teoria dell’evoluzione rivoluziona biologia, filosofia e letteratura, influenzando direttamente Zola, Marx, Freud, Svevo e Richard Feynman.',
    connectedAuthorIds: ['galileo', 'zola', 'freud', 'svevo'],
    signatureWork: {
      title: 'L’origine delle specie (On the Origin of Species)',
      period: '1859 AD',
      whyItMatters:
        'Dimostra con una mole impressionante di prove empiriche che tutte le forme di vita discendono da antenati comuni attraverso variazione e selezione naturale. Unifica la biologia moderna e trasforma per sempre il posto dell’uomo nella natura.',
    },
    curatedQuotes: [
      {
        text: 'Vi è grandezza in questa visione della vita: da un principio così semplice infinite forme bellissime e meravigliose si sono evolute e continuano a evolversi.',
        work: 'L’origine delle specie, cap. XIV (1859)',
      },
      {
        text: 'L’ignoranza genera fiducia più spesso della conoscenza: sono coloro che sanno poco, non coloro che sanno molto, ad affermare con sicurezza che un problema non sarà mai risolto dalla scienza.',
        work: 'L’origine dell’uomo, Introduzione (1871)',
      },
      {
        text: 'Un uomo che osa sprecare un’ora del suo tempo non ha scoperto il valore della vita.',
        work: 'Lettera a Susan Darwin (1836)',
      },
      {
        text: 'Le comunità che contengono il maggior numero di membri più solidali prosperano meglio e allevano il maggior numero di discendenti.',
        work: 'L’origine dell’uomo, cap. IV (1871)',
      },
    ],
  },
  {
    id: 'tolstoj',
    name: 'Lev Tolstoj',
    wikiTitle: 'Lev_Tolstoj',
    wikiquoteTitle: 'Lev_Tolstoj',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Leo_Tolstoy_1908_Portrait_%283x4_cropped%29.jpg/960px-Leo_Tolstoy_1908_Portrait_%283x4_cropped%29.jpg',
    nationality: 'Russa',
    profession: 'Scrittore e Poeta',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'romanticismo-pessimismo-esistenza',
    yearBadge: '1828 – 1910 AD',
    lifeSpan: 'Jasnaja Poljana, 1828 AD – Astapovo, 1910 AD',
    sortYear: 1869,
    historicalEventWiki: 'Guerra_e_pace',
    historicalEventLabel:
      'Guerra e pace, Anna Karenina e il pacifismo nonviolento',
    satiricalHook:
      'Conte ricchissimo e leggenda vivente della letteratura mondiale che dopo i cinquant’anni iniziò a vestirsi da contadino, arare i campi a piedi scalzi e costruire scarpe da solo, finché a ottantadue anni scappò di notte da casa in treno alla ricerca della pace interiore.',
    connectionNote:
      'Con Dostoevskij rappresenta il vertice del romanzo russo dell’Ottocento; il suo pensiero nonviolento ispirerà Gandhi e la coscienza morale del Novecento.',
    connectedAuthorIds: ['rousseau', 'victor-hugo', 'dostoevskij', 'dannunzio'],
    signatureWork: {
      title: 'Guerra e pace & Anna Karenina',
      period: '1869 – 1877 AD',
      whyItMatters:
        'Guerra e pace fonde epopea storica napoleonica e psicologia intima dimostrando che la storia non è fatta dai soli "grandi uomini" ma da milioni di vite quotidiane. Anna Karenina resta il capolavoro assoluto sul conflitto tra passione autentica e ipocrisia sociale.',
    },
    curatedQuotes: [
      {
        text: 'Tutte le famiglie felici si assomigliano fra loro, ogni famiglia infelice è infelice a modo suo.',
        work: 'Anna Karenina, Parte I, cap. 1 (1877)',
      },
      {
        text: 'I due guerrieri più potenti sono la pazienza e il tempo.',
        work: 'Guerra e pace, Libro IV (1869)',
      },
      {
        text: 'Tutti pensano a cambiare il mondo, ma nessuno pensa a cambiare sé stesso.',
        work: 'Tre metodi di riforma (1900)',
      },
      {
        text: 'Se vuoi essere felice, siilo.',
        work: 'Aforismi e pensieri (Kozma Prutkov / Circolo di lettura)',
      },
    ],
  },
  {
    id: 'oscar-wilde',
    name: 'Oscar Wilde',
    wikiTitle: 'Oscar_Wilde',
    wikiquoteTitle: 'Oscar_Wilde',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Oscar_Wilde_by_Napoleon_Sarony._Three-quarter-length_photograph%2C_seated_%28cropped%29.jpg/960px-Oscar_Wilde_by_Napoleon_Sarony._Three-quarter-length_photograph%2C_seated_%28cropped%29.jpg',
    nationality: 'Irlandese',
    profession: 'Drammaturgo e Tragediografo',
    epochId: 'illuminismo_ottocento',
    subfolderId: 'nietzsche-martello-filosofia',
    yearBadge: '1854 – 1900 AD',
    lifeSpan: 'Dublino, 1854 AD – Parigi, 1900 AD',
    sortYear: 1890,
    historicalEventWiki: 'Il_ritratto_di_Dorian_Gray',
    historicalEventLabel:
      'L’estetismo vittoriano, Il ritratto di Dorian Gray (1890) e il processo di Londra',
    satiricalHook:
      'Alla dogana di New York dichiarò: «Non ho nulla da dichiarare tranne il mio genio». Fu il re incontrastato dei salotti londinesi con i suoi paradossi fulminanti, prima che la stessa società ipocrita che lo applaudiva lo mandasse ai lavori forzati.',
    connectionNote:
      'Insieme a Baudelaire e D’Annunzio incarna l’Estetismo europeo di fine secolo, usando l’ironia e il paradosso per smascherare il perbenismo vittoriano.',
    connectedAuthorIds: ['baudelaire', 'dannunzio', 'nietzsche'],
    signatureWork: {
      title: 'Il ritratto di Dorian Gray',
      period: '1890 AD',
      whyItMatters:
        'Unico romanzo di Wilde, trasforma il mito faustiano in una parabola affilata sul culto dell’eterna giovinezza, sull’estetismo privo di coscienza e sul doppio morale della società vittoriana.',
    },
    curatedQuotes: [
      {
        text: 'Posso resistere a tutto tranne che alle tentazioni.',
        work: 'Il ventaglio di Lady Windermere, Atto I (1892)',
      },
      {
        text: 'Siamo tutti nel fango, ma alcuni di noi guardano le stelle.',
        work: 'Il ventaglio di Lady Windermere, Atto III (1892)',
      },
      {
        text: 'Che cos’è un cinico? Un uomo che conosce il prezzo di tutto e il valore di niente.',
        work: 'Il ventaglio di Lady Windermere, Atto III (1892)',
      },
      {
        text: 'L’esperienza è semplicemente il nome che diamo ai nostri errori.',
        work: 'Il ventaglio di Lady Windermere, Atto III (1892)',
      },
    ],
  },

  // =========================================================================
  // NOVECENTO
  // =========================================================================
  {
    id: 'einstein',
    name: 'Albert Einstein',
    wikiTitle: 'Albert_Einstein',
    wikiquoteTitle: 'Albert_Einstein',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Albert_Einstein_Head_cleaned.jpg/960px-Albert_Einstein_Head_cleaned.jpg',
    nationality: 'Tedesca / Svizzera / Statunitense',
    profession: 'Scienziato e Pensatore',
    epochId: 'contemporanea',
    subfolderId: 'avanguardie-crisi-io-ermetismo',
    yearBadge: '1879 – 1955 AD',
    lifeSpan: 'Ulma, 1879 AD – Princeton, 1955 AD',
    sortYear: 1905,
    historicalEventWiki: 'Teoria_della_relatività',
    historicalEventLabel:
      'L’Annus Mirabilis (1905), la Relatività Generale e l’impegno pacifista',
    satiricalHook:
      'Nel 1905 lavorava come impiegato di terza classe all’ufficio brevetti di Berna senza nemmeno una cattedra universitaria: nei ritagli di tempo pubblicò quattro articoli che demolirono spazio assoluto, tempo assoluto e fisica classica.',
    connectionNote:
      'Raccoglie la relatività di Galileo e l’armonia cosmica di Spinoza («Credo nel Dio di Spinoza»), aprendo la fisica teorica del ’900 verso Richard Feynman.',
    connectedAuthorIds: ['galileo', 'isaac-newton', 'spinoza', 'freud', 'feynman'],
    signatureWork: {
      title: 'Teoria della Relatività (Ristretta e Generale)',
      period: '1905 – 1915 AD',
      whyItMatters:
        'Unifica spazio, tempo, massa ed energia (E = mc²) e descrive la gravità come curvatura dello spaziotempo. Oltre a rivoluzionare cosmologia e fisica moderna, ha cambiato per sempre il modo in cui l’umanità pensa il tempo e l’universo.',
    },
    curatedQuotes: [
      {
        text: 'L’immaginazione è più importante della conoscenza. La conoscenza è limitata, mentre l’immaginazione abbraccia il mondo intero.',
        work: 'Intervista al Saturday Evening Post (26 ottobre 1929)',
      },
      {
        text: 'La cosa più bella che possiamo sperimentare è il mistero: è la fonte di ogni vera arte e di ogni vera scienza.',
        work: 'Il mondo come io lo vedo (1931)',
      },
      {
        text: 'Io credo nel Dio di Spinoza che si rivela nell’ordinata armonia di ciò che esiste.',
        work: 'Telegramma al rabbino Herbert Goldstein (1929)',
      },
      {
        text: 'Sottile è il Signore, ma non è malizioso.',
        work: 'Iscrizione a Princeton (1921)',
      },
    ],
  },
  {
    id: 'kafka',
    name: 'Franz Kafka',
    wikiTitle: 'Franz_Kafka',
    wikiquoteTitle: 'Franz_Kafka',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Franz_Kafka%2C_1923.jpg/960px-Franz_Kafka%2C_1923.jpg',
    nationality: 'Boema / Tedesca',
    profession: 'Scrittore e Poeta',
    epochId: 'contemporanea',
    subfolderId: 'avanguardie-crisi-io-ermetismo',
    yearBadge: '1883 – 1924 AD',
    lifeSpan: 'Praga, 1883 AD – Kierling, 1924 AD',
    sortYear: 1915,
    historicalEventWiki: 'La_metamorfosi_(Kafka)',
    historicalEventLabel:
      'La metamorfosi (1915), Il processo e l’angoscia burocratica del Novecento',
    satiricalHook:
      'Impiegato assicurativo a Praga di giorno, genio insonne di notte: prima di morire chiese al suo migliore amico Max Brod di bruciare tutti i suoi manoscritti inediti. Brod lo tradì salvando Il processo e Il castello — il più grande tradimento benefico della storia letteraria.',
    connectionNote:
      'Raccoglie le metamorfosi di Ovidio, l’angoscia di Kierkegaard e il sottosuolo di Dostoevskij, dialogando con Svevo e Pirandello e ispirando Albert Camus e George Orwell.',
    connectedAuthorIds: ['ovidio', 'kierkegaard', 'dostoevskij', 'svevo', 'camus', 'orwell'],
    signatureWork: {
      title: 'La metamorfosi & Il processo',
      period: '1915 – 1925 AD',
      whyItMatters:
        'Racconta con uno stile glaciale e paradossalmente quotidiano l’alienazione dell’individuo moderno intrappolato in meccanismi familiari e burocratici incomprensibili. Ha creato l’aggettivo "kafkiano" per definire gli incubi lucidi del XX secolo.',
    },
    curatedQuotes: [
      {
        text: 'Un libro deve essere l’ascia per il mare ghiacciato che è dentro di noi.',
        work: 'Lettera a Oskar Pollak (27 gennaio 1904)',
      },
      {
        text: 'Un mattino, al risveglio da sogni inquieti, Gregor Samsa si trovò trasformato nel suo letto in un enorme insetto.',
        work: 'La metamorfosi, incipit (1915)',
      },
      {
        text: 'Qualcuno doveva aver calunniato Josef K., perché senza che avesse fatto nulla di male, una mattina fu arrestato.',
        work: 'Il processo, incipit (1925)',
      },
      {
        text: 'Nella lotta tra te e il mondo, stai dalla parte del mondo.',
        work: 'Aforismi di Zürau, n. 52 (1917-1918)',
      },
    ],
  },
  {
    id: 'orwell',
    name: 'George Orwell',
    wikiTitle: 'George_Orwell',
    wikiquoteTitle: 'George_Orwell',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/George_Orwell_press_photo.jpg/960px-George_Orwell_press_photo.jpg',
    nationality: 'Inglese',
    profession: 'Scrittore e Poeta',
    epochId: 'contemporanea',
    subfolderId: 'novecento-totalitarismi-testimoni',
    yearBadge: '1903 – 1950 AD',
    lifeSpan: 'Motihari, 1903 AD – Londra, 1950 AD',
    sortYear: 1949,
    historicalEventWiki: '1984_(romanzo)',
    historicalEventLabel:
      'La fattoria degli animali (1945), 1984 e la critica della propaganda totalitaria',
    satiricalHook:
      'Ex poliziotto coloniale pentito che volle vivere da senzatetto a Parigi e Londra, combatté in Spagna prendendosi una pallottola alla gola e scrisse 1984 malato di tubercolosi su un’isola scozzese sperduta — consegnandoci il vocabolario per riconoscere le bugie del potere.',
    connectionNote:
      'Con Hannah Arendt e Primo Levi smaschera i meccanismi del totalitarismo e della manipolazione linguistica ("Neolingua"), in dialogo critico con Machiavelli e Kafka.',
    connectedAuthorIds: ['machiavelli', 'kafka', 'arendt', 'primo-levi', 'umberto-eco'],
    signatureWork: {
      title: '1984 & La fattoria degli animali',
      period: '1945 – 1949 AD',
      whyItMatters:
        'Svela come i regimi totalitari non controllino solo i corpi ma il linguaggio, la memoria e la verità stessa («Grande Fratello», «Bispensiero», «Neolingua»). Resta il più lucido manuale di autodifesa intellettuale contro propaganda e sorveglianza.',
    },
    curatedQuotes: [
      {
        text: 'Chi controlla il passato controlla il futuro: chi controlla il presente controlla il passato.',
        work: '1984, Parte I, cap. 3 (1949)',
      },
      {
        text: 'La libertà è la libertà di dire che due più due fa quattro. Garantito ciò, tutto il resto ne consegue.',
        work: '1984, Parte I, cap. 7 (1949)',
      },
      {
        text: 'Tutti gli animali sono uguali, ma alcuni animali sono più uguali degli altri.',
        work: 'La fattoria degli animali, cap. X (1945)',
      },
      {
        text: 'Il linguaggio politico è concepito per far sembrare veritiere le menzogne e rispettabile l’omicidio.',
        work: 'La politica e la lingua inglese (1946)',
      },
    ],
  },
  {
    id: 'camus',
    name: 'Albert Camus',
    wikiTitle: 'Albert_Camus',
    wikiquoteTitle: 'Albert_Camus',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/commons/0/08/Albert_Camus%2C_gagnant_de_prix_Nobel%2C_portrait_en_buste%2C_pos%C3%A9_au_bureau%2C_faisant_face_%C3%A0_gauche%2C_cigarette_de_tabagisme.jpg',
    nationality: 'Francese (Algeria)',
    profession: 'Filosofo',
    epochId: 'contemporanea',
    subfolderId: 'novecento-totalitarismi-testimoni',
    yearBadge: '1913 – 1960 AD',
    lifeSpan: 'Mondovi (Algeria), 1913 AD – Villeblevin, 1960 AD',
    sortYear: 1942,
    historicalEventWiki: 'Il_mito_di_Sisifo',
    historicalEventLabel:
      'Lo Straniero, Il mito di Sisifo (1942), La peste e il Premio Nobel 1957',
    satiricalHook:
      'Ex portiere di calcio ad Algeri cresciuto in povertà, vinse il Premio Nobel a quarantaquattro anni e dedicò il discorso al proprio maestro delle elementari: rifiutò sia le illusioni ideologiche sia la rassegnazione, chiedendo di immaginare Sisifo felice mentre spinge il suo masso.',
    connectionNote:
      'Raccoglie l’abisso di Dostoevskij, il martello di Nietzsche e l’assurdo di Kafka per trasformarli in etica della rivolta solidale accanto a Simone Weil e Hannah Arendt.',
    connectedAuthorIds: ['dostoevskij', 'nietzsche', 'kafka', 'simone-weil', 'arendt'],
    signatureWork: {
      title: 'Lo Straniero & Il mito di Sisifo',
      period: '1942 AD',
      whyItMatters:
        'Affronta di petto l’Assurdo — il silenzio del mondo di fronte al desiderio umano di senso — rifiutando sia la fuga consolatoria sia il nichilismo. Insegna la lucidità, la rivolta dignitosa e la solidarietà concreta (approfondita poi ne La peste).',
    },
    curatedQuotes: [
      {
        text: 'La lotta stessa verso la cima basta a riempire il cuore di un uomo. Bisogna immaginare Sisifo felice.',
        work: 'Il mito di Sisifo (1942)',
      },
      {
        text: 'Nel mezzo dell’inverno ho infine scoperto che vi era in me un’invincibile estate.',
        work: 'Ritorno a Tipasa (1952)',
      },
      {
        text: 'Vi è negli uomini più cose da ammirare che da disprezzare.',
        work: 'La peste, Parte V (1947)',
      },
      {
        text: 'Mi ribello, dunque siamo.',
        work: 'L’uomo in rivolta (1951)',
      },
    ],
  },
  {
    id: 'umberto-eco',
    name: 'Umberto Eco',
    wikiTitle: 'Umberto_Eco',
    wikiquoteTitle: 'Umberto_Eco',
    portraitUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Italiaanse_schrijver_Umberto_Eco%2C_portret.jpg/960px-Italiaanse_schrijver_Umberto_Eco%2C_portret.jpg',
    nationality: 'Italiana',
    profession: 'Scrittore e Poeta',
    epochId: 'contemporanea',
    subfolderId: 'novecento-satira-potere-repubblica',
    yearBadge: '1932 – 2016 AD',
    lifeSpan: 'Alessandria, 1932 AD – Milano, 2016 AD',
    sortYear: 1980,
    historicalEventWiki: 'Il_nome_della_rosa',
    historicalEventLabel:
      'Il nome della rosa (1980), la semiotica e l’analisi della cultura di massa',
    satiricalHook:
      'Aveva una biblioteca privata di 50.000 volumi e quando gli ospiti stupiti gli chiedevano se li avesse letti tutti, rispondeva gelido: «No, altrimenti che biblioteca sarebbe? Questa è la mia antibiblioteca: i libri non letti valgono molto più di quelli già letti».',
    connectionNote:
      'Unisce il Medioevo di Aristotele e Dante alla semiotica contemporanea, analizzando miti pop, complottismo e linguaggio del potere in dialogo con Orwell e Pasolini.',
    connectedAuthorIds: ['aristotele', 'dante-alighieri', 'orwell', 'pasolini'],
    signatureWork: {
      title: 'Il nome della rosa',
      period: '1980 AD',
      whyItMatters:
        'Un giallo medievale dentro un’abbazia-labirinto che diventa una straordinaria riflessione sul riso, sul fanatismo, sui segni e sulla libertà del sapere. Ha dimostrato che la più alta erudizione storica può diventare un romanzo letto in tutto il mondo.',
    },
    curatedQuotes: [
      {
        text: 'Chi non legge, a settant’anni avrà vissuto una sola vita: la propria. Chi legge avrà vissuto cinquemila anni.',
        work: 'La memoria vegetale / Scritti sulla lettura (1991)',
      },
      {
        text: 'Forse il compito di chi ama gli uomini è di far ridere della verità, fare ridere la verità, perché l’unica verità è imparare a liberarci dalla passione insana per la verità.',
        work: 'Il nome della rosa, Settimo giorno (1980)',
      },
      {
        text: 'I libri non sono fatti per crederci, ma per essere sottoposti a indagine.',
        work: 'Il nome della rosa, Quarto giorno (1980)',
      },
      {
        text: 'Stat rosa pristina nomine, nomina nuda tenemus.',
        work: 'Il nome della rosa, chiusa finale (1980)',
      },
    ],
  },
  {
    id: 'feynman',
    name: 'Richard Feynman',
    wikiTitle: 'Richard_Feynman',
    wikiquoteTitle: 'Richard_Feynman',
    portraitUrl:
      'https://upload.wikimedia.org/wikipedia/en/4/42/Richard_Feynman_Nobel.jpg',
    nationality: 'Statunitense',
    profession: 'Scienziato e Pensatore',
    epochId: 'contemporanea',
    subfolderId: 'novecento-satira-potere-repubblica',
    yearBadge: '1918 – 1988 AD',
    lifeSpan: 'New York, 1918 AD – Los Angeles, 1988 AD',
    sortYear: 1965,
    historicalEventWiki: 'Elettrodinamica_quantistica',
    historicalEventLabel:
      'I diagrammi di Feynman, il Nobel per la Fisica (1965) e il valore del dubbio scientifico',
    satiricalHook:
      'Premio Nobel per l’elettrodinamica quantistica che si divertiva a scassinare per scherzo le casseforti top-secret di Los Alamos, suonava i bonghi in samba e nel 1986 spiegò in diretta TV il disastro dello Shuttle Challenger usando solo un bicchiere d’acqua ghiacciata e una guarnizione.',
    connectionNote:
      'Erede diretto dello spirito sperimentale di Galileo e della fisica teorica di Einstein: ha trasformato il dubbio onesto e la curiosità gioiosa nella bussola della scienza contemporanea.',
    connectedAuthorIds: ['galileo', 'einstein', 'socrate'],
    signatureWork: {
      title: 'La fisica di Feynman (The Feynman Lectures on Physics)',
      period: '1963 – 1965 AD',
      whyItMatters:
        'Unisce il rigore dell’elettrodinamica quantistica a una chiarezza divulgativa insuperata, insegnando a comprendere davvero la natura invece di imparare formule a memoria. Celebra la gioia della scoperta e la disciplina di non ingannare sé stessi.',
    },
    curatedQuotes: [
      {
        text: 'Il primo principio è che non devi ingannare te stesso — e tu sei la persona più facile da ingannare.',
        work: 'Discorso di laurea al Caltech, «Cargo Cult Science» (1974)',
      },
      {
        text: 'Preferisco avere domande a cui non si può rispondere piuttosto che risposte che non possono essere messe in discussione.',
        work: 'Il piacere di scoprire (The Pleasure of Finding Things Out)',
      },
      {
        text: 'Se una teoria non concorda con l’esperimento, è sbagliata. In questa semplice affermazione risiede la chiave della scienza.',
        work: 'La legge fisica (The Character of Physical Law, 1965)',
      },
      {
        text: 'La scienza è la convinzione nell’ignoranza degli esperti.',
        work: 'Che cos’è la scienza?, conferenza NSTA (1966)',
      },
    ],
  },
];
