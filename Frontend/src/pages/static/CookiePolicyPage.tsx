import React from 'react';

export const CookiePolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 text-gray-700 leading-relaxed">
    <header className="space-y-2">
      <p className="text-sm uppercase tracking-[0.4em] text-coral">Cookie policy</p>
      <h1 className="text-4xl font-bold text-navy">Polityka cookies</h1>
    </header>
    <p>
      Strona wykorzystuje pliki cookies w celu zapewnienia poprawnego działania serwisu,
      analizy ruchu oraz personalizacji treści marketingowych. Cookies możesz samodzielnie
      kontrolować w ustawieniach przeglądarki.
    </p>
    <p>
      Używamy cookies własnych (np. zapamiętanie koszyka) oraz zewnętrznych dostawców
      analityki i reklam. Brak zgody na cookies może ograniczyć niektóre funkcje sklepu,
      ale w każdej chwili możesz wycofać zgodę i usunąć zapisane pliki.
    </p>
  </div>
);
