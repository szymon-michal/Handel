import React from 'react';

export const ShippingInfoPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
    <header className="space-y-2">
      <p className="text-sm uppercase tracking-[0.4em] text-coral">Shipping info</p>
      <h1 className="text-4xl font-bold text-navy">Wysyłka i dostawa</h1>
    </header>
    <section className="space-y-4 text-gray-700 leading-relaxed">
      <p>
        Zamówienia przygotowujemy w ciągu 1–2 dni roboczych. Produkty personalizowane wymagają
        akceptacji projektu, dlatego termin liczymy od momentu zatwierdzenia wizualizacji.
      </p>
      <ul className="list-disc pl-5 space-y-2">
        <li>Kurier DPD/GLS — 15,99 zł, czas dostawy 1–2 dni.</li>
        <li>Paczkomaty InPost — 9,99 zł, czas dostawy 2 dni.</li>
        <li>Odbiór w studiu Warszawa — bezpłatny po wcześniejszym umówieniu.</li>
      </ul>
      <p>
        Darmowa dostawa obowiązuje od 149 zł. O statusie przesyłki informujemy mailowo wraz z linkiem
        do śledzenia paczki.
      </p>
    </section>
  </div>
);
