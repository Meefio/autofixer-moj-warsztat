# Autofixer: katalog serwisowy auta i mechanik AI (zadanie rekrutacyjne)

Aplikacja Expo (React Native, TypeScript) dla kierowcy: onboarding po VIN, ekran główny z katalogiem serwisowym auta i mechanik AI, który diagnozuje problem i podpowiada części do koszyka. Zadanie rekrutacyjne Autofixer, maks. 2 godziny pracy. Pełna treść zadania: `prywatne/ZADANIE.md`, prompt startowy: `prywatne/PROMPT-START.md`.

## Jak rozmawiasz z Michałem
- Michał dyktuje głosem, więc słowa bywają przekłamane. Czytaj z kontekstu: „wersel” = Vercel, „autofikser” = Autofixer, „expo go” = Expo Go, „antropic” = Anthropic. Pytaj tylko, gdy przekłamanie zmienia działanie.
- Po polsku, krótko: werdykt, nie tok myślenia. Do ok. 5 linii w czacie, reszta w pliku.
- Każda odpowiedź kończy się następnym krokiem. Decyzja = opcje A/B/C z rekomendacją. Pytania numeruj liczbami, numeracja ciągnie się przez całą sesję.
- Najwyżej 3 pytania naraz. Drobne decyzje techniczne podejmujesz sam i mówisz, co wybrałeś. To, co widzi użytkownik (wygląd, teksty, zachowanie), wybiera Michał.
- Rób dokładnie zakres prośby. Nie dokładaj funkcji, o które nie prosił.

## Jak pracujesz
- Najpierw MVP, które działa na emulatorze, potem dopracowanie wyglądu i ruchu. Lepiej mniej, a dopracowane.
- Pracujesz z podagentami, każdy na rozłącznych plikach. Ty dzielisz pracę, scalasz i sprawdzasz. Model podagentów to zawsze `gpt-6.3-astra` (wysoki poziom rozumowania), nigdy inny: wszystko, co tworzy wygląd, idzie do agenta `autofixer-projektant`, a reszta kodu do `autofixer-wykonawca` (oba mają ten model wpisany na stałe). Gdy tworzysz podagenta innego typu, podaj model `gpt-6.3-astra` jawnie.
- Commit po każdym skończonym kroku (jedna rzecz = jeden commit, opis po angielsku). Push tylko do tego repo; nic publicznie bez „tak” Michała.
- Przed „gotowe”: `npx expo lint` i `npx tsc --noEmit` przechodzą, aplikacja startuje (`npx expo start`).
- Klucz `ANTHROPIC_API_KEY` jest już ustawiony w projekcie Vercel `autofixer-moj-warsztat` (folder jest z nim połączony). Nie pobieraj zmiennych z Vercela na dysk (bez `vercel env pull`) i nie zapisuj klucza lokalnie; asystenta testuj przez funkcję wdrożoną na Vercelu (preview). Nie czytasz plików `.env` i nie wypisujesz kluczy.
- Bez Chrome i Playwright.

## Wygląd
- Kolory i logo: marka Autofixer (granat #1b2431, pomarańcz #ea580c jako jedyny mocny akcent, tło #fafafa, karty #ffffff, statusy #34a853 / #ea4335), logo w `inspiracje/logo-autofixer-*.svg`, Montserrat w nagłówkach, systemowy krój w tekście.
- Styl: `DESIGN.md` (Apple, z getdesign.md) jako baza układu, odstępów, ruchu i spokoju (kolory bierzesz z marki Autofixer, nie z DESIGN.md). Natywne iPhone: dolny pasek zakładek, duże tytuły, systemowe gesty, haptyka.
- Inspiracja układu: tylko `inspiracje/mybmw-1.png` i `inspiracje/mybmw-2.png` (aplikacja My BMW). Nie kopiuj 1:1, weź z nich hierarchię: stan auta na górze, karty z jedną liczbą, rząd akcji, dolny pasek.
- Premium, bez „AI slopu”: bez fioletowych gradientów, poświaty, emoji jako ikon, tekstu w gradiencie, pulsujących elementów, etykiet wielkimi literami.

## Expo zmienia się często
- Przed kodem dotykającym API Expo albo React Native przeczytaj wersję `expo` w `package.json` i dokumentację tej wersji: `https://docs.expo.dev/versions/v<major>.0.0/` oraz `https://docs.expo.dev/llms.txt`. Nie pisz z pamięci.
- Paczki instaluj przez `npx expo install <paczka>`. Nawigacja: Expo Router (`src/app/`).
- Nie twórz ręcznie folderów `ios/` i `android/`.

## Na koniec (do odesłania)
- `README.md`: jak uruchomić w emulatorze, decyzje (3-5 zdań), workflow z AI (narzędzia, co Michał sprawdził i poprawił sam), co dalej, gdyby był czas.
- `docs/sesja-ai.md`: zrzut tej sesji (prompty i odpowiedzi) z plików sesji Codexa. Bez tego Autofixer nie ocenia zadania.
- Nagranie 30-60 s z emulatora robi Michał.
