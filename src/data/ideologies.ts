export type IdeologyAuthorRole = 'Teorico' | 'Critico' | 'Precursore';

export interface IdeologyLinkedAuthor {
  authorId: string;
  role: IdeologyAuthorRole;
}

export interface IdeologyItem {
  id: string;
  name: string;
  wikiTitle: string;
  periodLabel: string;
  colorAccent: string;
  /** Spiegazione immediata con la metafora della pizzeria / condominio / due mucche */
  funnyMetaphor: string;
  /** Spiegazione naturale, chiara e diretta ("in parole povere") */
  naturalExplanation: string;
  /** Il punto debole / paradosso storico raccontato con ironia */
  satiricalPlotTwist: string;
  /** Pensatori o protagonisti storici chiave */
  keyFigures: string[];
  /** Autori del catalogo collegati con ruolo esplicito (Teorico / Critico / Precursore) */
  linkedAuthors: IdeologyLinkedAuthor[];
  /** ID derivati per compatibilità */
  linkedAuthorIds: string[];
}

/**
 * Cartella separata: Le 12 Grandi Ideologie & Correnti di Pensiero spiegate in modo naturale,
 * rigoroso e immediato, con collegamenti storicamente verificati e ruolo esplicito (Teorico / Critico / Precursore).
 */
