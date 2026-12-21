# 40 PR-ów po świętach

Materiały do webinaru „40 PR-ów od agentów po świętach. Które przeczytać, a które puścić?”.
Wszystko jest do skopiowania do własnego repo, każdy element osobno.

Za wszystko odpowiadam, ale nie wszystko czytam.

## Trzy kroki na pierwszą godzinę

1. **Szablon PR i linijka w AGENTS.md** (ok. 20 min): [`.github/pull_request_template.md`](.github/pull_request_template.md) i [`AGENTS.md.fragment`](AGENTS.md.fragment).
2. **Reguła ścieżek** (ok. 15 min): [`.github/triage-rules.json`](.github/triage-rules.json), [`.github/workflows/triage.yml`](.github/workflows/triage.yml) i [`.github/CODEOWNERS.example`](.github/CODEOWNERS.example). Docs i bumpy patch/minor od bota wjeżdżają same, reszta trafia do człowieka.
3. **Testy mutacyjne na zmienionych plikach, najpierw jako raport** (ok. 25 min): [`.github/workflows/mutation-report.yml`](.github/workflows/mutation-report.yml).

Potem, jeśli chcesz, żeby szablon był wymuszany, a nie tylko podpowiadany: hook dla agenta i checki w CI (niżej).

## Co tu jest

| Element | Plik | Co robi |
|---|---|---|
| Szablon PR | `.github/pull_request_template.md` | 6 sekcji: Co zmienia, Ryzyka, Dowód, Odstępstwa i decyzje, Jak cofnąć, Potrzebuję od ciebie. Plus linijka `Zakres:`. |
| Instrukcja dla agenta | `AGENTS.md.fragment` | Akapit do wklejenia do własnego `AGENTS.md`. |
| Hook dla Claude Code | `.claude/settings.json`, `.claude/hooks/check-pr-create.mjs` | Zanim agent wykona `gh pr create`, sprawdza opis. Exit 2 blokuje komendę, a agent dostaje listę braków i poprawia opis. |
| Check opisu w CI | `.github/workflows/pr-checks.yml` (job „opis PR wg szablonu”) | To samo co hook, ale dla każdego PR-a: od dowolnego agenta, z MCP, od człowieka. |
| Check zakresu w CI | `.github/workflows/pr-checks.yml` (job „pliki spoza zakresu”) | Każdy zmieniony plik spoza `Zakres:` musi być wymieniony w „Odstępstwach i decyzjach”. |
| Reguła triage'u | `.github/triage-rules.json`, `.github/workflows/triage.yml` | Etykieta kategorii po ścieżkach plików, auto-merge dla „zrób i nie mów”. |
| Testy mutacyjne | `.github/workflows/mutation-report.yml` | StrykerJS tylko na zmienionych plikach, wynik w podsumowaniu joba, bez blokowania. |
| Przykład z webinaru | `examples/pr-482/` | Koszyk z kodami rabatowymi: 45,65% → 82,61% mutation score. Strona koszyka i skrypt, który nagrywa dowód wizualny agent-browserem. |
| Inne języki | `docs/testy-mutacyjne.md` | Stryker.NET, PIT, mutmut: jak ograniczyć do zmian. |
| Skrypty i testy | `scripts/`, `scripts/test/` | Jeden walidator dla hooka i CI. `node --test scripts/test/*.test.mjs` |

Skrypty są w Node (20+) i nie mają zależności z npm.

## Cztery kategorie

| Kategoria | Przykład | Co robisz |
|---|---|---|
| Zrób i nie mów | docs, bump patch/minor od bota zależności | auto-merge po zielonym CI, bez czytania |
| Zrób i pokaż | `src/ui/**` | rzut oka na screenshot albo wideo w PR-ze |
| Zapytaj, zanim zrobisz | migracje, nowe zależności | akceptujesz plan przed startem, nie gotowy PR (patrz niżej: tu repo daje etykietę i recenzję, nie bramkę) |
| Sprawdzamy razem | płatności, logowanie, `src/money/**`, bezpieczniki (`.github/**`, `AGENTS.md`, `CODEOWNERS`) | czytasz diff |

Kategorię nadaje zmiana, nie autor. PR, który dotyka kilku kategorii, dostaje najwyższą. Plik, którego reguła nie zna, czyta człowiek.

## Jak skopiować

