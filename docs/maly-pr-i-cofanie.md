# Mały PR, stosy i cofanie

## Mały PR

Mały PR da się przeczytać, zrozumieć i cofnąć. Duży jest zatwierdzany po przewinięciu. Pomaga: małe zadania na wejściu, check, który ostrzega powyżej kilkuset zmienionych linii, i akceptacja planu przed startem przy zmianach z kategorii „Zapytaj, zanim zrobisz”.

## Stosy PR-ów w GitHubie

Gdy zmiany nie da się zrobić małą, podziel ją na kilka PR-ów ułożonych jeden na drugim (stacked pull requests, natywnie w GitHubie od października 2026). Każdy PR celuje w gałąź PR-a pod nim, recenzujesz je osobno, a po merge'u dolnego górne same się przestawiają. W CLI: rozszerzenie `gh stack`. Ograniczenie: wszystkie gałęzie w jednym repo, bez forków.

Agentowi możesz kazać oddać dużą zmianę jako stos, każdy PR z jedną odpowiedzialnością. Zmiana zaokrąglania z przykładu #482 jako osobny PR na kilka linii byłaby nie do przeoczenia.

## Jak cofnąć

Minimum: każdą zmianę da się cofnąć jedną komendą i ta komenda jest w opisie PR-a (sekcja „Jak cofnąć”), np. `git revert <sha>` i ponowne wdrożenie.

Więcej:
- **flagi funkcji**: nowa funkcja jest wyłączana flagą, bez wdrożenia;
- **wdrożenie najpierw dla małej grupy** (canary): 1% → 5% → 50% → 100%, z automatycznym cofnięciem;
- canary patrzy na błędy techniczne **i** na metrykę biznesową (np. średnią wartość koszyka). Zmiana zaokrąglania nie podnosi liczby błędów, tylko zmienia kwoty;
- cofnięcie nie naprawia szkody z okna canary: płatności z tego okna trzeba skorygować osobno.

Siatka bezpieczeństwa nie zastępuje przeglądu. To ostatnia warstwa na błędy, które przeszły przez wszystkie poprzednie.
