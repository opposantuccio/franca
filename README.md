# Franca

L'app di **Franca**, l'assistente di famiglia.

La pagina è `index.html`. Accanto ci sono i file che il telefono vuole separati:
`sw.js` (gli avvisi e l'apertura senza linea), `versione.json`,
`manifest.webmanifest` e `icone/`. Pagina, `sw.js` e `versione.json` si generano
da `chat/costruisci.mjs` nel progetto e non si modificano a mano.

Dentro **non c'è niente di segreto**: nessuna chiave, nessun indirizzo privato.
Il segreto lo incolla l'utente nella pagina e resta nel suo telefono.
Il cervello sta altrove, su un server che senza segreto risponde «non sei
autorizzato».

## Come si usa

Si apre l'indirizzo con Safari su iPhone, si incolla il segreto una volta,
poi **Condividi → Aggiungi a Home**: diventa un'icona che si apre a tutto
schermo.

## Come si aggiorna

Con `node chat/aggiorna-online.mjs` nel progetto: chi ce l'ha sulla Home vede la
versione nuova alla prossima apertura, senza reinstallare niente.
