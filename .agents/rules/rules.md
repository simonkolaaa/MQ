---
trigger: always_on
description: Wiki Agents: ER/SQL, Python, Flask, Bot Telegram + Docker, React PWA, Astro, Sito Statico Completo (Cristian Uva), Responsive Mobile/Tablet, GDPR/Cookie UE, Sicurezza Web/DNS, README Federico Di Luca, Awwwards UI, GitHub Pages / Vercel / Cloudflare.
---

# 📚 Wiki e Regola di Sviluppo per Agents

Questa è la tua **Wiki di riferimento autonoma** per lavorare con me su qualsiasi progetto (anche in un workspace nuovo senza le cartelle dei miei vecchi progetti).
Contiene i miei appunti delle superiori, tutti gli scheletri dei progetti dei miei professori (**Angelo Galanti** e **Federico Di Luca**), lo stile obbligatorio per i `README.md`, il design frontend (**stile Awwwards**) e il deploy (**GitHub Pages**, **Vercel**, **Docker**).

> [!IMPORTANT]
> **Come usare questa Wiki**:
> 1. **Linguaggio Comune**: Usa queste definizioni, tabelle e scheletri come base perché riflettono come ragiono e programmo.
> 2. **Wiki, non gabbia rigida**: Segui questi prototipi quando calzano, oppure **ibridali, rimodellali o proponi architetture migliori** spiegandomi il *perché*.
> 3. **`README.md` Sempre Aggiornato**: **Aggiorna il `README.md` ad ogni modifica del progetto** seguendo lo stile del Prof. Federico Di Luca (Sezione 5).

---

## 1. Stack Tecnologico e Deploy

* **Core**: **Python** (OOP, `@dataclass`, type hints, CLI, `requests`, `python-telegram-bot`, `asyncio`, `pytest`, `ruff` per lint/format PEP 8), **Flask** (Application Factory, Blueprints, Repository Pattern, sessioni, cookie tecnici, `werkzeug.security`, `gunicorn` WSGI in produzione), **HTML5 + Jinja2** (`base.html`, partial `_*.html`, `flash`, `g.user`), **JavaScript** (DOM, animazioni, `fetch`).
* **Complementari**: **CSS / Tailwind** (Flexbox, Grid, Bento Grid, variabili CSS), **React + TS + Vite** (SPA/PWA Local-First con `Vitest`), **Astro** (siti statici), **SQL** (SQLite, Postgres, MariaDB, `schema.sql`, migrazioni, `JOIN`, `LEFT JOIN`, `GROUP BY`, `HAVING`), **Rust**, **JSON / Markdown / Mermaid** (API REST, `README.md`, ADR in `docs/decisions/`, C4/UML/ER), **Docker & Bot Telegram** (`Dockerfile`, `docker-compose.yml`, `.env`).
* **Deploy**:
  1. **GitHub Pages**: Siti statici (HTML/JS, Astro), build React/TS (Vite) o siti Flask "congelati" in HTML/JSON statico (`build_site.py`). Cura percorsi relativi, `public/CNAME`, `404.html` e `.github/workflows/deploy.yml`.
  2. **Vercel**: Frontend React/TS, API serverless o Flask (`requirements.txt`, `app = create_app()`, `vercel.json`). Filesystem *effimero/read-only*: per persistenza in produzione proponi un DB cloud (Postgres/Supabase/Turso) mantenendo SQLite in locale.
  3. **Docker**: Servizi in background (**Telegram Bot**, scraper, worker, DB) o app Flask con server WSGI (`gunicorn run:app` — mai usare `python run.py` in produzione), con `Dockerfile` + `docker-compose.yml` + `.env` e volumi persistenti.
  4. **Cloudflare (DNS / Pages)**: DNS gratuito davanti a un dominio personalizzato (es. registrato su Porkbun) per DDoS, WAF base, DNSSEC, HTTPS/HSTS, Email Routing e header HTTP di sicurezza tramite `_headers` (utile anche davanti a GitHub Pages).

---

## 2. Stile Frontend: Web Design "Awwwards-Inspired", Responsive, Normativa UE e Sicurezza

Il frontend **non deve mai sembrare un esercizio scolastico spoglio**, ma avere un design professionale ispirato ad **Awwwards**:
1. **Tipografia Editoriale**: Font moderni (*Syne*, *Space Grotesk*, *Plus Jakarta Sans*, *Instrument Serif*, *Manrope* per titoli; *Inter*, *DM Sans* per corpo; *JetBrains Mono* per dati/badge), **sempre self-hosted** (`.woff2` locali con `font-display: swap` o pacchetti npm locali, evitando richieste dirette a CDN/Google Fonts per conformità GDPR). Titoli fluidi con `clamp()` e tracking `-0.03em`.
2. **Palette e Superfici**: Niente colori default grezzi. Usa variabili CSS semantiche con supporto tema **`system / light / dark`** applicato tramite script inline anti-flash nel `<head>` (salvato in `localStorage` solo come preferenza tecnica).
3. **Layout e Motion**: **Bento Grids**, spaziature generose, micro-interazioni fluide e stati `hover`/`focus-visible` curati. Rispetta sempre `@media (prefers-reduced-motion: reduce)` e cura l'accessibilità da tastiera (`skip-nav`, ordine di focus logico, attributi ARIA e `role` corretti).

### 2.1 Responsive Design Obbligatorio (Telefoni e Tablet)
Ogni sito o web app deve essere progettato **Mobile & Tablet First** e risultare perfettamente navigabile su smartphone, tablet (portrait e landscape) e desktop:
* **Viewport & Tastiera Mobile**: usa `<meta name="viewport" content="width=device-width, initial-scale=1.0, interactive-widget=resizes-content">`, `input` / `select` / `textarea` con `font-size >= 16px` (evita lo zoom automatico su iOS), attributi `autocomplete` e `inputmode` adeguati, e rispetta le `env(safe-area-inset-*)` per notch e barre di sistema.
* **Layout Fluido e Zero Overflow Orizzontale**: definisci breakpoint chiari (mobile `<640px`, tablet `640–1024px`, desktop `>1024px`), imposta `overflow-x: clip`, griglie adattive (`repeat(auto-fit, minmax(min(280px, 100%), 1fr))`), tipografia fluida con `clamp()`, e avvolgi sempre le tabelle in contenitori scrollabili (`overflow-x: auto`) oppure trasformale in card su schermi piccoli.
* **Usabilità Touch & Navigazione**: garantisci aree cliccabili (touch target) minime `44×44px` con spazio comodo tra i pulsanti; navbar compatta con menu **hamburger / drawer accessibile** su mobile e tablet (`aria-controls`, `aria-expanded`, chiusura con `Esc` e click esterno); modali e `<dialog>` adattati al viewport senza bloccare lo scroll interno.
* **Media & Performance Mobile**: immagini responsive con `<picture>`, `srcset`/`sizes`, formato `.webp`, attributi `width`/`height` espliciti (zero CLS), `loading="lazy"` sotto la piega e `fetchpriority="high"` solo sull'immagine hero.

