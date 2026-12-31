# Infinite-blogi

30 projektia, joista jokaisella on kirjoitus ja selostettu video. Etusivun ensimmäinen kirjoitus on novelli koodarista, joka vahingossa rikkoi todellisuuden.

Lue ja katso: https://samppafin.github.io/InfiniteBlog/

## Rakenne

- `sivu/index.html` ja `sivu/sivu.js`: etusivu, kirjoitukset ja soitin.
- `sivu/filmi.js`: videot. Jokainen kuva piirretään koodilla katsottaessa. Taustamusiikkikin on tehty koodilla.
- `sivu/data/projektit.json`: projektien tekstit (`post`) ja videoiden kohtaukset (`scenes`). `sivu/data/tarina.json`: novelli.
- `sivu/fontit/`: Archivo ja Literata, SIL Open Font License 1.1.
- `sivu/aani/`: selostukset, puhesynteesi Harri (Piper). `sivu/img/`: kuvat ja kannet.

Kirjoituksen tekstin voi muuttaa suoraan `projektit.json`-tiedostossa. Videon repliikin muuttaminen vaatii myös uuden selostuksen, koska ajoitukset (`o`, `d`) seuraavat ääntä.

Videon voi tallentaa MP4-tiedostoksi soittimen napista Chromessa tai Edgessä.

## Kehitys

```sh
cd sivu && python3 -m http.server 8000
```

Push `main`-haaraan julkaisee sivuston GitHub Pagesiin (`.github/workflows/pages.yml`).
