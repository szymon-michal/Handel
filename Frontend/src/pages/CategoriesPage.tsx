import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Grid2X2, ArrowRight } from 'lucide-react';
import { Category } from '../types/api';
import { apiClient } from '../services/api';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Curated fallback artwork per category slug so kafelki nie pokazują placeholderów
  const categoryImages: Record<string, string> = {
    filmy: 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=900',
    ksiazki: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=900',
    gry: 'https://images.pexels.com/photos/3945653/pexels-photo-3945653.jpeg?auto=compress&cs=tinysrgb&w=900',
    cytaty: 'https://images.pexels.com/photos/414645/pexels-photo-414645.jpeg?auto=compress&cs=tinysrgb&w=900',
    akcja: 'https://images.pexels.com/photos/7991569/pexels-photo-7991569.jpeg?auto=compress&cs=tinysrgb&w=900',
    komedia: 'https://images.pexels.com/photos/821754/pexels-photo-821754.jpeg?auto=compress&cs=tinysrgb&w=900',
    fantastyka: 'https://images.pexels.com/photos/1912342/pexels-photo-1912342.jpeg?auto=compress&cs=tinysrgb&w=900',
    historia: 'https://images.pexels.com/photos/220305/pexels-photo-220305.jpeg?auto=compress&cs=tinysrgb&w=900',
  };

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        const response = await apiClient.categories.getCategories();
        const items =
          (response as any).items ??
          (response as any).data ??
          response ??
          [];
        setCategories(items as Category[]);
      } catch (err) {
        console.error('Failed to load categories:', err);
        setError('Nie udało się pobrać kategorii. Spróbuj ponownie później.');
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

  return (
    <div className="space-y-16">
      <section className="bg-gradient-to-br from-light-gray to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid gap-10 lg:grid-cols-2 items-center">
          <div className="space-y-6">
            <p className="inline-flex items-center text-sm font-semibold uppercase tracking-widest text-coral">
              <Grid2X2 className="mr-2 h-4 w-4" />
              Kategorie
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-navy leading-tight">
              Odkryj styl, który pasuje do Twojej przestrzeni
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed">
              Wybierz kategorię, aby natychmiast zobaczyć produkty dopasowane do Twojego klimatu wnętrza.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products">
                <Button size="lg">
                  Wszystkie produkty
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-coral/10 to-navy/10 rounded-3xl flex items-center justify-center">
              <div className="text-8xl">🖼️</div>
            </div>
            <div className="absolute -top-4 -right-4 bg-navy text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
              {categories.length > 0 ? `${categories.length} kategorii` : '…'}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-navy">Przeglądaj kategorie</h2>
          <p className="text-gray-600">
            Kliknij dowolny kafelek, aby przejść do produktów z wybranego motywu.
          </p>
        </div>

        {loading && (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 border border-red-100 rounded-lg p-6 text-center text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <div className="bg-light-gray rounded-lg p-10 text-center text-gray-600">
            Brak kategorii do wyświetlenia.
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category) => {
              const imageUrl = category.imageUrl
                ? `${API_BASE_URL.replace('/api/v1', '')}${category.imageUrl}`
                : categoryImages[category.slug] ?? categoryImages.filmy;

              return (
                <Link
                  key={category.id}
                  to={`/products?category=${category.slug}`}
                  className="group block"
                >
                  <div className="relative overflow-hidden rounded-2xl bg-white border shadow-sm hover:shadow-lg transition">
                    <div className="aspect-square">
                      <img
                        src={imageUrl}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          img.src =
                            'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=400';
                        }}
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl font-semibold text-navy group-hover:text-coral transition-colors">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                          {category.description}
                        </p>
                      )}
                      <span className="mt-4 inline-flex items-center text-sm font-semibold text-coral">
                        Zobacz produkty
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
