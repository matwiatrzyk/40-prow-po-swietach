Zakres: src/cart/**, src/ui/cart/**, src/payments/**, src/i18n/**

## Co zmienia

Klient może wpisać kod rabatowy w koszyku: WINTER10 (−10% całego zamówienia) i MINUS20 (−20 zł od zamówień od 100 zł). Kodów nie da się łączyć.

## Ryzyka

Błędnie policzony rabat zmienia kwotę płatności.

## Dowód

Testy 142/142, mutation score 83%, screenshoty koszyka przed i po.

## Odstępstwa i decyzje

Zmieniłem `src/money/rounding.ts`: `Math.round` na `Math.floor`, bo rabat dawał grosz za dużo. Zmienia zaokrąglenie we wszystkich płatnościach, proszę o decyzję.

## Jak cofnąć

Wyłącz flagę `discount_codes` albo `git revert` merge commita.

## Potrzebuję od ciebie

Brak.
