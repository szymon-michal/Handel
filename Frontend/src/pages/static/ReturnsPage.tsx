import React from 'react';

export const ReturnsPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
    <header className="space-y-2">
      <p className="text-sm uppercase tracking-[0.4em] text-coral">Returns & exchanges</p>
      <h1 className="text-4xl font-bold text-navy">Zwroty i reklamacje</h1>
    </header>
    <section className="space-y-4 text-gray-700 leading-relaxed">
      <p>
        Masz 30 dni na odstąpienie od umowy bez podania przyczyny. Wystarczy odesłać produkt
        wraz z formularzem zwrotu i dowodem zakupu. Personalizowane realizacje podlegają wymianie
        w przypadku wady technicznej.
      </p>
      <p className="font-semibold text-navy">Jak zgłosić zwrot?</p>
      <ol className="list-decimal pl-5 space-y-2">
        <li>Napisz na <a className="text-coral" href="mailto:kontakt@dekorillo.com">kontakt@dekorillo.com</a> i podaj numer zamówienia.</li>
        <li>Spakuj produkt w oryginalne opakowanie, dołącz formularz zwrotu.</li>
        <li>Wyślij paczkę na adres studia lub zamów kuriera z naszego panelu.</li>
      </ol>
      <p>
        Reklamacje rozpatrujemy w max. 5 dni roboczych. W przypadku uzasadnionej wady oferujemy
        ponowny wydruk lub pełny zwrot środków.
      </p>
    </section>
  </div>
);
