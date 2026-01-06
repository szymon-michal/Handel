import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';

export const ContactPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
    <div className="space-y-3">
      <p className="text-sm uppercase tracking-[0.3em] text-coral">Contact us</p>
      <h1 className="text-4xl font-bold text-navy">Pozostańmy w kontakcie</h1>
      <p className="text-gray-600">
        Odpowiadamy na wiadomości w dni robocze w ciągu 24 godzin.
      </p>
    </div>

    <div className="grid gap-6 md:grid-cols-3">
      <a href="mailto:kontakt@dekorillo.com" className="p-6 rounded-2xl border hover:border-coral transition space-y-3">
        <Mail className="h-6 w-6 text-coral" />
        <p className="text-sm text-gray-500">Email</p>
        <p className="text-navy font-semibold">kontakt@dekorillo.com</p>
      </a>
      <a href="tel:+48123456789" className="p-6 rounded-2xl border hover:border-coral transition space-y-3">
        <Phone className="h-6 w-6 text-coral" />
        <p className="text-sm text-gray-500">Telefon</p>
        <p className="text-navy font-semibold">+48 123 456 789</p>
      </a>
      <a
        href="https://maps.google.com/?q=Plac+Europejski+2+Warszawa"
        target="_blank"
        rel="noreferrer"
        className="p-6 rounded-2xl border hover:border-coral transition space-y-3"
      >
        <MapPin className="h-6 w-6 text-coral" />
        <p className="text-sm text-gray-500">Studio</p>
        <p className="text-navy font-semibold">Plac Europejski 2, Warszawa</p>
      </a>
    </div>

    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-navy">Formularz zapytania</h2>
      <p className="text-gray-600">Wyślij nam brief, a wrócimy z propozycją dekoracji.</p>
      <a
        href="mailto:kontakt@dekorillo.com?subject=Zapytanie%20o%20dekory"
        className="inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-coral text-white hover:bg-coral/90 focus:ring-coral/50 shadow-sm px-6 py-3 text-lg"
      >
        Napisz wiadomość
      </a>
    </div>
  </div>
);
