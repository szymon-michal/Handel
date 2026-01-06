import React from 'react';

export const PrivacyPolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 text-gray-700 leading-relaxed">
    <header className="space-y-2">
      <p className="text-sm uppercase tracking-[0.4em] text-coral">Privacy policy</p>
      <h1 className="text-4xl font-bold text-navy">Polityka prywatności</h1>
    </header>
    <p>
      Dbamy o bezpieczeństwo danych. Administratorem jest Dekorillo sp. z o.o. z siedzibą
      w Warszawie. Dane przetwarzamy w celu realizacji zamówień, obsługi konta i komunikacji
      marketingowej (na podstawie zgody).
    </p>
    <p>
      Zgodnie z RODO masz prawo dostępu, sprostowania, ograniczenia przetwarzania,
      przenoszenia oraz wniesienia sprzeciwu. Żądania prosimy kierować na adres
      <a className="text-coral ml-1" href="mailto:kontakt@dekorillo.com">kontakt@dekorillo.com</a>.
    </p>
    <p>
      Dane udostępniamy jedynie podmiotom wspierającym nas w logistyce, płatnościach oraz IT.
      Każda taka umowa zawiera klauzule poufności. Szczegółowe informacje o cookies znajdziesz
      w odrębnej polityce.
    </p>
  </div>
);