### 2.2 Normativa Europea Obbligatoria (GDPR, Cookie / ePrivacy & AI Act)
Per restare conformi al GDPR e alle Linee Guida del Garante Privacy / EDPB senza appesantire inutilmente il progetto, segui sempre un **approccio ordinato a 2 livelli**:
* **Livello 1 — Default Pulito (solo cookie/storage tecnici, consigliato per semplicità)**: nessun tracker esterno, font e librerie **self-hosted** (`.woff2` e `vendor/` locali), solo cookie/storage tecnici (sessione login, tema, lingua). In questo caso **non serve un banner invasivo**: bastano `Privacy Policy` e `Cookie Policy` raggiungibili dal footer che dichiarano esplicitamente l'assenza di cookie di profilazione e di terze parti.
* **Livello 2 — Cookie Banner Completo (obbligatorio se ci sono analytics, marketing, embed terzi o funzioni facoltative)**:
  - **Blocco preventivo (Opt-in)**: nessuno script analitico, di marketing o embed terzo (YouTube, Maps, ecc.) viene caricato prima del consenso esplicito.
  - **Scelta equa (zero dark pattern)**: 3 pulsanti di pari visibilità e peso — **Accetta Tutti**, **Solo Necessari**, **Personalizza**.
  - **Pannello granulare + versionamento**: toggle separati per categoria (`Necessari` sempre attivi/`disabled`, `Analitici`, `Funzionali/Marketing`), salvataggio in `localStorage` con `version` (`POLICY_VERSION`) e scadenza (`6–12 mesi`), evento custom `cookie-consent-updated` per attivare o disattivare i moduli dinamicamente.
  - **Revoca sempre accessibile**: link **Gestisci preferenze cookie** sempre visibile nel footer (e opzionalmente nella navbar).
* **Form, Account & Pagine Legali**:
  - Ogni form che raccoglie dati personali deve avere una checkbox privacy **non pre-spuntata** (`autocomplete="off"`) con link a `privacy-policy.html` (e `terms.html` se presenti servizi/ordini). Eventuali consensi marketing o trasferimenti a servizi terzi (es. Google Calendar) vanno in **checkbox separate e specifiche**.
  - Pagine legali minime: **Privacy Policy**, **Cookie Policy** (e **Termini e Condizioni** per servizi/vendite).
  - Se il sito prevede account utente: fornisci sempre una funzione self-service di cancellazione account (`Elimina account` / `/cancellami`) e informazioni chiare sui diritti GDPR.
  - **Footer legale UE/Italia**: dati del titolare, contatti email, link alle policy e gestione cookie (più P.IVA, sede e regime fiscale se il sito è commerciale o professionale).
* **Trasparenza AI (EU AI Act)**: se il sito integra un chatbot o assistente AI, etichettalo esplicitamente come AI nell'interfaccia (es. *"AI Assistant"*) e offri sempre un canale diretto per parlare con una persona.

### 2.3 Sicurezza Web, Dominio & Protezione Applicativa
Ogni sito esposto online (specialmente su dominio personalizzato) deve applicare difese solide sia a livello di **infrastruttura/DNS** sia nel **codice**:
* **Dominio, DNS & HTTPS**:
  - **Account Registrar protetto** (es. Porkbun): attiva sempre **2FA con app authenticator**, **WHOIS Privacy** e **Domain / Transfer Lock**.
  - **HTTPS obbligatorio + HSTS**: redirect automatico `http → https`, coerenza `www` / dominio root e header `Strict-Transport-Security: max-age=31536000; includeSubDomains`.
  - **Cloudflare Free davanti al dominio** (consigliato soprattutto con GitHub Pages o VPS): fornisce gratuitamente protezione **DDoS**, **WAF base**, **DNSSEC**, rate limiting e iniezione di header HTTP custom.
  - **Protezione Email anti-spoofing (`SPF`, `DKIM`, `DMARC`)**: se il dominio **non** invia email, imposta `TXT @` → `v=spf1 -all` e `TXT _dmarc` → `v=DMARC1; p=reject;`; se invia email, configura `SPF`, `DKIM` e `DMARC` del provider utilizzato.
* **Header HTTP di Sicurezza (per tutti i siti web — Vercel `vercel.json`, Cloudflare `_headers` o Flask `@app.after_request`)**:
  - Imposta sempre **`Content-Security-Policy`** (`default-src 'self'` elencando solo le origini autorizzate), **`X-Content-Type-Options: nosniff`**, **`X-Frame-Options: SAMEORIGIN`**, **`Referrer-Policy: strict-origin-when-cross-origin`** e **`Permissions-Policy`** (disabilitando `camera`, `microphone`, `geolocation`, `payment` se non servono).

```python
# Esempio Flask (@app.after_request) — gli stessi header vanno in _headers (Cloudflare Pages) o vercel.json (Vercel)
@app.after_request
def set_security_headers(resp):
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["X-Frame-Options"] = "SAMEORIGIN"
    resp.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    resp.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()"
    resp.headers["Content-Security-Policy"] = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"
    return resp
```

