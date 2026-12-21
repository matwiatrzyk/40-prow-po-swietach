# PR #482: kody rabatowe i testy mutacyjne

Kod z webinaru: koszyk z kodami rabatowymi WINTER10 (−10%) i MINUS20 (−20 zł od 100 zł) oraz zmiana zaokrąglania w `src/money/rounding.ts`.

Są tu dwie wersje testów silnika rabatów:

- `DiscountEngine.agent.test.ts`: pierwsza wersja PR-a. Testy przechodzą, ale sprawdzają tylko, że funkcja coś zwraca (`toBeDefined()`).
- `DiscountEngine.test.ts`: po dopisaniu asercji na kwotach.

```bash
npm install
npm run mutate:agenta   # testy z pierwszej wersji PR-a: mutation score 45,65%
npm run mutate          # po dopisaniu asercji: 82,61%
```

Na co patrzeć w wyniku pierwszego przebiegu: ocalały mutant w `DiscountEngine.ts`, który zamienia `total - discount` na `total + discount`. Rabat WINTER10 dodaje 10% zamiast odejmować, a test „obsługuje WINTER10” dalej przechodzi.

I jeszcze jedno: `rounding.ts` ma w obu przebiegach 100%, mimo że PR zamienił `Math.round` na `Math.floor`. Test zaokrąglania przechodzi z obiema wersjami. Testy mutacyjne mówią, czy testy reagują na zmiany w kodzie, a nie, czy zmiana jest pożądana. Tę zmianę łapie check zakresu (`scripts/check-pr-scope.mjs`) albo człowiek, który czyta diff.

## Dowód wizualny: nagranie agent-browserem

`ui/` to prosta strona koszyka, która liczy tym samym kodem co testy. Skrypt `ui/record-proof.sh` robi zrzuty przed i po oraz około 15 sekund wideo z checkoutu: wpisanie WINTER10, 120,00 zł → 108,00 zł, płatność.

```bash
npm i -g agent-browser && agent-browser install   # raz; nagrywanie wymaga też ffmpeg (brew install ffmpeg)
npm run ui                                         # strona na http://localhost:5182/
bash ui/record-proof.sh                            # w drugim terminalu; wyniki w proof/
```

Te same kroki agent może wykonać sam i dołączyć zrzuty i wideo do opisu PR-a. Uwaga: wideo pokazuje interfejs. Zmiany `Math.round` → `Math.floor` na nim nie zobaczysz, bo 10% od 120,00 zł wychodzi równo.

W prawdziwym repo mutujesz tylko pliki zmienione w PR-ze, zobacz `.github/workflows/mutation-report.yml`. Tutaj cały projekt to te cztery pliki, więc `stryker run` mutuje wszystko.
