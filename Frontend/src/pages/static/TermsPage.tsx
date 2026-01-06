import React from 'react';

export const TermsPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 text-gray-700 leading-relaxed">
    <header className="space-y-2">
      <p className="text-sm uppercase tracking-[0.4em] text-coral">Terms of service</p>
      <h1 className="text-4xl font-bold text-navy">Regulamin sklepu</h1>
    </header>
    <p>
      Regulamin określa warunki zakupów w sklepie Dekorillo. Składając zamówienie, akceptujesz
      niniejsze zasady, w tym sposób płatności, dostawy oraz procedurę zwrotów.
    </p>
    <p>
      Ceny podane na stronie są cenami brutto w PLN. Umowa sprzedaży zostaje zawarta po otrzymaniu
      przez Ciebie maila z potwierdzeniem zamówienia. W przypadku personalizacji zastrzegamy sobie
      prawo do odmowy realizacji projektów naruszających prawa autorskie lub dobre obyczaje.
    </p>
    <p>
      Wszelkie spory rozpatrywane są przez właściwy sąd powszechny. Konsument może skorzystać
      z pozasądowych metod rozstrzygania sporów (platforma ODR UE).
    </p>
  </div>
);