export const IDEOLOGIES_CATALOG: IdeologyItem[] = [
  {
    id: 'socialismo',
    name: 'Socialismo',
    wikiTitle: 'Socialismo',
    periodLabel: 'Ottocento – Oggi',
    colorAccent: '#e07652',
    funnyMetaphor:
      'Metafora della Pizzeria: I pizzaioli che impastano e sudano davanti al forno a legna dicono: «Scusate, ma perché il proprietario che sta seduto alla cassa si tiene quasi tutto l’incasso? Dividiamo i guadagni e gestiamo il forno insieme, o almeno mettiamo turni umani e ferie pagate».',
    naturalExplanation:
      'Nasce nell’800 quando gli operai lavoravano 14 ore al giorno in fabbrica per due spiccioli. All’inizio c’è il "socialismo utopico" (come quello di Owen), che sperava nella bontà di cuore dei padroni; poi arriva il socialismo vero e proprio che dice: la ricchezza la produce chi lavora, quindi lo Stato o i lavoratori devono controllare i servizi fondamentali (scuola, sanità, trasporti) per non lasciare indietro i più deboli.',
    satiricalPlotTwist:
      'Il paradosso: i socialisti moderati e i comunisti rivoluzionari hanno passato metà del Novecento a litigare più tra di loro al bar del sindacato che contro i capitalisti.',
    keyFigures: ['Robert Owen', 'Karl Marx', 'George Orwell', 'Antonio Gramsci'],
    linkedAuthors: [
      { authorId: 'rousseau', role: 'Precursore' },
      { authorId: 'marx', role: 'Teorico' },
      { authorId: 'gramsci', role: 'Teorico' },
      { authorId: 'orwell', role: 'Teorico' },
      { authorId: 'simone-weil', role: 'Critico' },
    ],
    linkedAuthorIds: ['rousseau', 'marx', 'gramsci', 'orwell', 'simone-weil'],
  },
  {
    id: 'comunismo',
    name: 'Comunismo',
    wikiTitle: 'Comunismo',
    periodLabel: '1848 AD – 1991 AD',
    colorAccent: '#c93b2b',
    funnyMetaphor:
      'Metafora delle Due Mucche: Hai due mucche. Lo Stato te le prende entrambe, le mette nella stalla collettiva del popolo e ti passa un bicchiere di latte deciso dal piano quinquennale (sempre che il modulo burocratico sia timbrato giusto).',
    naturalExplanation:
      'È la versione radicale teorizzata da Marx ed Engels: siccome nella storia chi ha i mezzi di produzione (fabbriche, terre, macchinari) ha sempre schiacciato gli operai pagandoli meno di quanto producono (il famoso "plusvalore"), non basta fare qualche riforma. Bisogna abolire del tutto la proprietà privata delle fabbriche, rovesciare i capitalisti, passare per la "dittatura del proletariato" e arrivare a una società senza classi e senza confini nazionali.',
    satiricalPlotTwist:
      'Il paradosso: Marx aveva progettato un sistema pensato per i paesi industrializzati e senza Stato né confini; nella realtà è stato applicato in paesi contadini creando gli Stati più burocratici e blindati del pianeta.',
    keyFigures: ['Karl Marx', 'Friedrich Engels', 'Lenin', 'Antonio Gramsci'],
    linkedAuthors: [
      { authorId: 'marx', role: 'Teorico' },
      { authorId: 'gramsci', role: 'Teorico' },
      { authorId: 'orwell', role: 'Critico' },
      { authorId: 'arendt', role: 'Critico' },
      { authorId: 'camus', role: 'Critico' },
    ],
    linkedAuthorIds: ['marx', 'gramsci', 'orwell', 'arendt', 'camus'],
  },
  {
    id: 'capitalismo',
    name: 'Capitalismo',
    wikiTitle: 'Capitalismo',
    periodLabel: 'Rivoluzione Industriale – Oggi',
    colorAccent: '#d4a959',
    funnyMetaphor:
      'Metafora delle Due Mucche: Hai due mucche. Ne vendi una, col ricavato compri un toro, fai un mutuo in banca, apri una multinazionale del latte quotata a Wall Street e convinci i consumatori che senza il tuo cappuccino da 7 euro non sono nessuno.',
    naturalExplanation:
      'Si basa su tre idee semplici: proprietà privata, libero mercato (la legge della domanda e dell’offerta) e ricerca del profitto. Chi ha i capitali investe in un’impresa, assume lavoratori, compete con le altre aziende per fare il prodotto migliore al prezzo più basso e tiene per sé il guadagno. È il motore che ha creato una ricchezza e un’innovazione tecnologica mai viste nella storia.',
    satiricalPlotTwist:
      'Il paradosso: funziona alla grande finché la competizione è vera, ma come notava già Marx (e come si è visto nel 1929 e nel 2008), lasciato senza regole tende a creare monopoli, disuguaglianze enormi e bolle finanziarie che poi tocca allo Stato salvare.',
    keyFigures: ['Adam Smith', 'John Locke', 'Milton Friedman'],
    linkedAuthors: [
      { authorId: 'adam-smith', role: 'Teorico' },
      { authorId: 'john-locke', role: 'Teorico' },
      { authorId: 'marx', role: 'Critico' },
      { authorId: 'zola', role: 'Critico' },
    ],
    linkedAuthorIds: ['adam-smith', 'john-locke', 'marx', 'zola'],
  },
  {
    id: 'liberalismo',
    name: 'Liberalismo',
    wikiTitle: 'Liberalismo',
    periodLabel: 'Seicento / Illuminismo – Oggi',
    colorAccent: '#4a90d9',
    funnyMetaphor:
      'Metafora del Condominio: Ognuno nel proprio appartamento è sacro e inviolabile: può pensare, pregare, stampare giornali e fare affari come vuole, e l’amministratore di condominio (lo Stato) ha un solo compito: fare l’arbitro e non mettere mai il naso in camera tua.',
    naturalExplanation:
      'Nato tra il ’600 e l’Illuminismo contro i re assoluti che decidevano tutto, il liberalismo mette al primo posto i diritti dell’individuo: libertà di parola, di stampa, di religione, proprietà privata e divisione dei poteri (chi fa le leggi non deve essere lo stesso che comanda i giudici o la polizia).',
    satiricalPlotTwist:
      'Il paradosso: proclama che "siamo tutti liberi di correre la gara della vita", ma se uno parte con la Ferrari ereditata dal nonno e l’altro parte a piedi scalzi, dire che la pista è uguale per tutti suona un filo ironico.',
    keyFigures: ['John Locke', 'Montesquieu', 'Voltaire', 'Adam Smith'],
    linkedAuthors: [
      { authorId: 'john-locke', role: 'Teorico' },
      { authorId: 'montesquieu', role: 'Teorico' },
      { authorId: 'adam-smith', role: 'Teorico' },
      { authorId: 'voltaire', role: 'Teorico' },
      { authorId: 'hobbes', role: 'Critico' },
    ],
    linkedAuthorIds: ['john-locke', 'montesquieu', 'adam-smith', 'voltaire', 'hobbes'],
  },
  {
    id: 'umanesimo',
    name: 'Umanesimo',
    wikiTitle: 'Umanesimo',
    periodLabel: 'Trecento – Cinquecento',
    colorAccent: '#d97706',
    funnyMetaphor:
      'Metafora della Biblioteca Riaperta: Dopo secoli in cui i libri classici prendevano polvere in cantina, qualcuno spalanca le finestre, spolvera Cicerone e Omero e dice: «Ehi, l’essere umano non è solo un peccatore in attesa dell’Aldilà: è un artefice curioso capace di capire e migliorare il mondo!».',
    naturalExplanation:
      'Nato in Italia con Petrarca e Boccaccio e diffusosi in Europa con Erasmo da Rotterdam, l’Umanesimo rimette al centro la dignità dell’essere umano, la filologia (leggere i testi direttamente alle fonti) e gli "studia humanitatis": letteratura, storia, etica civile e dialogo critico.',
    satiricalPlotTwist:
      'Il paradosso: voleva imitare gli antichi Greci e Romani per restaurare il passato, e finì per inventare l’Europa moderna, il Rinascimento e il metodo scientifico.',
    keyFigures: ['Francesco Petrarca', 'Giovanni Boccaccio', 'Erasmo da Rotterdam', 'Leonardo da Vinci'],
    linkedAuthors: [
      { authorId: 'petrarca', role: 'Teorico' },
      { authorId: 'boccaccio', role: 'Teorico' },
      { authorId: 'erasmo', role: 'Teorico' },
      { authorId: 'leonardo-da-vinci', role: 'Teorico' },
      { authorId: 'machiavelli', role: 'Critico' },
    ],
    linkedAuthorIds: ['petrarca', 'boccaccio', 'erasmo', 'leonardo-da-vinci', 'machiavelli'],
  },
  {
    id: 'illuminismo',
    name: 'Illuminismo',
    wikiTitle: 'Illuminismo',
    periodLabel: 'Settecento (Secolo dei Lumi)',
    colorAccent: '#eab308',
    funnyMetaphor:
      'Metafora dell’Interruttore nella Stanza Buia: Per secoli ti hanno detto di obbedire al buio perché «si è sempre fatto così»; l’Illuminismo accende la lampadina della ragione (Sapere aude!) e chiede le prove a re, censori e superstizioni.',
    naturalExplanation:
      'Il movimento culturale del ’700 che promuove l’uso pubblico e critico della ragione contro dogmi, privilegi feudali e intolleranza religiosa. Produce l’Encyclopédie, la separazione dei poteri di Montesquieu, la tolleranza di Voltaire, il contratto democratico di Rousseau e l’autonomia morale di Kant.',
    satiricalPlotTwist:
      'Il paradosso: nato per liberare gli uomini da ogni fanatismo, nella Rivoluzione Francese dovette scoprire amaramente che persino la "Dea Ragione" può finire a brandire la ghigliottina se dimentica il limite e il dubbio.',
    keyFigures: ['Immanuel Kant', 'Voltaire', 'Montesquieu', 'Jean-Jacques Rousseau'],
    linkedAuthors: [
      { authorId: 'kant', role: 'Teorico' },
      { authorId: 'voltaire', role: 'Teorico' },
      { authorId: 'montesquieu', role: 'Teorico' },
      { authorId: 'rousseau', role: 'Teorico' },
      { authorId: 'schopenhauer', role: 'Critico' },
    ],
    linkedAuthorIds: ['kant', 'voltaire', 'montesquieu', 'rousseau', 'schopenhauer'],
  },
  {
    id: 'stoicismo',
    name: 'Stoicismo',
    wikiTitle: 'Stoicismo',
    periodLabel: 'III sec. a.C. – II sec. AD (e Neo-stoicismo)',
    colorAccent: '#0d9488',
    funnyMetaphor:
      'Metafora del Volante e del Meteo: Non puoi decidere se oggi pioverà o se un collega sarà maleducato (non dipende da te), ma puoi decidere come guidare sul bagnato e come reagire senza perdere la testa (dipende solo da te).',
    naturalExplanation:
      'Fondato ad Atene da Zenone e reso celebre a Roma da Seneca, Epitteto e Marco Aurelio, lo Stoicismo insegna che la serenità e la libertà nascono dalla virtù, dal vivere secondo ragione e dal distinguere lucidamente ciò che è in nostro potere da ciò che non lo è.',
    satiricalPlotTwist:
      'Il paradosso: predicava il distacco dagli onori e dalle ricchezze, ma i suoi due ambasciatori più famosi furono l’uomo più ricco del Senato (Seneca) e l’imperatore del mondo intero (Marco Aurelio).',
    keyFigures: ['Zenone di Cizio', 'Seneca', 'Epitteto', 'Marco Aurelio'],
    linkedAuthors: [
      { authorId: 'seneca', role: 'Teorico' },
      { authorId: 'epitteto', role: 'Teorico' },
      { authorId: 'marco-aurelio', role: 'Teorico' },
      { authorId: 'epicuro', role: 'Critico' },
      { authorId: 'nietzsche', role: 'Critico' },
    ],
    linkedAuthorIds: ['seneca', 'epitteto', 'marco-aurelio', 'epicuro', 'nietzsche'],
  },
  {
    id: 'esistenzialismo',
    name: 'Esistenzialismo',
    wikiTitle: 'Esistenzialismo',
    periodLabel: 'Ottocento – Novecento',
    colorAccent: '#6366f1',
    funnyMetaphor:
      'Metafora del Foglio Bianco: Nessun manuale di istruzioni ti dice chi devi diventare: prima esisti, poi con ogni scelta che fai (e persino scegliendo di non scegliere) stai scrivendo la tua identità — ed è questa libertà assoluta a dare le vertigini.',
    naturalExplanation:
      'Anticipato da Kierkegaard, Dostoevskij e Nietzsche e maturato nel ’900 con Kafka, Camus e Sartre, l’esistenzialismo mette al centro l’esistenza concreta del singolo, la sua angoscia davanti al silenzio del mondo (l’Assurdo) e la responsabilità ineludibile della libertà personale.',
    satiricalPlotTwist:
      'Il paradosso: sostiene che l’individuo è radicalmente solo davanti alle proprie scelte, eppure ha riempito per decenni i caffè di Parigi di filosofi seduti allo stesso tavolo a parlarne insieme fumando sigarette.',
    keyFigures: ['Søren Kierkegaard', 'Fëdor Dostoevskij', 'Albert Camus', 'Franz Kafka'],
    linkedAuthors: [
      { authorId: 'kierkegaard', role: 'Precursore' },
      { authorId: 'dostoevskij', role: 'Precursore' },
      { authorId: 'kafka', role: 'Teorico' },
      { authorId: 'camus', role: 'Teorico' },
      { authorId: 'cioran', role: 'Critico' },
    ],
    linkedAuthorIds: ['kierkegaard', 'dostoevskij', 'kafka', 'camus', 'cioran'],
  },
  {
    id: 'anarchismo',
    name: 'Anarchismo',
    wikiTitle: 'Anarchismo',
    periodLabel: 'Ottocento – Novecento',
    colorAccent: '#b052c0',
    funnyMetaphor:
      'Metafora della Scuola: Non vuol dire "spacchiamo i banchi", ma: «Non abbiamo bisogno né del preside né dei professori né delle note sul registro: ci mettiamo d’accordo noi studenti da soli su cosa studiare e chi pulisce l’aula».',
    naturalExplanation:
      'Dal greco "an-archia" (senza capo/comando). Gli anarchici sostengono che qualsiasi potere imposto dall’alto — che sia lo Stato capitalista, il Re, la Chiesa o persino la "dittatura del proletariato" di Marx — finisce sempre per opprimere l’uomo. L’obiettivo è una società fatta di libere comunità che cooperano volontariamente senza polizia, né confini, né padroni.',
    satiricalPlotTwist:
      'Il paradosso: funziona benissimo finché nella riunione di condominio autogestita sono tutti gentili e ragionevoli; appena arriva il primo vicino che suona la batteria alle tre di notte, tutti rimpiangono un regolamento.',
    keyFigures: ['Michail Bakunin', 'Pëtr Kropotkin', 'Lev Tolstoj', 'Errico Malatesta'],
    linkedAuthors: [
      { authorId: 'diogene', role: 'Precursore' },
      { authorId: 'tolstoj', role: 'Teorico' },
      { authorId: 'hobbes', role: 'Critico' },
      { authorId: 'marx', role: 'Critico' },
    ],
    linkedAuthorIds: ['diogene', 'tolstoj', 'hobbes', 'marx'],
  },
  {
    id: 'conservatorismo',
    name: 'Conservatorismo',
    wikiTitle: 'Conservatorismo',
    periodLabel: 'Dal 1789 AD – Oggi',
    colorAccent: '#5a7d6a',
    funnyMetaphor:
      'Metafora del Ponte Antico: Prima di buttare giù un vecchio ponte di pietra perché ti sembra fuori moda, chiediti come mai sta in piedi da cinquecento anni mentre i ponti progettati ieri dai rivoluzionari crollano alla prima piena.',
    naturalExplanation:
      'Nasce come reazione agli eccessi della Rivoluzione Francese: i conservatori diffidano delle utopie che vogliono azzerare il passato e rifare l’uomo da capo. Puntano a difendere le istituzioni collaudate dal tempo: la famiglia tradizionale, la religione, l’ordine pubblico, la proprietà e i cambiamenti molto graduali.',
    satiricalPlotTwist:
      'Il paradosso: come diceva il Gattopardo in Sicilia, spesso i conservatori più furbi accettano che «tutto cambi affinché tutto resti esattamente com’è».',
    keyFigures: ['Edmund Burke', 'Thomas Hobbes', 'Klemens von Metternich'],
    linkedAuthors: [
      { authorId: 'hobbes', role: 'Precursore' },
      { authorId: 'dostoevskij', role: 'Teorico' },
      { authorId: 'voltaire', role: 'Critico' },
      { authorId: 'rousseau', role: 'Critico' },
    ],
    linkedAuthorIds: ['hobbes', 'dostoevskij', 'voltaire', 'rousseau'],
  },
  {
    id: 'nazionalismo',
    name: 'Nazionalismo',
    wikiTitle: 'Nazionalismo',
    periodLabel: 'Ottocento – Novecento',
    colorAccent: '#c47f2a',
    funnyMetaphor:
      'Metafora dello Stadio: Voler bene alla propria squadra del cuore (il patriottismo) è bellissimo; convincersi che la propria squadra abbia il diritto divino di invadere il campo delle altre e prendersi la coppa a bastonate è il nazionalismo.',
    naturalExplanation:
      'Nell’inizio ’800 l’idea di Nazione nasce come desiderio nobile dei popoli di liberarsi dagli imperi stranieri condividendo lingua, storia e cultura. Ma a fine ’800 si trasforma in nazionalismo aggressivo e imperialista: la propria nazione viene vista come un organismo superiore che deve espandersi a spese dei vicini (la miccia che farà esplodere Sarajevo nel 1914).',
    satiricalPlotTwist:
      'Il paradosso: ogni nazionalismo è convinto di essere "unico e speciale", usando però esattamente gli stessi identici slogan, bandiere e marce militari di tutti gli altri nazionalismi.',
    keyFigures: ['Otto von Bismarck', 'Gabriele D’Annunzio', 'Filippo Tommaso Marinetti'],
    linkedAuthors: [
      { authorId: 'dannunzio', role: 'Teorico' },
      { authorId: 'marinetti', role: 'Teorico' },
      { authorId: 'kant', role: 'Critico' },
      { authorId: 'einstein', role: 'Critico' },
    ],
    linkedAuthorIds: ['dannunzio', 'marinetti', 'kant', 'einstein'],
  },
  {
    id: 'fascismo',
    name: 'Fascismo',
    wikiTitle: 'Fascismo',
    periodLabel: '1919 AD – 1945 AD',
    colorAccent: '#8c4b3e',
    funnyMetaphor:
      'Metafora del Fascio Littorio: Un bastoncino da solo si spezza, legati insieme in un fascio diventano un randello; il problema è che quel randello finisce sulla testa di chiunque non sia d’accordo col capo.',
    naturalExplanation:
      'Nasce il 23 marzo 1919 coi Fasci di combattimento di Mussolini (usando all’inizio persino una parola, "fascio", presa dal mondo sindacale, unita al fascio littorio romano). Sfrutta la paura della borghesia durante il Biennio Rosso, usa le squadre d’azione dei Ras provinciali, prende il potere con la Marcia su Roma (1922) e dopo la Legge Acerbo e il delitto Matteotti (1924-1925) cancella i partiti, crea il corporativismo, la polizia segreta (OVRA), il culto del Duce e porta l’Italia alle leggi razziali e alla Seconda Guerra Mondiale.',
    satiricalPlotTwist:
      'Il paradosso: prometteva un’Italia guerriera invincibile da "otto milioni di baionette", ma il 10 giugno 1940 mandò i soldati in Grecia e in Russia con gli scarponi di cartone.',
    keyFigures: ['Benito Mussolini', 'Giovanni Gentile'],
    linkedAuthors: [
      { authorId: 'marinetti', role: 'Teorico' },
      { authorId: 'gramsci', role: 'Critico' },
      { authorId: 'orwell', role: 'Critico' },
      { authorId: 'arendt', role: 'Critico' },
      { authorId: 'primo-levi', role: 'Critico' },
    ],
    linkedAuthorIds: ['marinetti', 'gramsci', 'orwell', 'arendt', 'primo-levi'],
  },
];