* **Sicurezza Frontend (Statico e Dinamico)**:
  - Mai usare `innerHTML`, `|safe` o `dangerouslySetInnerHTML` su input utente o dati esterni (usa `textContent` e l'auto-escaping di Jinja2 / React / Astro).
  - Asset e font **self-hosted**, `rel="noopener noreferrer"` su tutti i link `target="_blank"`, controlli periodici delle dipendenze (`npm audit`, `pip-audit`).
* **Sicurezza Backend & API (Python / Flask / Form / Auth)**:
  - **Segreti & Produzione**: `SECRET_KEY` casuale da `.env` (mai `"dev"` in produzione), `DEBUG=False` sempre in produzione; `.env`, chiavi API e database sempre in `.gitignore`.
  - **Sessioni & CSRF**: cookie di sessione con `SESSION_COOKIE_HTTPONLY=True`, `SESSION_COOKIE_SECURE=True`, `SESSION_COOKIE_SAMESITE="Lax"`; protezione **CSRF** su ogni form `POST` autenticato.
  - **SQL, Validazione & Autorizzazione**: solo query parametrizzate (`?`), validazione sempre anche lato server (mai solo HTML/JS), controllo autorizzazione lato server su ogni risorsa (`403`/`404`), messaggi di errore generici al login (anti user-enumeration).
  - **Anti-Abuso & Upload**: **rate limiting** su login, form contatti/preventivi e API, più campi **honeypot** nei form pubblici; per eventuali upload file imposta `MAX_CONTENT_LENGTH`, whitelist di estensioni/MIME e rinomina sicura (`secure_filename` / UUID).

---

## 3. Fase 1: Dall'Idea al Design + Appunti ER e SQL

Prima di scrivere codice, guidami nella progettazione visuale (**C4 Model**, **User Stories**, **Sequence Diagram**, UML, ER):

### 3.1 Equivalenze Mentali, Flusso Design-First e Metodo Grammaticale
* **Flusso Design-First**: parti dal **C4 Model** (*Livello 1 Context*: utenti e sistemi esterni; *Livello 2 Container*: Frontend, Backend, DB, API esterne), definisci **User Stories** (*"Come [Ruolo], voglio [Azione], per [Beneficio]"*) con **Criteri di Accettazione** verificabili (che guidano i test), e traccia **Diagrammi di Sequenza** (`sequenceDiagram` Mermaid) dove ogni freccia verso un oggetto individua il metodo da implementare.
* **Relazione** = **TABELLA** (SQL) = **Classe** (OOP) | **Colonne** = **Attributi** | **Righe (Record)** = **Oggetti / Istanze**
* **Dal testo al modello**: **Sostantivi** $\rightarrow$ Classi/Tabelle | **Caratteristiche** $\rightarrow$ Attributi/Colonne | **Verbi d'azione** $\rightarrow$ Metodi/Route/Repository | **Verbi di legame** $\rightarrow$ Relazioni (`IS-A` = Ereditarietà; `HAS-A` = Associazione).

```mermaid
flowchart LR
    V(["👤 Visitatore"]) --> UC1("Catalogo / Dettaglio") & UC2("Cerca e filtra") & UC3("Registrazione / Login")
    U(["🔐 Utente Autenticato"]) --> UC1 & UC2 & UC4("Crea / Modifica / Elimina") & UC5("Preferiti / Azioni")
```

### 3.2 Cardinalità ER e Regole di Traduzione in SQL
Simboli `erDiagram` Mermaid: `o` = **0** | `|` = **1** | `{` o `}` = **N** $\rightarrow$ `||` (**1:1**), `|{` (**1:N**), `o{` (**0:N**), `o|` (**0:1**).
1. **Entità $\rightarrow$ Tabella** con **PK (`PRIMARY KEY`)** univoca, `NOT NULL`, immutabile.
2. **Attributo $\rightarrow$ Colonna** con tipo (`INTEGER`, `TEXT`, `FLOAT`, `DATE`, `TIMESTAMP`) e vincoli (`NOT NULL`, `UNIQUE`, `DEFAULT`).
3. **Relazione 1:N (`|{` / `o{`) $\rightarrow$ Foreign Key (`FK`) sul lato "N"**: Aggiungi la PK del lato `1` come colonna `<entita>_id` (`FOREIGN KEY`) nella tabella del lato `N` (`CLASSE (1)--(N) STUDENTE` $\rightarrow$ `classe_id` in `STUDENTE`).
4. **Relazione N:N (`}|--|{`) $\rightarrow$ Tabella Intermedia**: Terza tabella con **due Foreign Key** verso le PK delle due entità.
5. **Ordine `DROP TABLE` in `schema.sql`**: **Sempre in ordine inverso** rispetto ai `CREATE TABLE` (prima le figlie con `FOREIGN KEY`, poi le principali).

### 3.3 Tabella Rapida: Dal Testo dell'Esercizio alla Query SQL

| Parola chiave / Obiettivo | Costrutto SQL | Esempio rapido |
| :--- | :--- | :--- |
| *"Elenca tutti..."* | `SELECT * FROM tabella` | `SELECT * FROM Studente ORDER BY Cognome ASC;` |
| *"Solo chi..."* (filtro righe) | `WHERE` (`=`, `>=`, `IN`, `LIKE`) | `WHERE Voto >= 28` o `WHERE Nome LIKE 'Mar%'` (`%`=0+, `_`=1 char) |
| *"Per ogni..."* (90% dei casi!) | `GROUP BY` + aggregazione | `SELECT Matricola, COUNT(*) FROM Esame GROUP BY Matricola;` |
| *"Almeno N..."* (filtro gruppi) | `GROUP BY ... HAVING` | `GROUP BY Matricola HAVING COUNT(*) >= 3;` |
| *"Quanti / Somma / Media / Max"* | `COUNT(*)`, `SUM()`, `AVG()`, `MAX()`, `MIN()` | `SELECT Corso, AVG(Voto) AS Media FROM Esame GROUP BY Corso;` |
| *"Con..."* (dati su 2+ tabelle) | `INNER JOIN ... ON PK = FK` | `FROM Studente S JOIN Esame E ON S.Matricola = E.Matricola` |
| *"Senza..."* (es. senza esami) | `LEFT JOIN ... WHERE FK IS NULL` | `FROM Studente S LEFT JOIN Esame E ON S.Matricola = E.Matricola WHERE E.ID IS NULL` |

---

## 4. Fase 2: Gli 8 Prototipi di Partenza (Scheletri Completi dei Progetti)

Scegliamo o combiniamo uno di questi **8 Archetipi**:
* **Prof. Angelo Galanti**: **A** (`blog_scolastico` Flask + Auth), **B** (`video-app` / `board-games-app` Flask 1:N Master-Detail), **C** (Script Python + SQLite + `@dataclass`).
* **Prof. Federico Di Luca**: **D** (`telegram-monitor` Bot Telegram + Monitor Asyncio in Docker), **E** (`school-feed-monitor` Ibrido Bot + Scraper SQLite + Flask + Static Export GitHub Pages), **F** (`profclick` / `vocabe` PWA Local-First React + TS + Vite), **G** (`federicodiluca.github.io` Sito/Portfolio statico in Astro).
* **Cristian Uva (`cristianuva.com`)**: **H** (`studio-showcase` Sito Vetrina / Studio Completo in HTML/CSS/Vanilla JS + API Python/Flask o Webhook, semplice, veloce e GDPR-by-design).

---

### 4.1 Schema e Struttura Flask Classica (Archetipi A e B — `blog_scolastico` & `video-app`)
```mermaid
flowchart LR
    Browser(["🌐 Browser"]) <-->|"GET / POST"| BP["app/main.py & app/auth.py<br/>(Blueprints + session + g.user)"]
    Run["run.py"] --> Init["app/__init__.py (create_app)"]
    BP -->|"Chiama"| Repo["app/repositories/*_repository.py<br/>(UNICO posto con SQL!)"]
    Repo -->|"get_db()"| DB["app/db.py (g.db + sqlite3.Row)"] <-->|"Query (?)"| SQLite[("instance/app.sqlite")]
```

```text
nome_progetto_flask/
|- .venv/ # Ambiente virtuale Python (in .gitignore)
|- instance/ # Cartella privata per DB SQLite locale e segreti (in .gitignore)
|  '- app.sqlite # File database SQLite generato da setup_db.py
|- app/ # Pacchetto Python principale dell'app
|  |- __init__.py # Application Factory: def create_app(), configura SECRET_KEY e DATABASE
|  |- db.py # Connessione SQLite in 'g' ("zaino temporaneo"), sqlite3.Row e close_db automatico
|  |- schema.sql # DDL SQL: DROP TABLE in ordine inverso + CREATE TABLE + INSERT di esempio
|  |- main.py # Blueprint principale: rotte pubbliche, viste Master-Detail e form CRUD
|  |- auth.py # Blueprint autenticazione (Archetipo A): register, login, logout e load_logged_in_user
|  |- repositories/ # Repository Pattern: UNICO posto dove si scrivono le query SQL!
|  |  |- __init__.py # Rende repositories un sottopacchetto importabile
|  |  '- <entita>_repository.py # Funzioni CRUD con '?' che ritornano dict o liste di dict
|  |- templates/ # Template Jinja2 (base.html, index.html, detail.html, form.html)
|  '- static/ # Foglio di stile style.css (design Awwwards) e main.js
|- setup_db.py # Script che esegue app/schema.sql e crea/resetta instance/app.sqlite
|- run.py # Entry point locale: importa create_app() e avvia il server Flask
'- README.md # Documentazione del progetto sempre aggiornata
```

```python
# app/__init__.py
import os, sqlite3
from flask import Flask, current_app, g

def create_app():
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(SECRET_KEY=os.environ.get("SECRET_KEY", "dev"), DATABASE=os.path.join(app.instance_path, "app.sqlite"))
    os.makedirs(app.instance_path, exist_ok=True)
    from . import db, main
    db.init_app(app); app.register_blueprint(main.bp) # Archetipo A: from . import auth; app.register_blueprint(auth.bp)
    return app

# app/db.py
def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"]); g.db.row_factory = sqlite3.Row
    return g.db

def close_db(e=None):
    db = g.pop("db", None)
    if db is not None: db.close()

def init_app(app): app.teardown_appcontext(close_db)

# setup_db.py (in run.py: from app import create_app; app = create_app(); app.run(debug=True))
os.makedirs("instance", exist_ok=True)
with sqlite3.connect(os.path.join("instance", "app.sqlite")) as conn, open("app/schema.sql", encoding="utf-8") as f:
    conn.executescript(f.read())
```

---

### 4.2 Regole Archetipo A (`blog_scolastico`), B (`board-games-app` / `video-app`) e C (SQLite `@dataclass`)
* **Archetipo A (`blog_scolastico` — Auth, Sessione e Autorizzazione)**:
  - **Doppia Vita Route**: `GET` mostra il form; `POST` valida `request.form`, salva col repository o mostra `flash(error)`.
  - **Sessione ("Il Braccialetto") e Hashing**: Login salva `session['user_id'] = user['id']`; `@bp.before_app_request` popola `g.user`. Password con `generate_password_hash` e `check_password_hash` (`werkzeug.security`).
  - **Autenticazione vs Autorizzazione**: Autenticazione (`if g.user is None: return redirect(url_for('auth.login'))`); Autorizzazione (`abort(404)` se non esiste, `abort(403)` se `post['author_id'] != g.user['id']`; delete solo in `POST`).
* **Archetipo B (`board-games-app` / `video-app` — Adattamento 1:N in 5 Mosse)**:
  1. **Mappatura `OLD -> NEW`**: Mappa tabelle, colonne e tipi (`schema.sql`, `request.form.get(..., type=int)` $\rightarrow$ `request.form[...]` in `main.py` e `<input type="...">` nei template).
  2. **`app/schema.sql`**: `DROP TABLE IF EXISTS [figlia];` poi `DROP TABLE IF EXISTS [padre];` $\rightarrow$ `CREATE TABLE` con `FOREIGN KEY` $\rightarrow$ `INSERT INTO` con 3-5 record di esempio.
  3. **Repository Padre (`[padre]_repository.py`)**: `get_all_...()` (`[dict(r) for r in rows]`), `get_..._by_id(id)` (`dict(row) if row else None`), `create_...(...)` (`db.commit(); return cur.lastrowid`).
  4. **Repository Figlio (`[figlio]_repository.py`)**: `get_[figli]_by_[padre](padre_id)` e `create_[figlio](padre_id, ...)`.
  5. **Le 4 Route in `app/main.py`**: `/` (lista padri), `/<padre>/<int:id>` (dettaglio padre + lista figli), `/create_<padre>`, e `/create_<figlio>` (in `GET` passa i padri per `<select name="padre_id">`; in `POST` salva e redirige al dettaglio del padre).
* **Archetipo C (Script Python + `@dataclass` + Persistenza SQLite o JSON + `pytest`)**:
  - Modella il dominio con `@dataclass` pure (zero I/O dentro le classi di dominio) e separa la persistenza in un Repository: **SQLite** (`get_connection()`, `create_tables()`, query `?`, transazioni `try / except / finally`, `commit` / `rollback`) oppure **JSON** (`Path`, `asdict`, `_da_dizionario` per salvataggi leggeri senza DB).
  - **Testing (`pytest`)**: imposta prima la **Matrice dei Casi di Prova** (*Happy Path*, *Edge Cases* sui confini `<` vs `<=`, *Corner Cases* come liste vuote, `0` o negativi) e isola sempre i test di persistenza con `@pytest.fixture` e `tmp_path` senza toccare i file reali.

---

### 4.3 Archetipo D (`telegram-monitor` — Bot Telegram + Monitor Asyncio in Docker)
Servizio Python in Docker che risponde ai comandi Telegram (solo nella chat autorizzata) ed esegue un loop di controllo in background (`asyncio`).

```text
nome-bot-monitor/
|- Dockerfile # Immagine python:3.12-slim, installa requirements.txt e avvia CMD ["python", "src/main.py"]
|- docker-compose.yml # Servizio con restart: always, env_file: .env e bind-mount volumi (./log e file stato JSON)
|- .example.env # Template variabili (TELEGRAM_TOKEN, CHAT_ID, POLLING_INTERVAL, LOG_RETENTION_DAYS)
|- .env # Segreti reali letti da Docker e python-dotenv (in .gitignore, mai committato!)
|- current_ip.json # File JSON di stato persistito tra riavvii (creato prima di docker compose up)
|- requirements.txt # Dipendenze produzione (python-telegram-bot, python-dotenv, requests, psutil)
|- requirements-dev.txt # Dipendenze test (pytest, pytest-asyncio)
|- pytest.ini # Configurazione pytest (pythonpath = src)
|- src/ # Codice sorgente del bot e del monitor
|  |- config.py # Carica .env, converte tipi (_get_int) ed espone validate() che blocca l'avvio se mancano segreti
|  |- bot.py # Handler comandi (/start, /ip, /log, /metrics) protetti dal decoratore @authorized_only
|  |- main.py # Entry point: chiama config.validate(), avvia il task asyncio in post_init e lancia run_polling()
|  '- utils.py # Funzioni pure: chiamate HTTP, lettura/scrittura JSON e log, metriche, truncate_message (4096 char)
'- tests/ # Unit test (test_bot.py, test_config.py, test_main.py, test_utils.py) isolati dalla rete
```

```python
# Pattern chiave in src/bot.py (@authorized_only) e src/main.py (task asyncio in post_init)
def authorized_only(func):
    @wraps(func)
    async def wrapper(update: Update, context: ContextTypes.DEFAULT_TYPE, *args, **kwargs):
        if not update.effective_chat or str(update.effective_chat.id) != str(config.CHAT_ID): return
        return await func(update, context, *args, **kwargs)
    return wrapper

async def post_init(application: Application) -> None:
    application.bot_data["monitor_task"] = asyncio.create_task(monitor_loop(application))
```
* **Nota Docker**: Crea sempre i file singoli montati come volume (`echo '{}' > current_ip.json`) *prima* di `docker compose up`, altrimenti Docker li crea come cartelle.

---

### 4.4 Archetipo E (`school-feed-monitor` — Ibrido: Bot Telegram + Scraper SQLite + Sito Flask + Static Export GitHub Pages)
Architettura **"3 pezzi, un solo codice"**: bot Telegram, sito configuratore zero-account (cookie tecnici + link `/start CODICE` `<64 char`) ed esportazione statica gratuita su GitHub Pages (`build_site.py`).

```mermaid
flowchart LR
    Fonti(["🌐 Fonti Esterne"]) -->|"1. Scraping"| Core["sfm/ (Nucleo + SQLite)<br/>db_*.py, matching.py"]
    Core -->|"2. Notifiche"| TG(["📱 Bot Telegram (main.py)"])
    Core -->|"3a. Locale"| Web["web/ (App Flask)"]
    Core -->|"3b. scripts/build_site.py"| GH(["📄 HTML + JSON Statico su GitHub Pages"])
    GH -.->|"Link /start CODICE (<64 char)"| TG
```

```text
nome-progetto-ibrido/
|- main.py # Avvia il bot Telegram + scheduler periodico di scraping e notifiche
|- web.py # Entry point per provare il sito Flask dinamicamente in locale (127.0.0.1:5000)
|- config.example.json # Esempio configurazione fonti da monitorare, orari e parametri
|- .env.example # Template segreti (SECRET_KEY, ADMIN_TELEGRAM_ID per alert errori del bot)
|- Dockerfile & docker-compose.yml # Container del bot/scraper con volume ./data per SQLite
|- sfm/ # (o core/) Nucleo condiviso sia dal bot Telegram sia dal sito Flask
|  |- db.py & migrations.py # Connessione SQLite centralizzata e migrazioni schema all'avvio
|  |- db_*.py # Moduli dati per dominio (db_user.py, db_news.py, db_sources.py, db_health.py)
|  |- source_parser.py & news_fetcher.py # Scraping/parsing fonti, normalizzazione e deduplica
|  |- matching.py # Logica di abbinamento tra notizie/contenuti e filtri di ciascun utente
|  |- notifier.py # Invio notifiche agli utenti e alert diagnostici solo a ADMIN_TELEGRAM_ID
|  |- telegram_commands.py # Comandi bot (/start CODICE, /lista, /dati e /cancellami per GDPR)
|  '- config_link.py # Impacchetta le scelte del sito in un codice <64 char per /start del bot
|- web/ # App Flask server-side (usata in locale e come generatore per la versione statica)
|  |- __init__.py # Factory Flask, rotte pubbliche, SEO (robots.txt, sitemap.xml) e privacy
|  |- prefs.py & configurator.py # Preferenze in cookie tecnici (zero account) e creazione link bot
|  |- static/ # CSS, JS, PWA (site.webmanifest, sw.js) e card social (og-image.png, story.png)
|  '- templates/ # Template Jinja2 (base.html, index.html, configura.html e partial _*.html)
|- scripts/ # Script di automazione e staticizzazione
|  |- build_site.py # Usa il test client Flask per "congelare" HTML e JSON statici per GitHub Pages
|  |- publish_site.sh # Pubblica la cartella statica generata sul branch gh-pages
|  |- fetch_now.py # Popola subito il DB manualmente senza aspettare lo scheduler
|  '- make_og_image.py # Genera in automatico le immagini Open Graph e Instagram Story
'- tests/ # Suite pytest con fixture autouse che blocca la rete + site_check.js (test DOM jsdom)
```

---

### 4.5 Archetipo F (`profclick` / `vocabe` — Web App / PWA Local-First in React + TypeScript + Vite)
PWA **senza server proprietario** (*Local-First*), con logica di dominio pura in `src/core/` separata da React e testata con `Vitest`.

```text
nome-pwa-react/
|- index.html # Landing page pubblica statica e curata per la SEO (o entry point principale)
|- app/index.html # Entry point della PWA vera e propria (se separata dalla landing, meta noindex)
|- package.json # Script npm (dev, build, test, lint, build:icons, build:social) e dipendenze
|- vite.config.ts # Configurazione Vite + vite-plugin-pwa (Service Worker e offline)
|- vitest.config.ts # Configurazione Vitest per unit test veloci su logica pura e stato
|- src/ # Codice sorgente TypeScript / React
|  |- main.tsx # Bootstrap dell'app React e registrazione PWA
|  |- config.ts # Costanti applicative e lettura variabili VITE_* da .env.local
|  |- app/ # Shell dell'app (App.tsx, Layout.tsx, router.tsx, gestione tema chiaro/scuro)
|  |- core/ # Logica di dominio PURA in TypeScript (zero import React!) con i *.test.ts accanto
|  |- state/ # Stato React, persistenza locale (localStorage / IndexedDB) e syncEngine.ts (Google Drive)
|  |- features/ # Cartelle per schermata/funzione (es. daily/, week/, explore/, settings/)
|  |- components/ # (o ui/) Componenti UI condivisi (Button, Card, Sheet, Dialog, InstallButton PWA)
|  '- data/ # Eventuali dataset statici tipizzati in JSON (es. dizionari, collezioni)
|- public/ # Asset statici: CNAME, 404.html, robots.txt, sitemap.xml, icons/ PWA, privacy/
|- scripts/ # Script Node (.mjs/.ts) per generare icone PWA da SVG, card Open Graph, Story e SEO
|- docs/decisions/ # ADR (Architecture Decision Records): file numerati (0001-..., 0002-...) sulle scelte
'- .github/workflows/deploy.yml # CI/CD GitHub Actions: lint, test, build e deploy su GitHub Pages
```

---

### 4.6 Archetipo G (`federicodiluca.github.io` — Sito Statico / Portfolio Editoriale in Astro)
Sito statico multilingua leggerissimo in **Astro + TypeScript**, con dati strutturati separati dall'HTML.

```text
nome-sito-astro/
|- astro.config.mjs # Configurazione Astro, dominio canonical, @astrojs/sitemap e i18n (IT/EN)
|- src/ # Sorgenti del sito
|  |- consts.ts # Unica fonte di verità per dati globali (SITE_URL, contatti, social) e flag (SHOW_*)
|  |- data/site-data.ts # Dati strutturati tipizzati (progetti, esperienze, skill) separati dall'HTML
|  |- content/progetti/ # Articoli/racconti in Markdown con frontmatter validato (draft: true/false)
|  |- layouts/ # BaseLayout.astro: <head> SEO, Open Graph, JSON-LD, Header, Footer e tema dark/light
|  |- components/ # Componenti .astro modulari (Hero, ProjectCard, Timeline, ThemeToggle, Breadcrumb)
|  |- i18n/ # Dizionari di traduzione e helper per localizzazione rotte
|  |- pages/ # Routing su file (IT alla radice, EN in pages/en/, 404.astro, robots.txt.ts)
|  '- styles/global.css # Variabili CSS del tema, tipografia fluida e stili globali
|- public/ # File statici serviti alla radice (CNAME, favicon, manifest.json, icons/, images/)
'- .github/workflows/deploy.yml # GitHub Actions che compila in ./dist e pubblica su GitHub Pages
```

---

### 4.7 Archetipo H (`cristianuva.com` — Sito Vetrina / Studio Completo "Codice Puro, Semplice e Completo")
Filosofia: **"Costruito con codice, non template"** — massima **semplicità tecnica** (HTML5 semantico + CSS modulare a variabili + Vanilla JS `defer`, zero framework pesanti) unita a **completezza funzionale e informativa** (tutto ciò che serve per presentare servizi, dimostrare competenza e convertire senza attrito, rispettando GDPR e accessibilità).

```mermaid
flowchart LR
    Browser["🌐 Browser (HTML5 / CSS / Vanilla JS)<br/>i18n · Tema · Cookie Consent · Demo"] <-->|"fetch() / JSON"| API["API Python/Flask (consigliato)<br/>oppure Webhook n8n (solo se richiesto)"]
    API --> Actions["Preventivi · Booking Calendario<br/>Chatbot AI + Messaggio Diretto · Analytics First-Party"]
    Browser -.->|"Opzionale"| Auth["Auth (Sessione Flask / Firebase)"] --> Area["Area Ordini / Abbonamento / Admin"]
```

```text
nome-studio-showcase/
|- index.html # Landing IT: Hero con micro-demo, percorsi servizi, casi studio, FAQ, form preventivo, booking
|- en/ # Versione speculare in inglese (hreflang IT/EN + canonical)
|  '- index.html # Home inglese
|- work.html # Portfolio / casi studio completi (progetti reali distinti dalle demo)
|- services/ # Pagine dedicate ai singoli servizi (IT/EN)
|- blog/ # Guide tecniche, articoli e approfondimenti SEO
|- privacy-policy.html # Informativa Privacy GDPR completa
|- cookie-policy.html # Informativa Cookie e storage locale
|- terms.html # Termini e Condizioni (se presenti servizi o pagamenti)
|- sitemap.xml # Mappa del sito con tag hreflang e lastmod
|- site.webmanifest # Manifest PWA base (nome, icone, colori tema)
|- css/ # Fogli di stile modulari con variabili CSS
|  |- fonts.css # @font-face locali self-hosted (.woff2, zero chiamate Google Fonts)
|  |- theme.css # Token colori chiaro/scuro e switch system/light/dark
|  |- style.css # Layout mobile-first, griglie fluide e tipografia clamp()
|  |- cookie-consent.css # Stili del banner cookie (3 bottoni equi) e pannello preferenze
|  |- booking.css # Stili calendario e slot orari (se presente booking)
|  '- chatbot.css # Widget chat AI + pannello messaggio diretto (se presente)
|- js/ # Script Vanilla JS modulari caricati con 'defer'
|  |- theme.js # Tema system/light/dark sincronizzato con lo script inline anti-flash
|  |- i18n.js # Switch lingua IT/EN via data-i18n e data-copy-it/en
|  |- cookie-consent.js # Banner versionato (POLICY_VERSION), opt-in e evento 'cookie-consent-updated'
|  |- form.js # Validazione form preventivo, contatore caratteri e invio async
|  |- booking.js # Calendario slot disponibili e richiesta call
|  |- chatbot.js # Assistente AI con passaggio contesto a messaggio diretto/WhatsApp
|  '- vendor/ # Eventuali SDK terzi self-hosted in locale (es. auth)
|- assets/
|  |- fonts/ # File .woff2 locali (GDPR compliant)
|  '- images/ # Immagini .webp ottimizzate multi-risoluzione (srcset/sizes)
'- api/ # Backend dinamico leggero (Python/Flask consigliato; endpoint /api/*)
```

* **Backend — Python/Flask prima di n8n**:
  - Il frontend resta statico e disaccoppiato tramite endpoint HTTP (`/api/*` o `/webhook/*`) per form, booking, chat e analytics first-party.
  - **Preferisci sempre Python/Flask (o funzioni serverless) rispetto a `n8n`**: `n8n` (usato su `cristianuva.com`) va usato *molto poco* e proposto solo se richiesto esplicitamente, perché non lo sai usare.
* **Semplicità e Completezza ("Show, don't tell")**:
  - Inserisci una **micro-demo interattiva o un mini-calcolatore gratuito** direttamente nell'hero o in sezione servizi per mostrare subito come funziona la soluzione (`role="status"` accessibile).
  - Usa `<dialog>` nativo per eventuali video (con sottotitoli `<track>` e link alla trascrizione) e `<details>`/`<summary>` nativi per le FAQ.
  - Separa chiaramente i **progetti reali consegnati** (con case study e recensioni originali) dalle dimostrazioni.
* **Conversione a zero frizione**:
  - Form preventivo (con contatore caratteri), calendario prenotazione slot, messaggio diretto/WhatsApp e assistente AI funzionano **senza obbligo di registrazione**.
  - L'autenticazione (Email verificata / OAuth) è opzionale e serve solo per area clienti (stato ordini, abbonamenti) o pannello admin, includendo sempre **Elimina account**.
* **Anti-spam leggero, Tema & SEO**:
  - Usa campi **honeypot** nascosti (`name="website"`, `inert`, `autocomplete="off"`) invece di CAPTCHA invasivi.
  - Applica il tema `system / light / dark` con uno script inline nel `<head>` prima del paint per evitare flash visivi.
  - Cura bilinguismo (`hreflang`, `canonical`, `data-i18n`), Open Graph e blocchi **JSON-LD** (`ProfessionalService` o `Organization`, `Person`, `WebSite`, `FAQPage` sincronizzato con la lingua).
* **Pattern Cookie Consent versionato (event-driven)**:

```javascript
// js/cookie-consent.js (schema minimo: opt-in, versione policy, scadenza e evento custom)
const STORAGE_KEY = "cookie_consent", POLICY_VERSION = "1.0", EXPIRY_MS = 365 * 86400000;
function saveConsent(prefs) {
  const data = { necessary: true, analytics: prefs.analytics === true, functional: prefs.functional === true, timestamp: Date.now(), version: POLICY_VERSION };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event("cookie-consent-updated")); // i moduli opzionali ascoltano questo evento
}
```

---

### 4.8 Cosa Deve Contenere un Sito (per Archetipo e Tipo di Funzione)

Prima di consegnare qualsiasi progetto, usa queste liste di controllo per verificare che non manchi nulla di essenziale.

#### Base Comune Obbligatoria (tutti i siti web — Archetipi A, B, E, F, G, H)
* **Navigazione e Accessibilità**: navbar responsive mobile/tablet con menu accessibile (`hamburger`/`drawer`, `aria-expanded`, `Esc`) e `skip-nav`.
* **Pagine e Asset di Base**: pagina `404` personalizzata, favicon, metadati SEO e Open Graph, `Privacy Policy` e `Cookie Policy` raggiungibili dal footer (più **Cookie Banner Livello 2** se presenti tracker, embed terzi o funzioni opzionali).
* **Sicurezza (Sezione 2.3)**: HTTPS/HSTS, header HTTP di sicurezza (`CSP`, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), `rel="noopener noreferrer"`, record DNS `SPF`/`DMARC` sul dominio; se presente backend/form aggiungere CSRF, cookie `HttpOnly`/`Secure`/`SameSite`, `DEBUG=False`, validazione server-side e rate limiting.
* **Chiusura e Documentazione**: footer con identità del titolare e link legali, `README.md` sempre aggiornato (Sezione 5).
* **Nota per Archetipi non-web (C e D)**: non hanno frontend, ma devono contenere `.env.example`, validazione della configurazione all'avvio, gestione errori/log e `README.md` con setup e comandi.

#### Contenuti Essenziali per Archetipo Web

| Archetipo | Scopo principale | Pagine / Sezioni essenziali | Componenti e moduli chiave |
| :--- | :--- | :--- | :--- |
| **A** (`blog_scolastico` — Flask + Auth) | Portali con account, blog multi-autore, app con contenuti utente | Home/Feed, Dettaglio, Login, Registrazione, Crea/Modifica, Profilo/Logout | Sessione + hash password, `flash`, controllo autorizzazione (`403`/`404`), checkbox privacy e cancellazione account |
| **B** (`video-app` / `board-games-app` — Flask 1:N) | Cataloghi relazionali, archivi Master-Detail, gestionali base | Lista entità padre (`/`), Dettaglio padre + lista figli, Form padre, Form figlio | Repository Pattern (`?`), `<select>` FK, tabelle responsive/card, ricerca/filtri |
| **E** (`school-feed-monitor` — Ibrido Bot + Web) | Portali di feed/notifiche collegati a Telegram | Home/Feed pubblico, Configuratore filtri zero-account, Privacy | Cookie tecnici preferenze, generatore link `/start CODICE` (`<64 char`), `/dati` e `/cancellami` GDPR, `sitemap.xml`, `robots.txt`, `site.webmanifest`, card OG |
| **F** (`profclick` / `vocabe` — PWA Local-First) | Strumenti interattivi, tracker, quiz, app offline senza server | Landing SEO (`index.html`), App (`app/`), Impostazioni/Export, Privacy | Service Worker + manifest PWA, pulsante installazione, `localStorage`/`IndexedDB` con backup JSON, tema chiaro/scuro, zero tracker |
| **G** (`federicodiluca.github.io` — Astro Statico) | Portfolio personale, sito editoriale, blog/documentazione veloce | Home (Hero + Bio), Progetti/Articoli Markdown, Contatti, `404`, Privacy | Dati tipizzati (`site-data.ts`), multilingua `i18n` + `hreflang`, breadcrumb, JSON-LD, `sitemap.xml`, tema dark/light |
| **H** (`cristianuva.com` — Vetrina / Studio Completo) | Siti professionali, studi, PMI, servizi B2B/B2C | Hero con micro-demo, Percorsi servizi + pagine verticali, Casi studio reali + Recensioni, Chi sono, FAQ (`<details>`), Preventivo/Booking/Contatti, Stato ordine opzionale, Privacy + Cookie + Termini | Micro-tool/calcolatore, `<dialog>` video + trascrizione, Cookie Banner versionato, form con honeypot e consensi separati, chatbot AI (etichettato AI Act) + fallback umano/WhatsApp, JSON-LD multipli, API Python/Flask (`n8n` solo se richiesto) |

#### Contenuti Richiesti per Tipo di Funzione del Sito

| Funzione del sito | Cosa deve contenere | Archetipi consigliati |
| :--- | :--- | :--- |
| **Vetrina / Aziendale / Freelance** | Proposta di valore chiara above-the-fold, servizi con perimetro definito, prove reali (casi studio/recensioni), chi siamo, FAQ, CTA contatti multi-canale, footer legale completo (P.IVA/sede/regime fiscale se commerciale), SEO + JSON-LD (`Organization` / `ProfessionalService`) | **H**, **G** |
| **Blog / Editoriale / Guide** | Indice articoli con categorie/tag e ricerca, pagina articolo leggibile (data, indice, tempo di lettura), paginazione, `sitemap.xml` / RSS, Open Graph e JSON-LD (`Article`) | **G**, **A**, **H** (`blog/`) |
| **Catalogo / Gestionale / Dashboard** | Lista filtrabile e ordinabile, vista Master-Detail, form CRUD validati con feedback chiaro, tabelle scrollabili o card su mobile, export dati (CSV/JSON) se utile, permessi per utente/ruolo | **B**, **A** |
| **Tool / Calcolatore / Web App interattiva** | Uso immediato senza login forzato, feedback live accessibile (`role="status"` / `aria-live`), salvataggio locale o sync opzionale, export/reset dati, supporto PWA offline | **F**, **H** (widget integrato) |
| **Lead Generation / Prenotazioni / Preventivi** | Form essenziale con validazione e contatore caratteri, calendario slot dinamico (per call/appuntamenti), honeypot anti-spam, checkbox privacy non pre-spuntata (e consenso separato per servizi terzi es. Calendar), conferma chiara + canale diretto (email/WhatsApp) | **H**, **A** / **B** |
| **Area Riservata / Abbonamenti / E-commerce** | Auth sicura (hash password o OAuth, verifica email, reset password), profilo + storico ordini/abbonamenti, **Elimina account** (GDPR), **Termini e Condizioni** + resi/rimborsi, chiarezza sui metodi di pagamento prima del checkout | **A**, **H** (con API Python/Flask) |
| **Community / Feed / Notifiche** | Configuratore filtri semplice (preferibilmente zero-account), stato/trasparenza delle fonti, collegamento a canali di notifica (Telegram, email, RSS), gestione e cancellazione dati personali | **E**, **A** |

---

## 5. Regola Obbligatoria sul `README.md` (Stile Prof. Federico Di Luca)

> [!IMPORTANT]
> **Aggiornamento Continuo del `README.md`**:
> Crea subito il `README.md` e **aggiornalo ad ogni modifica del progetto** (nuove rotte, variabili `.env`, comandi, file o cambi architetturali).
> Segui **quasi alla lettera lo stile chiaro, asciutto e concreto del Prof. Federico Di Luca**: niente fuffa, spiega subito cosa fa il progetto, com'è fatto e come si avvia.

````markdown
# Nome del Progetto

Frase chiara e diretta (2-3 righe) che spiega cosa fa il progetto, quale problema reale risolve e per chi è pensato.

Sito / Demo: **[dominio-o-link]** · Licenza: [MIT](LICENSE)

## Com'è fatto (oppure: Come funziona)

```text
[Fonte / Browser] --> [Core / App / DB] --> [Output / Bot / Pagina]
```

- **Primo punto chiave**: spiegazione concreta in 1-2 frasi (inizia ogni bullet col concetto in **grassetto** seguito dai due punti).
- **Dove stanno i dati**: spiega la persistenza (SQLite locale, `localStorage` sul dispositivo, cookie solo tecnici).
- **Nessun account / Sicurezza**: spiega come sono protetti dati o comandi (`@authorized_only` su `CHAT_ID`, hash password, o zero dati raccolti).

## Setup e sviluppo locale

Richiede **Python 3.12+** (oppure **Node 22+** / **Docker**).

### 1. Configurazione (`.env`)
Copia `.env.example` in `.env` e compila:
- `VARIABILE_OBBLIGATORIA`: cosa rappresenta e dove si ottiene (es. token da `@BotFather`).
- `VARIABILE_OPZIONALE`: cosa regola e valore di default.

Se una variabile obbligatoria manca o non è valida, il programma termina all'avvio con un errore chiaro.

### 2. Comandi principali
```bash
python -m venv .venv && source .venv/bin/activate # crea e attiva il virtualenv
pip install -r requirements.txt # installa le dipendenze
python setup_db.py # inizializza il DB SQLite
python run.py # avvia il server su http://127.0.0.1:5000
pytest -q # esegue i test automatici
```

## Comandi del bot (se presente)

| Comando | Cosa fa |
|---|---|
| `/start` | Benvenuto e verifica configurazione |
| `/status` | Stato attuale del servizio |

## Struttura del progetto

```text
.
|- app/ # Pacchetto principale (Factory, Blueprints, Repository, Template)
|- instance/ # DB SQLite locale (ignorato da git)
|- tests/ # Test automatici pytest
|- setup_db.py # Creazione/reset del DB
'- run.py # Entry point locale
```

## Messa in produzione (Deploy)

Spiega con i comandi esatti il deploy (GitHub Actions su **GitHub Pages**, **Vercel**, o `docker compose up -d --build`).
````

---

