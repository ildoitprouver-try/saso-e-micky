# Saso & Micky a spasso nel multiverso dei ricordi

Un videogioco romantico e comico in italiano, da giocare nel browser: da soli o in due, dal telefono o dal computer.

**Si gioca qui:** https://ildoitprouver-try.github.io/saso-e-micky/

L'indirizzo di prima, https://saso-e-micky.netlify.app, funziona ancora: il gioco è lo stesso, ma Netlify ci mette sopra il suo bollino.

Dopo la prima visita si apre anche senza internet. Sul telefono conviene l'icona nella schermata Home: su iPhone con Condividi in Safari, su Android dal menu di Chrome.

Con il telefono sdraiato il gioco riempie tutto lo schermo. Su iPhone le barre di Safari se ne vanno solo scorrendo in su con il dito, e il gioco lo chiede; dall'icona non ci sono proprio. Su Android lo schermo intero parte al primo tocco.

Da un ricordo all'altro si corre: Milano, le terme, il sogno di Disneyland, Berlino. Prima di Berlino c'è l'agenda, con cinque appuntamenti: ne bastano due, a scelta, e si parte per il 28 gennaio. Al Company si balla, finché Alfio, capelli lunghi e barba lunga, non spegne la musica: la pista va riconquistata. Chi ha fretta preme «Salta scena», sempre in alto a destra.

L'audio parte al primo tocco o al primo tasto: di solito i browser non lasciano suonare una pagina appena aperta. Su iPhone, se il telefono è in silenzioso, il gioco tace anche con l'icona accesa.

## Che cosa c'è

| Dove | Che cosa |
| --- | --- |
| `index.html` | Tutto il gioco in una pagina sola: disegni, musica e storia, senza librerie. In cima c'è la guida per chi lo continua. |
| `prove/robot.js` | Gioca da solo tutta la storia e segnala gli errori. |
| `strumenti/progetto.mjs` | Smonta la pagina in moduli, la rimonta e prepara la copia per il sito. Serve Node. |
| `sito/` | I pezzi della copia per il sito: testata, icone, anteprima per le chat, gioco senza internet. |

Il ramo `gh-pages` tiene la copia del gioco già pronta per GitHub Pages.

## Come si modifica

```bash
node strumenti/progetto.mjs smonta    # da index.html ricava sorgenti/, un file per modulo
# si cambia quello che serve dentro sorgenti/
node strumenti/progetto.mjs monta     # rifà index.html e controlla che lo script si legga
node strumenti/progetto.mjs sito https://saso-e-micky.netlify.app   # prepara pronto/, da caricare sul sito
```

Comanda sempre `index.html`. Le cartelle `sorgenti/`, `pronto/` e `pagine/` si rifanno quando servono e qui non ci sono.

In `pronto/` finisce anche `saso-e-micky.html`: il gioco in un file solo, da scaricare. Si apre con Chrome, su Android e sul computer. Su iPhone meglio l'icona: l'anteprima dei file di solito non fa partire il gioco.

## La copia per GitHub Pages

L'indirizzo è https://ildoitprouver-try.github.io/saso-e-micky/. È acceso dal 30 dicembre 2026; se un giorno si spegnesse, si riaccende su GitHub: **Settings**, **Pages**, **Deploy from a branch**, ramo `gh-pages`, cartella `/ (root)`, **Save**. Dopo ogni modifica si aggiorna così:

```bash
node strumenti/progetto.mjs sito https://ildoitprouver-try.github.io/saso-e-micky "Che cosa è cambiato"
git push origin gh-pages
```

La prima riga prepara la copia nella cartella `pagine/` e la mette nel ramo `gh-pages`, la seconda lo carica. Serve il repository scaricato con `git clone`. GitHub può metterci fino a dieci minuti a mostrare la versione nuova.

## Da ricordare

- Prima di cambiare qualcosa conviene leggere la guida in cima a `index.html`: ci sono le scelte da rispettare, i salvataggi e le prove.
- I salvataggi stanno nel browser di chi gioca, non qui, e ogni indirizzo ha i suoi. Per portarli su un altro dispositivo, da un indirizzo all'altro o dal browser all'icona, c'è «Salva e carica», nel gioco.
- Qui dentro niente foto e niente dati personali.
