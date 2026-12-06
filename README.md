# Robotech: Guerre della Protocultura

Wargame tattico a esagoni per 2-4 giocatori, ognuno dal proprio browser, ambientato nella saga Robotech
(Macross, Southern Cross, New Generation). Progetto amatoriale per fan, senza scopo di lucro.
Statistiche delle unità ricavate dal [Robotech Reference Guide](https://www.robotech-reference-guide.org/Mecha/mecha.html);
la grafica è originale (nessuna immagine copiata).

## Avvio con Docker

```bash
docker compose up -d --build
```

Poi ogni giocatore apre `http://<indirizzo-del-server>:5001` nel browser.
Per cambiare porta: `PORT=8080 docker compose up -d --build`.

## Avvio senza Docker

```bash
npm install
npm start
```

## Come si gioca

1. Un giocatore inserisce il nome e preme **Crea una nuova stanza**: ottiene un codice di 4 lettere e un link da condividere.
2. Gli altri aprono il link (o inseriscono il codice) e premono **Entra**.
3. Ognuno sceglie fazione, comandante e 2 assi, poi preme **Sono pronto**. L'host avvia la partita.
4. Al proprio turno: clicca un'unità, poi un esagono blu per muoverla; scegli un'arma e clicca un bersaglio rosso per attaccare.
   Compra rinforzi dal pannello a destra e schierali sugli esagoni verdi accanto alla base. Premi **Fine turno** quando hai finito.

Si vince arrivando a 15 PV, con più PV alla fine del round 10, o restando l'ultimo con la base intatta.
Le regole complete sono nel documento di design e nel pulsante **Regole** in partita.

Se un giocatore ricarica la pagina o perde la connessione rientra automaticamente al suo posto.
Lo stato delle partite è in memoria: riavviare il container chiude le partite in corso.

## Carte

La pagina `/carte.html` mostra le 72 carte del gioco (36 unità e 36 personaggi), filtrabili per fazione e stampabili
in formato 63 × 88 mm. Le carte compaiono anche nella lobby e in partita (clic sull'immagine dell'unità selezionata).

Le immagini dei mecha non sono incluse nel repository: il browser le carica direttamente dal
[Robotech Reference Guide](https://www.robotech-reference-guide.org/), e ogni carta rimanda alla scheda originale.
Ogni carta ha un illustrazione originale in SVG (mecha e ritratti); la foto della scheda del sito compare come riquadro "SCHEDA" quando disponibile.

## Struttura

| Cartella | Contenuto |
| --- | --- |
| `shared/data.js` | Fazioni, unità, personaggi, terreni e costanti di gioco (modifica qui per bilanciare) |
| `shared/cards.js` | Immagini, schede tecniche e descrizioni per le carte |
| `public/cards.js`, `public/carte.html` | Disegno delle carte e catalogo stampabile |
| `shared/rules.js` | Geometria esagonale, mappa, movimento e calcolo degli attacchi (usato da server e browser) |
| `server/game.js` | Motore di gioco autoritativo (lobby, turni, combattimento, vittoria) |
| `server/index.js` | Server Express + WebSocket, stanze e riconnessione |
| `public/` | Client browser (HTML, CSS, JavaScript, mappa SVG) |
| `test/simulate.js` | Simula 60 partite casuali per verificare il motore (`npm test`) |
