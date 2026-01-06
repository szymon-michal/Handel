import React from 'react';

const FAQ_ITEMS = [
  {
    q: 'Czy mogę zamówić plakat w nietypowym rozmiarze?',
    a: 'Tak, napisz do nas z wymiarami, a grafik dopasuje projekt i wyceni indywidualnie.',
  },
  {
    q: 'Jak długo trwa realizacja personalizacji?',
    a: 'Pierwszą wizualizację przesyłamy w ciągu 48 godzin od otrzymania briefu.',
  },
  {
    q: 'Czy kolory na wydruku będą identyczne z ekranem?',
    a: 'Korygujemy paletę pod druk, dlatego mogą wystąpić subtelne różnice. Każdy projekt przechodzi kontrolę kolorystyczną.',
  },
  {
    q: 'Czy mogę śledzić przesyłkę?',
    a: 'Tak, po spakowaniu zamówienia wysyłamy link trackingowy kuriera lub paczkomatu.',
  },
];

export const FaqPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
    <header className="space-y-2">
      <p className="text-sm uppercase tracking-[0.4em] text-coral">FAQ</p>
      <h1 className="text-4xl font-bold text-navy">Najczęstsze pytania</h1>
    </header>
    <div className="space-y-4">
      {FAQ_ITEMS.map((item) => (
        <details key={item.q} className="border rounded-2xl p-4 space-y-2">
          <summary className="font-semibold text-navy cursor-pointer">{item.q}</summary>
          <p className="text-gray-600">{item.a}</p>
        </details>
      ))}
    </div>
  </div>
);
