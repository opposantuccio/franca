# Franca

La pagina della chat di **Franca**, l'assistente di famiglia.

Qui dentro c'è **un file solo**: `index.html`, la pagina. Si genera da
`chat/costruisci.mjs` nel progetto e non si modifica a mano.

Dentro **non c'è niente di segreto**: nessuna chiave, nessun indirizzo privato.
Il segreto lo incolla l'utente nella pagina e resta nel suo telefono.
Il cervello sta altrove, su un server che senza segreto risponde «non sei
autorizzato».

## Come si usa

Si apre l'indirizzo con Safari su iPhone, si incolla il segreto una volta,
poi **Condividi → Aggiungi a Home**: diventa un'icona che si apre a tutto
schermo.

## Come si aggiorna

Si rigenera `index.html` nel progetto e si ricarica qui: chi ce l'ha sulla
Home vede la versione nuova alla prossima apertura, senza reinstallare niente.