**Szablon i AGENTS.md.** Skopiuj `.github/pull_request_template.md`. Wklej `AGENTS.md.fragment` do swojego `AGENTS.md`.
Claude Code: jeśli w repo jest `CLAUDE.md`, Claude Code domyślnie czyta tylko jego, a `AGENTS.md` pomija. Dopisz wtedy w `CLAUDE.md` linijkę `@AGENTS.md`. Sprawdzisz komendą `/memory`, czy plik się wczytał.

**Hook.** Skopiuj `.claude/hooks/`, `scripts/lib/` i wpis z `.claude/settings.json` (jeśli masz już ten plik, dopisz tylko blok `PreToolUse`). Hook potrzebuje Node i reaguje tylko na `gh pr create` w terminalu. PR założony inną drogą (np. przez serwer MCP) złapie dopiero check w CI.

**Checki w CI.** Skopiuj `scripts/` i `.github/workflows/pr-checks.yml`. W ochronie gałęzi `main` ustaw oba joby jako wymagane. Checki uruchamiają skrypty z gałęzi bazowej, więc PR nie może sobie ich podmienić. Pierwszy PR, który je dodaje, przejdzie dopiero po merge'u do `main`.

**Triage.** Skopiuj `.github/triage-rules.json`, `.github/workflows/triage.yml` i `scripts/`. Dopasuj ścieżki w regułach do swojego repo. Trzy pułapki:
- auto-merge trzeba włączyć w Settings → General → „Allow auto-merge”, a gałąź `main` musi mieć wymagane checki, inaczej PR wjedzie od razu;
- auto-merge nie omija wymaganych recenzji: jeśli `main` wymaga akceptacji dla każdego PR-a, docs też będą czekać; oprzyj wymagania na `CODEOWNERS` („Require review from Code Owners”);
- merge zrobiony tokenem `GITHUB_TOKEN` nie uruchamia kolejnych workflowów (np. wdrożenia po pushu); jeśli ich potrzebujesz, użyj tokenu aplikacji GitHub.

**Testy mutacyjne.** Skopiuj `.github/workflows/mutation-report.yml` i ustaw `PROJECT_DIR`, `SRC_GLOB`, `TEST_GLOB`. Na start zostaw bez progu. Po kilku tygodniach ustaw `thresholds.break` w `stryker.config.json` i usuń `continue-on-error`. Najpierw tylko dla ścieżek z kategorii „Sprawdzamy razem”.

## Czego to nie załatwi

- Szablon i `AGENTS.md` podpowiadają, nie wymuszają.
- Hook i checki w CI sprawdzają formę, nie prawdę: czy sekcje są wypełnione i czy odstępstwo jest zgłoszone. Nie sprawdzą, czy w „Odstępstwach” jest cała prawda. Wzorzec pasujący do wszystkiego (`**`, `*`) nie liczy się jako zgłoszenie, ale szeroki katalog typu `src/` już tak.
- „Zapytaj, zanim zrobisz” jest tu tylko etykietą. Akceptacji planu przed startem nic nie wymusza: `AGENTS.md.fragment` prosi agenta o pytanie, a przy merge'u pilnuje tego recenzja z `CODEOWNERS` (w przykładzie migracje i `package.json`). Prawdziwa bramka przed startem to proces poza repo: zadanie dla agenta rusza dopiero po akceptacji planu.
- Testy mutacyjne mówią, czy testy reagują na zmiany w kodzie, a nie, czy zmiana jest pożądana. W przykładzie #482 `rounding.ts` ma 100%, a zmiana `Math.round` → `Math.floor` i tak jest błędem.
- Recenzent AI komentuje, nie decyduje. Powtarza to, co autor napisał w opisie.

W kategorii „Sprawdzamy razem” dalej czyta człowiek. Celem jest czytać kilka PR-ów zamiast czterdziestu. „Trzy z czterdziestu” to scenariusz z webinaru, nie zmierzony wynik: ile wyjdzie u was, zależy od tego, jaka część zmian dotyka ścieżek z „Sprawdzamy razem”. Zmierz to po dwóch tygodniach na etykietach triage'u (ile PR-ów w każdej kategorii) i na odsetku cofniętych zmian.

## Dalej, po świętach

- [`docs/testy-mutacyjne.md`](docs/testy-mutacyjne.md): narzędzia dla innych języków.
- [`docs/maly-pr-i-cofanie.md`](docs/maly-pr-i-cofanie.md): stosy PR-ów, „Jak cofnąć”, wdrożenie najpierw dla małej grupy.

## Licencja

MIT, zobacz [LICENSE](LICENSE).
