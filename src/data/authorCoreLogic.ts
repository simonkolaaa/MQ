export interface AuthorLogicProfile {
  /** 1 frase secca su ciò che l'autore sostiene o dimostra */
  coreThesis: string;
  /** 1 frase secca sull'approccio/metodo con cui indaga o scrive */
  methodApproach: string;
}

/**
 * Tesi centrale (coreThesis) e approccio metodologico (methodApproach)
 * per tutti gli 86 pilastri del catalogo: alimentano il motore logico
 * "La Differenza Chiave" in Confronto per qualsiasi coppia selezionata.
 */
export const AUTHOR_CORE_LOGIC: Record<string, AuthorLogicProfile> = {
  omero: {
    coreThesis:
      'L’esistenza umana si misura tra l’onore eroico, il desiderio di ritorno e l’accettazione lucida della mortalità.',
    methodApproach:
      'Racconto epico in esametri che fonde mito olimpico, tragedia del conflitto e intelligenza pratica.',
  },
  esiodo: {
    coreThesis:
      'Il cosmo nasce dal Caos verso l’ordine e la dignità umana si conquista con lavoro quotidiano, misura e giustizia.',
    methodApproach:
      'Poesia didascalica e genealogica che ordina i miti per trarne norme etiche concrete.',
  },
  saffo: {
    coreThesis:
      'Il valore supremo della vita non risiede nella potenza bellica ma nell’intensità autentica del desiderio e della bellezza.',
    methodApproach:
      'Lirica monodica intima che traduce emozioni e batticuore in immagini essenziali e musicali.',
  },
  eraclito: {
    coreThesis:
      'La realtà è divenire incessante e armonia segreta nata dalla tensione perenne degli opposti (Logos).',
    methodApproach:
      'Aforismi oracolari e paradossi densi pensati per costringere la mente a svegliarsi.',
  },
  'sun-tzu': {
    coreThesis:
      'La vittoria più alta consiste nel piegare l’avversario senza combattere, sfruttando conoscenza, tempi e asimmetrie.',
    methodApproach:
      'Trattato strategico sintetico basato su calcolo lucido del terreno, psicologia e adattabilità fluida.',
  },
  sofocle: {
    coreThesis:
      'La grandezza tragica dell’uomo emerge quando la coscienza morale e le leggi non scritte sfidano il potere cieco.',
    methodApproach:
      'Drammaturgia classica fondata su ironia tragica, dialoghi serrati e rovesciamento del destino.',
  },
  tucidide: {
    coreThesis:
      'La politica e la guerra non obbediscono agli dèi ma a tre motori costanti della natura umana: paura, onore e interesse.',
    methodApproach:
      'Storiografia critica e documentaria che verifica i testimoni e ricostruisce i discorsi strategici.',
  },
  socrate: {
    coreThesis:
      'La virtù coincide con la conoscenza di sé e una vita senza esame critico non è degna di essere vissuta.',
    methodApproach:
      'Dialogo orale maieutico e ironia che smontano le false certezze attraverso domande stringenti.',
  },
  platone: {
    coreThesis:
      'La verità stabile non abita le apparenze sensibili ma il mondo immutabile delle Idee e del Bene assoluto.',
    methodApproach:
      'Dialoghi filosofici e grandi miti allegorici (come la Caverna) per guidare l’anima dalla doxa alla conoscenza.',
  },
  aristotele: {
    coreThesis:
      'La conoscenza parte dal mondo concreto e la felicità (eudaimonia) nasce dall’esercizio pratico della virtù come giusto mezzo.',
    methodApproach:
      'Classificazione sistematica, logica sillogistica e osservazione empirica di natura, etica e costituzioni.',
  },
  diogene: {
    coreThesis:
      'La libertà autentica richiede l’autarchia radicale e il rifiuto di lusso, ipocrisie sociali e bisogni artificiali.',
    methodApproach:
      'Provocazione vivente, satira tagliente ed esempio personale vissuto in strada senza proprietà.',
  },
  epicuro: {
    coreThesis:
      'La felicità è assenza di dolore fisico e di turbamento mentale, raggiungibile con amicizia, misura e liberazione dalle paure.',
    methodApproach:
      'Filosofia terapeutica del "Quadrifarmaco" esposta in lettere limpide e massime essenziali.',
  },
  cicerone: {
    coreThesis:
      'La libertà repubblicana si regge sullo stato di diritto e sull’unione indissolubile tra l’utile civile e l’onesto morale.',
    methodApproach:
      'Orazione forense, trattato filosofico e dialogo eclettico che fondono retorica latina e sapienza greca.',
  },
  'giulio-cesare': {
    coreThesis:
      'La rapidità di decisione, la clemenza calcolata e il controllo diretto della narrazione decidono le sorti della storia politica.',
    methodApproach:
      'Commentari militari in terza persona dallo stile asciutto e incisivo, strumento insieme storico e propagandistico.',
  },
  lucrezio: {
    coreThesis:
      'L’universo è composto da atomi e vuoto retti da leggi naturali, e comprenderlo libera gli uomini dal terrore della morte e degli dèi.',
    methodApproach:
      'Poema filosofico-scientifico che riveste la fisica atomista epicurea con la potenza persuasiva del verso latino.',
  },
  virgilio: {
    coreThesis:
      'La civiltà nasce dalla pietas: subordinare la propria sofferenza a una missione collettiva senza dimenticare la pietà per i vinti.',
    methodApproach:
      'Epica elegiaca di perfezione formale che trasforma il mito troiano in coscienza storica di Roma.',
  },
  orazio: {
    coreThesis:
      'La saggezza sta nella misura (aurea mediocritas) e nel cogliere lucidamente il presente senza farsi schiacciare dall’ambizione.',
    methodApproach:
      'Lirica cesellata, satira garbata ed epistole morali giocate su ironia e precisione verbale.',
  },
  ovidio: {
    coreThesis:
      'Nulla nel cosmo è fisso o eterno: identità, passioni e poteri sono sottoposti a una metamorfosi inarrestabile.',
    methodApproach:
      'Narrazione mitologica brillante, fluida e teatrale che intreccia centinaia di storie in un unico flusso.',
  },
  seneca: {
    coreThesis:
      'Il tempo è l’unico bene davvero nostro e la fortezza stoica permette di restare liberi anche nel cuore della tempesta politica.',
    methodApproach:
      'Lettere morali e dialoghi dallo stile epigrammatico, pensati come esercizi spirituali quotidiani.',
  },
  epitteto: {
    coreThesis:
      'La serenità nasce dal separare con rigore assoluto ciò che dipende dalla nostra volontà da ciò che non dipende da noi.',
    methodApproach:
      'Insegnamento orale schietto e precetti pratici diretti, privi di ornamenti retorici.',
  },
  'marco-aurelio': {
    coreThesis:
      'Chi governa deve servire il bene comune della cosmopoli trasformando ogni ostacolo in esercizio di rettitudine e calma.',
    methodApproach:
      'Diario stoico privato scritto per sé stesso come disciplina quotidiana di autoesame.',
  },
  ipazia: {
    coreThesis:
      'L’indagine matematica e filosofica libera è un diritto universale che supera barriere religiose e settarie.',
    methodApproach:
      'Commento rigoroso ai classici della geometria e dell’astronomia unito a insegnamento dialogico aperto.',
  },
  agostino: {
    coreThesis:
      'La verità abita nell’interiorità della coscienza e il tempo è distensione dell’anima tra memoria, attenzione e attesa.',
    methodApproach:
      'Confessione autobiografica e speculazione teologica che fondono platonismo ed esperienza spirituale.',
  },
  boezio: {
    coreThesis:
      'La felicità vera non dipende dalla volubile Ruota della Fortuna ma dall’equilibrio razionale e morale dell’animo.',
    methodApproach:
      'Prosimetro allegorico che alterna ragionamento logico e poesia consolatoria.',
  },
  'tristano-e-isotta': {
    coreThesis:
      'L’amore assoluto sfida ogni convenzione sociale e politica, legando inseparabilmente passione e destino tragico.',
    methodApproach:
      'Romanzo cortese medievale costruito su simboli, prove cavalleresche e conflitto tra onore e desiderio.',
  },
  'dante-alighieri': {
    coreThesis:
      'Ogni essere umano è moralmente libero e responsabile, chiamato a un cammino dalla selva dell’errore verso giustizia e conoscenza.',
    methodApproach:
      'Architettura poetica enciclopedica in terzine che intreccia teologia, storia viva, invettiva politica e realismo.',
  },
  petrarca: {
    coreThesis:
      'L’io moderno è un campo di tensione perenne tra il desiderio della bellezza terrena e la ricerca di pace interiore.',
    methodApproach:
      'Lirica di scavo psicologico, filologia umanistica ed epistole in dialogo costante con gli antichi.',
  },
  boccaccio: {
    coreThesis:
      'Di fronte al caos della Fortuna e della peste, l’ingegno, la parola pronta e la solidarietà umana ricostruiscono il mondo.',
    methodApproach:
      'Narrativa laica e corale di novelle incorniciate che ritraggono con ironia tutte le classi sociali.',
  },
  'leonardo-da-vinci': {
    coreThesis:
      'La vera sapienza nasce dall’esperienza diretta e dall’osservazione anatomica e meccanica delle leggi della natura.',
    methodApproach:
      'Indagine visiva e sperimentale attraverso taccuini, disegni tecnici e pittura intesa come scienza.',
  },
  erasmo: {
    coreThesis:
      'Solo educazione critica, pace e tolleranza possono salvare l’Europa dai dogmatismi religiosi e dalla follia della guerra.',
    methodApproach:
      'Satira umanistica raffinata e filologia biblica armate di ironia tagliente contro ogni fanatismo.',
  },
  machiavelli: {
    coreThesis:
      'La politica segue una logica autonoma di rapporti di forza («verità effettuale») distinta dalla morale privata.',
    methodApproach:
      'Analisi realistica della storia romana e dell’esperienza diplomatica contemporanea senza veli idealistici.',
  },
  michelangelo: {
    coreThesis:
      'L’arte libera la forma ideale già prigioniera nella materia, esprimendo la tensione drammatica dello spirito umano.',
    methodApproach:
      'Scultura per forza di levare, pittura monumentale e lirica neoplatonica di aspra intensità.',
  },
  cervantes: {
    coreThesis:
      'L’identità umana nasce dall’attrito continuo e vitale tra il sogno dell’ideale (Don Chisciotte) e il buon senso del reale (Sancho).',
    methodApproach:
      'Romanzo polifonico e metanarrativo giocato su parodia, empatia e molteplicità di prospettive.',
  },
  'giordano-bruno': {
    coreThesis:
      'L’universo è infinito, popolato da innumerevoli mondi, e il divino vive immanente dentro tutta la natura.',
    methodApproach:
      'Dialoghi filosofici vulcanici e immaginazione cosmologica in rottura frontale con l’autorità aristotelica.',
  },
  shakespeare: {
    coreThesis:
      'L’animo umano è un abisso di ambizione, dubbio, amore e follia in cui nessuna certezza politica o morale resta intatta.',
    methodApproach:
      'Teatro elisabettiano di straordinaria polifonia psicologica, capace di fondere tragico, comico e poesia.',
  },
  galileo: {
    coreThesis:
      'Il libro della natura è scritto in lingua matematica e la scienza risponde solo all’esperienza e alla dimostrazione, non all’autorità.',
    methodApproach:
      'Metodo sperimentale ipotetico-deduttivo, osservazione telescopica e dialoghi divulgativi in volgare limpido.',
  },
  hobbes: {
    coreThesis:
      'Senza un patto sociale che istituisca un’autorità sovrana forte (il Leviatano), gli uomini precipitano nella guerra di tutti contro tutti.',
    methodApproach:
      'Filosofia politica deduttiva e materialista costruita sul modello rigoroso della geometria.',
  },
  cartesio: {
    coreThesis:
      'Il dubbio metodico rivela nel soggetto pensante («Cogito, ergo sum») il fondamento indubitabile di ogni scienza razionale.',
    methodApproach:
      'Razionalismo analitico fondato su evidenza, scomposizione dei problemi e unificazione di algebra e geometria.',
  },
  pascal: {
    coreThesis:
      'L’uomo è una «canna che pensa» sospesa tra due infiniti, la cui inquietudine non si placa con la sola ragione calcolante.',
    methodApproach:
      'Frammenti fulminanti che uniscono rigore matematico, psicologia del "divertissement" e paradosso esistenziale.',
  },
  spinoza: {
    coreThesis:
      'Dio e Natura coincidono (Deus sive Natura) e la libertà politica e interiore nasce dal comprendere le passioni con la ragione.',
    methodApproach:
      'Dimostrazione etica per definizioni, assiomi e teoremi in ordine geometrico rigoroso.',
  },
  'john-locke': {
    coreThesis:
      'Vita, libertà e proprietà sono diritti naturali inalienabili: lo Stato è legittimo solo finché rispetta il consenso dei cittadini.',
    methodApproach:
      'Empirismo filosofico e trattatistica costituzionale ancorati all’esperienza e alla tolleranza civile.',
  },
  'isaac-newton': {
    coreThesis:
      'Le stesse leggi matematiche universali governano tanto la caduta di un corpo sulla Terra quanto il moto dei pianeti nel cosmo.',
    methodApproach:
      'Fisica matematica assiomatica, calcolo infinitesimale ed esperimenti ottici controllati («Hypotheses non fingo»).',
  },
  montesquieu: {
    coreThesis:
      'La libertà politica sopravvive solo quando i poteri dello Stato sono separati e si frenano reciprocamente.',
    methodApproach:
      'Analisi comparata delle leggi, delle istituzioni e dei costumi dei popoli unita a satira illuminista.',
  },
  voltaire: {
    coreThesis:
      'Tolleranza, libertà di pensiero e uso critico della ragione sono le uniche difese reali contro fanatismo e ingiustizia.',
    methodApproach:
      'Satira fulminante, racconti filosofici e battaglie pubbliche di opinione in prosa cristallina.',
  },
  rousseau: {
    coreThesis:
      'La società diseguale corrompe l’uomo naturale; la libertà autentica si riconquista solo con la sovranità popolare del Contratto Sociale.',
    methodApproach:
      'Critica appassionata della civiltà, teoria democratica ed educazione centrata sull’autenticità del sentimento.',
  },
  'adam-smith': {
    coreThesis:
      'Divisione del lavoro, libero scambio e regole giuste trasformano l’iniziativa individuale in prosperità collettiva.',
    methodApproach:
      'Osservazione empirica dell’economia reale intrecciata all’analisi filosofica dei sentimenti morali.',
  },
  kant: {
    coreThesis:
      'La ragione umana struttura l’esperienza entro limiti precisi e fonda un’etica autonoma basata sulla dignità universale di ogni persona.',
    methodApproach:
      'Criticismo trascendentale sistematico e rigorosa distinzione tra fenomeno, dovere morale e diritto cosmopolitico.',
  },
  goethe: {
    coreThesis:
      'La pienezza umana consiste nella tensione inesauribile verso conoscenza, esperienza viva e armonia con la natura.',
    methodApproach:
      'Sintesi poetica, teatrale e naturalistica che unisce passione romantica e disciplina classica.',
  },
  manzoni: {
    coreThesis:
      'La storia non appartiene solo ai potenti ma agli umili, la cui coscienza morale resiste all’arroganza del potere e all’ingiustizia.',
    methodApproach:
      'Romanzo storico documentato, ironia finissima e ricerca di una lingua viva comprensibile all’intera nazione.',
  },
  schopenhauer: {
    coreThesis:
      'Dietro le apparenze agisce una Volontà cieca che fa oscillare la vita tra dolore e noia, placabile solo con arte, compassione e distacco.',
    methodApproach:
      'Filosofia disincantata e incisiva che fonde il criticismo di Kant con la sapienza orientale delle Upanishad.',
  },
  'mary-shelley': {
    coreThesis:
      'Il progresso tecnico privo di empatia e responsabilità morale verso le proprie creazioni genera alienazione e tragedia.',
    methodApproach:
      'Narrazione gotica e fantascientifica a voci incrociate che trasforma il mito di Prometeo in etica moderna.',
  },
  leopardi: {
    coreThesis:
      'La Natura è indifferente alla felicità umana, ma proprio questa lucidità chiama gli uomini alla solidarietà fraterna («social catena»).',
    methodApproach:
      'Lirica altissima unita a dialoghi satirici e frammenti filosofici di rigore filologico impietoso.',
  },
  'victor-hugo': {
    coreThesis:
      'Istruzione, giustizia sociale e riscatto morale degli ultimi sono più forti di qualsiasi tirannia o pena crudele.',
    methodApproach:
      'Epopea romantica monumentale e impegno civile militante in difesa dei diritti umani.',
  },
  darwin: {
    coreThesis:
      'Tutte le specie viventi, compreso l’uomo, derivano da antenati comuni attraverso variazione ereditaria e selezione naturale.',
    methodApproach:
      'Accumulo paziente di osservazioni sul campo, comparazione biologica e argomentazione empirica verificabile.',
  },
  kierkegaard: {
    coreThesis:
      'La verità esistenziale non è un sistema astratto ma la scelta drammatica e solitaria del Singolo davanti alla libertà.',
    methodApproach:
      'Scrittura indiretta tramite pseudonimi in dialogo polemico e scavo psicologico sull’angoscia.',
  },
  marx: {
    coreThesis:
      'La storia è mossa dai rapporti materiali di produzione e dal conflitto di classe, che vanno compresi per trasformare la società.',
    methodApproach:
      'Materialismo storico e critica sistematica dell’economia politica capitalistica.',
  },
  dostoevskij: {
    coreThesis:
      'Senza responsabilità morale e compassione verso l’altro, la libertà assoluta e l’orgoglio razionale sprofondano nell’autodistruzione.',
    methodApproach:
      'Romanzo polifonico in cui idee estreme e coscienze tormentate si scontrano senza alcun filtro rassicurante.',
  },
  flaubert: {
    coreThesis:
      'Il conformismo borghese e i sogni romantici di seconda mano svuotano l’esistenza, rivelando la miseria delle illusioni.',
    methodApproach:
      'Impersonalità rigorosa del narratore, discorso indiretto libero e ricerca ossessiva della parola esatta.',
  },
  baudelaire: {
    coreThesis:
      'Nella metropoli moderna la bellezza nasce dallo scontro tra lo Spleen quotidiano e le corrispondenze segrete dell’immaginazione.',
    methodApproach:
      'Poesia simbolista fondata su analogie, sinestesie e sguardo disincantato da flâneur urbano.',
  },
  tolstoj: {
    coreThesis:
      'La storia è fatta dal movimento collettivo di milioni di vite umili e la vera riforma del mondo comincia dalla nonviolenza interiore.',
    methodApproach:
      'Affresco epico-psicologico di straordinaria precisione morale unito a radicale critica etica della violenza.',
  },
  zola: {
    coreThesis:
      'Ambiente sociale ed eredità determinano il destino degli individui, ma la denuncia veritiera può innescare il progresso civile.',
    methodApproach:
      'Romanzo naturalista documentato dal vivo come un’inchiesta scientifica e giornalistica.',
  },
  verga: {
    coreThesis:
      'La fiumana del progresso travolge chiunque cerchi di migliorare la propria condizione sociale, trasformando gli uomini in "vinti".',
    methodApproach:
      'Eclissi dell’autore, regressione nel coro popolare siciliano e straniamento senza retorica consolatoria.',
  },
  nietzsche: {
    coreThesis:
      'I valori morali tradizionali sono costruzioni storiche decadenti: occorre superarli dicendo sì alla vita tragica (amor fati).',
    methodApproach:
      'Genealogia critica, aforismi dinamitardi e prosa poetico-filosofica che colpisce gli idoli col martello.',
  },
  'oscar-wilde': {
    coreThesis:
      'L’arte e l’ironia smascherano l’ipocrisia del perbenismo borghese, ma l’estetismo privo di coscienza divora sé stesso.',
    methodApproach:
      'Commedia brillante, paradossi fulminanti e parabola gotica sul doppio morale.',
  },
  pascoli: {
    coreThesis:
      'Solo lo sguardo meravigliato del «Fanciullino» interiore coglie il mistero nascosto dietro le piccole cose e il dolore del mondo.',
    methodApproach:
      'Fonosimbolismo, onomatopee, frammentazione sintattica e analogie intime radicate nella natura.',
  },
  freud: {
    coreThesis:
      'La coscienza razionale non è padrona in casa propria: desideri rimossi, sogni e conflitti inconsci guidano la psiche umana.',
    methodApproach:
      'Psicoanalisi clinica basata su libere associazioni, interpretazione dei sogni e analisi dei lapsus.',
  },
  svevo: {
    coreThesis:
      'L’uomo moderno è un "inetto" diviso tra autoinganno e lucidità, più adattabile e umano dei presunti "sani" borghesi.',
    methodApproach:
      'Romanzo psicoanalitico ironico con narratore inattendibile e struttura tematica a tempo misto.',
  },
  dannunzio: {
    coreThesis:
      'La vita stessa deve essere scolpita come un’opera d’arte eroica e sensuale, fusa con l’energia dionisiaca della natura.',
    methodApproach:
      'Estetismo prezioso, virtuosismo musicale della parola e panismo sensoriale.',
  },
  pirandello: {
    coreThesis:
      'L’identità unitaria è un’illusione: la società imprigiona il flusso vivo dell’esistenza in maschere rigide e paradossali.',
    methodApproach:
      'Umorismo come «sentimento del contrario», relativismo prospettico e rivoluzione metateatrale.',
  },
  marinetti: {
    coreThesis:
      'L’arte deve rompere violentemente col passato museale per celebrare velocità, macchina ed energia della modernità industriale.',
    methodApproach:
      'Manifesti provocatori, parole in libertà, rivoluzione tipografica e performance d’avanguardia.',
  },
  einstein: {
    coreThesis:
      'Spazio, tempo, massa ed energia formano un unico tessuto dinamico e curvo, guidato da principi di simmetria universale.',
    methodApproach:
      'Esperimenti mentali (Gedankenexperimente), geometria dello spaziotempo e ricerca di eleganza teorica.',
  },
  kafka: {
    coreThesis:
      'L’individuo contemporaneo è schiacciato da autorità invisibili, burocrazie assurde e sensi di colpa senza processo né spiegazione.',
    methodApproach:
      'Prosa cristallina e burocratica che racconta eventi assurdi e onirici come normalità quotidiana.',
  },
  ungaretti: {
    coreThesis:
      'Proprio nell’abisso della guerra e della precarietà la parola poetica essenziale riscopre l’attaccamento luminoso alla vita.',
    methodApproach:
      'Scavo verticale nella parola isolata, versi brevissimi, spazi bianchi e analogie folgoranti.',
  },
  gramsci: {
    coreThesis:
      'Il potere politico stabile non si regge solo sulla forza ma sull’egemonia culturale, sull’istruzione e contro l’indifferenza.',
    methodApproach:
      'Analisi storico-politica critica elaborata in quaderni di studio e giornalismo militante.',
  },
  orwell: {
    coreThesis:
      'I regimi totalitari distruggono la libertà corrompendo linguaggio, memoria e verità oggettiva («due più due fa quattro»).',
    methodApproach:
      'Prosa limpida da cronista, satira politica e romanzo distopico fondati sull’esperienza diretta.',
  },
  arendt: {
    coreThesis:
      'Il male totalitario prolifera quando l’obbedienza burocratica spegne la capacità autonoma di pensare e giudicare.',
    methodApproach:
      'Fenomenologia politica e reportage critico radicati nella difesa della pluralità e dello spazio pubblico.',
  },
  'simone-weil': {
    coreThesis:
      'La forza disumanizza chi la subisce e chi la esercita; solo l’attenzione pura e il radicamento civile salvano la dignità umana.',
    methodApproach:
      'Riflessione filosofica radicale verificata in prima persona nel lavoro operaio e nell’impegno etico.',
  },
  cioran: {
    coreThesis:
      'Ogni fanatismo nasce dall’eccesso di certezze: solo la lucidità scettica e l’ironia salvano dall’idolatria delle ideologie.',
    methodApproach:
      'Aforismi brevi, musicali e taglienti costruiti sul paradosso e sul disincanto.',
  },
  camus: {
    coreThesis:
      'Il mondo non offre un senso precostituito (l’Assurdo), ma la risposta degna non è la resa bensì la rivolta lucida e solidale.',
    methodApproach:
      'Saggistica filosofica limpida e narrativa esistenziale solare, ostile a ogni dogma ideologico.',
  },
  'aldo-moro': {
    coreThesis:
      'La democrazia complessa sopravvive attraverso il dialogo paziente, la mediazione istituzionale e il senso del dovere civile.',
    methodApproach:
      'Cultura giuridica costituzionale e strategia politica di inclusione progressiva delle forze sociali.',
  },
  feynman: {
    coreThesis:
      'La scienza è onestà intellettuale radicale: conta solo l’accordo con l’esperimento, mai il prestigio dell’autorità.',
    methodApproach:
      'Intuizione fisica visuale (diagrammi), dubbio gioioso e divulgazione capace di spiegare il complesso con semplicità.',
  },
  'primo-levi': {
    coreThesis:
      'La memoria sobria e razionale della Shoah è un dovere universale perché ciò che è accaduto può sempre ritornare.',
    methodApproach:
      'Testimonianza limpida e analitica modellata sul rigore linguistico e sull’etica del chimico.',
  },
  pasolini: {
    coreThesis:
      'Il consumismo mediatico omologa le coscienze e distrugge le culture popolari più a fondo di qualunque dittatura tradizionale.',
    methodApproach:
      'Saggistica corsara polemica, poesia civile e cinema radicalmente critici verso ogni conformismo.',
  },
  'umberto-eco': {
    coreThesis:
      'La cultura è una rete infinita di segni da interrogare con ironia e spirito critico per resistere a fanatismo e credulità.',
    methodApproach:
      'Semiotica, erudizione enciclopedica e narrativa giallo-storica accessibile a più livelli di lettura.',
  },
  'bettino-craxi': {
    coreThesis:
      'L’autonomia della politica e la decisione rapida sono decisive, ma la crisi strutturale del sistema dei partiti richiede responsabilità collettiva.',
    methodApproach:
      'Pragmatismo politico decisionista e oratoria parlamentare frontale.',
  },
  'giovanni-falcone': {
    coreThesis:
      'La mafia è un fenomeno umano che ha un inizio e avrà una fine se combattuta con metodo, istituzioni e tracciamento finanziario.',
    methodApproach:
      'Indagine sistematica "follow the money", coordinamento investigativo e rigore giuridico incrollabile.',
  },
};
