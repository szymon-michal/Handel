import React from 'react';

export const AboutPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
    <div className="space-y-3">
      <p className="text-sm uppercase tracking-[0.3em] text-coral">About us</p>
      <h1 className="text-4xl font-bold text-navy">Poznaj historię Dekorillo</h1>
      <p className="text-gray-600">
        Tworzymy dekoracje ścienne, które pomagają wyrazić osobowość w każdym wnętrzu.
      </p>
    </div>
    <div className="space-y-6 text-gray-700 leading-relaxed">
      <p>
        Dekorillo narodziło się z pasji do grafiki i rzemiosła drukarskiego. W ciągu kilku lat
        wypracowaliśmy sieć współpracujących ilustratorów, fotografów oraz drukarni, dzięki czemu
        każdy produkt przechodzi ręczną selekcję jakości. Kameleon w naszym logo symbolizuje
        elastyczność — dostosowujemy formaty, palety kolorów i materiały do Twojej historii.
      </p>
      <p>
        Wierzymy, że odpowiednio dobrany plakat lub fototapeta potrafią zmienić nie tylko ścianę,
        ale również nastrój w domu. Dlatego oferujemy możliwość personalizacji motywów oraz
        konsultacje z grafikami, którzy pilnują, by Twoja wizja zachowała spójność od szkicu po druk.
      </p>
      <p>
        Cała kolekcja powstaje w Polsce, a każdy zakup wspiera lokalne drukarnie i dostawców
        materiałów premium.
      </p>
    </div>
  </div>
);
