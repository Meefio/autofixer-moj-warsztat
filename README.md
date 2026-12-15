# Mój warsztat · Autofixer

Aplikacja Expo dla kierowcy: onboarding po VIN albo wyborze marki, ekran auta z wydatkami, przebiegiem, tankowaniem i historią napraw, mechanik AI, który dopytuje o objawy i dobiera części do koszyka, oraz profil kierowcy.

## Ekran główny: co i dlaczego

Na górze jest spokojny stan auta: awatar modelu rozpoznanego z VIN, rocznik, silnik i moc. Pod nim kafle z jedną liczbą (przebieg, spalanie), więc kierowca widzi stan auta bez czytania. Główną akcją jest mechanik AI. Opisuje się mu objaw własnymi słowami, a on podaje pewność diagnozy i części pasujące do tego auta. Niżej są akcja serwisowa dla tego VIN, wydatki w tym miesiącu z wykresem miesięcy i porada w wysuwanym panelu. Kierowca sam rozumie, co się dzieje z autem, ile ono kosztuje i co kupić, zanim pojedzie do warsztatu. To jest niezależność kierowcy, o którą chodzi w misji Autofixera.

## Jak uruchomić (emulator Android)

1. Node 22, Android Studio z emulatorem (testowane na Pixelu) i Expo Go dla SDK 58.
2. `npm install`
3. `npx expo start --android`
4. Na ekranie startowym „Wpisz przykładowy numer VIN”. Czat łączy się z gotowym API na Vercelu, więc nie potrzebuje klucza lokalnie.

Kontrola: `npx expo lint` i `npx tsc --noEmit`.

## Decyzje

- Jeden fikcyjny profil auta (Jaguar XF 2.0, 2018) i lokalny katalog części. Dane są w `src/data`, więc aplikacja działa bez backendu poza czatem.
- Funkcja na Vercelu to świadomy wyjątek od „bez backendu”: klucz API modelu nie może trafić do aplikacji, bo każdy mógłby go z niej wyciągnąć. Funkcja tylko przekazuje rozmowę do modelu i niczego nie zapisuje.
- Mechanik AI to prawdziwy model (Claude Sonnet 5.5) przez funkcję na Vercelu (`api/chat.ts`, AI SDK). Odpowiedź płynie strumieniem, model dobiera część narzędziem `matchPart`, a do koszyka trafia ona dopiero po kliknięciu kierowcy. Bez gotowych scenariuszy.
- Bezpieczeństwo API: walidacja całej rozmowy przed modelem, odrzucanie wiadomości wyglądających na VIN (sprawdza też aplikacja przed wysyłką), limit rozmiaru, limit zapytań na IP (reguła WAF Vercela i dodatkowy limit w każdej instancji funkcji), brak logowania treści rozmów.
- Wygląd: marka Autofixer, hierarchia z My BMW (stan auta na górze, karty z jedną liczbą, dolny pasek), spokojny ruch i haptyka.
- Wydatki, tankowania i przebieg wpisane w aplikacji żyją w pamięci do jej zamknięcia. Spalanie liczy się z tankowania i przyrostu przebiegu.

## Workflow z AI

- Codex (GPT) zaplanował pracę i zrobił pierwszą falę równolegle w podagentach: onboarding VIN, ekran auta, porady, szkic API i czatu.
- Po wyczerpaniu limitu konta Codexa integrację przejął Claude Code (Opus): dokończył czat, wdrożył API, testował na emulatorze, a dwa podagenty Claude zrobiły poprawki ekranu auta i dodawanie wydatków.
- Gemini wygenerował ilustrację auta.
- Autor sam ustalał zakres i wygląd po zrzutach z emulatora: większy napis modelu za autem, moc w danych, wyżej koszty, interaktywny wykres miesięcy, dodawanie wydatków i tankowań, aktualizacja przebiegu, lista części w czacie, pasek zakładek i profil, karta wyboru marki, poprawka gestu w panelu porad, ukrycie przycisku narzędzi Expo Go do nagrania. Grafikę powitalną przygotował w Gemini.

## Ograniczenia

- API ma limit 6 wiadomości na minutę z jednego IP (reguła WAF w projekcie Vercel, poza repozytorium).
- Koszyk i wydatki nie są zapisywane na stałe.
- Brak logowania i prawdziwego zamówienia, katalog ma kilka części do jednego auta.

## Co dalej

- Langfuse: śledzenie rozmów z mechanikiem, kosztu i jakości odpowiedzi oraz wersjonowanie promptu.
- PostHog: lejek od VIN przez czat do koszyka i miejsca, w których kierowcy rezygnują.
- PostHog do błędów mechanika (tylko opis, bez implementacji): aplikacja wysyła zdarzenie `mechanic_error` z polami `status` (kod HTTP albo `network`), `stage` (połączenie, strumień, przerwana odpowiedź) i `duration_ms` (czas od wysłania pytania). Alert w PostHogu przy więcej niż N takich zdarzeniach w 5 minut, czyli sygnał, że model, limit albo funkcja na Vercelu przestały działać.
- Wybór drugiego auta w garażu i trwały zapis wydatków.
- Prawdziwe rozmycie pod paskiem zakładek na Androidzie (expo-blur z BlurTargetView); teraz pasek jest jasny i prawie nieprzezroczysty.
- Prawdziwy katalog części po VIN zamiast lokalnej listy.
