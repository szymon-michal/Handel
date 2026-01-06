import React, { useEffect, useRef, useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/api';
import { Product } from '../../types/api';

type Suggestion = {
  name: string;
  slug: string;
  image?: string | null;
};

const FALLBACK_SUGGESTIONS: Suggestion[] = [
  { name: 'Plakat Filmowy Pulp Fiction', slug: 'plakat-pulp-fiction' },
  { name: 'Naklejka Gwiezdne Wojny Logo', slug: 'naklejka-star-wars' },
  { name: 'Rama Drewniana Dąb 30x40cm', slug: 'rama-dab-30x40' },
  { name: 'Plakat Motywacyjny Cel', slug: 'plakat-cel-motywacyjny' },
  { name: 'Plakat Vintage Car', slug: 'plakat-vintage-car' },
];

const buildImageUrl = (url?: string | null) => {
  if (!url) return null;
  if (url.startsWith('http')) {
    return url;
  }
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
  return `${base.replace('/api/v1', '')}${url}`;
};

export const ProductSearch: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>(FALLBACK_SUGGESTIONS);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions(FALLBACK_SUGGESTIONS);
      setLoading(false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await apiClient.products.getProducts({
          search: query.trim(),
          page: 0,
          size: 5,
        });
        const items = ((response as any).items ?? response ?? []) as Product[];
        if (!controller.signal.aborted) {
          const normalized = items.map((item) => ({
            name: item.name,
            slug: item.slug,
            image: buildImageUrl(
              (item as any).mainImageUrl ?? item.images?.[0]?.url ?? null
            ),
          }));
          setSuggestions(normalized.length > 0 ? normalized : FALLBACK_SUGGESTIONS);
        }
      } catch (error) {
        console.error('Search failed:', error);
        if (!controller.signal.aborted) {
          setSuggestions(FALLBACK_SUGGESTIONS);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    setIsOpen(false);
  };

  const handleSelect = (slug: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/products/${slug}`);
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <form onSubmit={handleSubmit} className="flex items-center bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm focus-within:border-coral focus-within:ring-2 focus-within:ring-coral/20 transition">
        <Search className="h-4 w-4 text-gray-400 mr-2" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Szukaj produktów..."
          className="flex-1 outline-none text-sm text-navy placeholder:text-gray-400"
        />
        {loading && <Loader2 className="h-4 w-4 text-coral animate-spin" />}
      </form>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-30 mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
          <ul className="max-h-72 overflow-auto divide-y divide-gray-100">
            {suggestions.map((suggestion) => (
              <li
                key={suggestion.slug}
                className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-light-gray/70"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(suggestion.slug)}
              >
                {suggestion.image ? (
                  <img
                    src={suggestion.image}
                    alt={suggestion.name}
                    className="h-10 w-10 rounded-lg object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="h-10 w-10 rounded-lg bg-light-gray flex items-center justify-center text-gray-400 text-sm">
                    🖼️
                  </div>
                )}
                <span className="text-sm text-navy">{suggestion.name}</span>
              </li>
            ))}
          </ul>
          <div className="px-4 py-2 text-xs text-gray-500">
            Wpisz nazwę produktu lub wybierz jedną z podpowiedzi.
          </div>
        </div>
      )}
    </div>
  );
};
