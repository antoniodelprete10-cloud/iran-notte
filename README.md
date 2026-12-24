# Iran, la notte più lunga – dataviz Radar QN

Pagina indice con anteprime e codici per il CMS: https://antoniodelprete10-cloud.github.io/iran-notte/

| Dataviz | Indirizzo |
|---|---|
| La guerra oggi | https://antoniodelprete10-cloud.github.io/iran-notte/guerra-oggi/ |
| Lo Stretto svuotato | https://antoniodelprete10-cloud.github.io/iran-notte/stretto/ |
| La febbre dei prezzi | https://antoniodelprete10-cloud.github.io/iran-notte/prezzi/ |
| Il petrolio che si spegne | https://antoniodelprete10-cloud.github.io/iran-notte/petrolio/ |
| I lumi delle esecuzioni | https://antoniodelprete10-cloud.github.io/iran-notte/esecuzioni/ |
| La guerra delle cifre | https://antoniodelprete10-cloud.github.io/iran-notte/cifre/ |
| Tutti i grafici in una pagina | https://antoniodelprete10-cloud.github.io/iran-notte/tutti/ |

## Struttura
- `assets/` – stile, script, icone e immagini satellitari di base
- `data/` – CSV sorgente (separatore `;`, virgola decimale) e confini della mappa
- una cartella per dataviz con `index.html`
- `build.py` – rigenera le pagine: i testi si cambiano lì, i dati nei CSV

## Fonti
Le fonti con i link sono sotto ciascun grafico e, per la mappa, in ogni scheda. Dati aggiornati al 24 dicembre 2026
- Immagini satellitari: Nasa, Blue Marble; Sentinel-2 cloudless di Eox (dati Copernicus Sentinel 2016 modificati, CC BY 4.0)
- Confini: Natural Earth

## Snippet per il CMS
Ogni iframe va seguito dallo script di `assets/embed.min.js`, inline e intero. La mappa a scorrimento ha anche quello di `assets/embed-scorri.js`. I codici completi sono nella pagina indice
