const tips = [
  {
    title: 'Zapytaj o pełną wycenę',
    body: 'Poproś warsztat o osobne kwoty za części i robociznę. Ustal, że mechanik zadzwoni przed każdą dodatkową naprawą.',
  },
  {
    title: 'Zapisz przebieg przy wymianie',
    body: 'Zrób zdjęcie licznika w dniu wymiany oleju i zachowaj je razem z fakturą. Łatwiej sprawdzisz, ile kilometrów minęło od wizyty.',
  },
  {
    title: 'Porównaj numery części',
    body: 'W dwóch wycenach ta sama nazwa może oznaczać różne części. Poproś o numery katalogowe i nazwy producentów.',
  },
  {
    title: 'Spisz objawy przed wizytą',
    body: 'Zanotuj, kiedy pojawia się nietypowy dźwięk. Dla mechanika ważne jest, czy słyszysz go po rozruchu, na zakręcie czy na nierównościach.',
  },
  {
    title: 'Policz koszt kilometra',
    body: 'Podziel sumę wydatków z wykresu przez liczbę kilometrów z tego samego okresu. Tak sprawdzisz koszt serwisu na kilometr.',
  },
  {
    title: 'Sprawdź, co obejmuje cena',
    body: 'Przy sezonowej wymianie opon zapytaj, czy cena obejmuje wyważenie kół i nowe wentyle. Porównuj kwoty za cały komplet.',
  },
];

type Tip = (typeof tips)[number];
let remaining: Tip[] = [];
let previous: Tip | undefined;

export function drawTip(): Tip {
  if (!remaining.length) remaining = [...tips];
  // Po rozpoczęciu kolejnej serii poprzednią poradę odkładamy na później.
  const choices = remaining.filter(tip => tip !== previous);
  const selected = choices[Math.floor(Math.random() * choices.length)];
  remaining = remaining.filter(tip => tip !== selected);
  previous = selected;
  return selected;
}
