import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-coral rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">🦎</span>
              </div>
              <span className="text-xl font-bold">Dekorillo</span>
            </div>
            <p className="text-gray-300 text-sm">
              Twoja ściana, Twoja historia
            </p>
            <p className="text-gray-400 text-sm">
              Modern wall decorations – posters & DIY stickers in many styles. 
              From A5 up to 3m x 2m wall-filling prints.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/categories" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/custom-designs" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  Custom Designs
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link to="/returns" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-300 hover:text-coral transition-colors duration-200">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Info</h3>
            <div className="space-y-3 text-sm">
              <a href="mailto:kontakt@dekorillo.com" className="flex items-center space-x-3 text-gray-300 hover:text-coral transition-colors duration-200">
                <Mail className="h-4 w-4 text-coral" />
                <span>kontakt@dekorillo.com</span>
              </a>
              <a href="tel:+48123456789" className="flex items-center space-x-3 text-gray-300 hover:text-coral transition-colors duration-200">
                <Phone className="h-4 w-4 text-coral" />
                <span>+48 123 456 789</span>
              </a>
              <a
                href="https://maps.google.com/?q=Warsaw%20Poland"
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-3 text-gray-300 hover:text-coral transition-colors duration-200"
              >
                <MapPin className="h-4 w-4 text-coral" />
                <span>Warszawa, Polska</span>
              </a>
            </div>

            {/* Social Media */}
            <div className="flex space-x-4 pt-2">
              <a href="https://facebook.com/DekorilloArt" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-coral transition-colors duration-200">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="https://instagram.com/DekorilloStudio" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-coral transition-colors duration-200">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="https://twitter.com/Dekorillo" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-coral transition-colors duration-200">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex space-x-6 text-sm">
              <Link to="/privacy" className="text-gray-400 hover:text-coral transition-colors duration-200">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-coral transition-colors duration-200">
                Terms of Service
              </Link>
              <Link to="/cookies" className="text-gray-400 hover:text-coral transition-colors duration-200">
                Cookie Policy
              </Link>
            </div>
            <p className="text-gray-400 text-sm">
              © 2025 Dekorillo · Autor: Michał Krzeszowski.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};