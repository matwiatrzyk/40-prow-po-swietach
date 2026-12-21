# Testy mutacyjne: tylko zmienione pliki

Narzędzie celowo psuje kod w drobnych miejscach (mutant) i uruchamia testy. Jeśli testy dalej przechodzą, mutant przeżył: testy nie zauważyły, że kod robi coś innego. Mutation score to odsetek zabitych mutantów.

Na dużym repo pełny przebieg trwa godzinami, dlatego w PR-ze mutujesz tylko zmienione pliki. Listę daje:

```bash
git diff --name-only --diff-filter=d origin/main...HEAD -- 'src/**/*.ts' ':!**/*.test.ts'
```

Trzy kropki porównują z miejscem rozgałęzienia, a nie z aktualnym `main`. Filtr `d` pomija usunięte pliki. W CI pobierz historię (`fetch-depth: 0`), bo domyślny checkout ma jeden commit.

| Narzędzie | Język | Tylko zmiany |
|---|---|---|
| StrykerJS | JavaScript, TypeScript | `--mutate` z listą z `git diff`, `--incremental` (plik wyników trzymaj w cache CI) |
| Stryker.NET | C# | `--since main` |
| PIT | Java, Kotlin | lista klas z `git diff` jako zakres (`targetClasses`), przy kolejnych przebiegach `withHistory` |
| mutmut | Python | lista ścieżek z `git diff` w konfiguracji (nazwę opcji sprawdź w README swojej wersji) |

Przed użyciem sprawdź opcje w dokumentacji swojej wersji narzędzia.

Jak zacząć:
- najpierw jako raport, bez blokowania PR-ów; próg ustaw po kilku tygodniach wyników;
- najpierw tylko dla ścieżek z kategorii „Sprawdzamy razem”;
- 100% jest nierealne (mutanty równoważne nie zmieniają zachowania i żaden test ich nie zabije), nie wymagaj go;
- raport z ocalałymi mutantami to dobre zadanie dla agenta: „dopisz asercje, które zabiją te mutanty”. Asercje przeczytaj: test, który sprawdza złą kwotę, utrwali błąd.

Przykład do uruchomienia: [`examples/pr-482`](../examples/pr-482).
