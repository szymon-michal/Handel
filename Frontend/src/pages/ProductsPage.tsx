import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Grid2x2 as Grid, List } from 'lucide-react';
import { Product, Category, Tag } from '../types/api';
import { apiClient } from '../services/api';
import { usePagination } from '../hooks/usePagination';
import { useAuth } from '../contexts/AuthContext';
import { ProductGrid } from '../components/product/ProductGrid';
import { ProductFilters } from '../components/product/ProductFilters';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const { isAuthenticated } = useAuth();

  const itemsPerPage = 6;
  const currentPage = parseInt(searchParams.get('page') || '1');

const getNormalizedSort = (value: string | null) => {
  if (!value) return 'createdAt,desc';
  if (!value.includes(',')) return `${value},asc`; // np. "name" -> "name,asc"
  return value;
};

const [filters, setFilters] = useState({
  categorySlug: searchParams.get('category') || undefined,
  tag: searchParams.get('tag') || undefined,
  personalizable: searchParams.get('personalizable') === 'true' || undefined,
  minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
  maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
  sort: getNormalizedSort(searchParams.get('sort')),
  search: searchParams.get('search') || undefined,
});

  const {
    totalPages,
    hasNextPage,
    hasPreviousPage,
    goToPage,
    goToPreviousPage,
    goToNextPage,
  } = usePagination({
    totalItems: total,
    itemsPerPage,
    initialPage: currentPage,
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadProducts();
    updateUrlParams();
  }, [filters, currentPage]);

  useEffect(() => {
    if (isAuthenticated) {
      loadFavorites();
    }
  }, [isAuthenticated]);

  const loadInitialData = async () => {
    try {
      const [categoriesResponse, tagsResponse] = await Promise.all([
        apiClient.categories.getCategories(),
        apiClient.tags.getTags(),
      ]);

      // Obsługa różnych kształtów odpowiedzi: { items: [...] } / { data: [...] } / [...]
      const normalizedCategories =
        (categoriesResponse as any).items ??
        (categoriesResponse as any).data ??
        categoriesResponse ??
        [];

      const normalizedTags =
        (tagsResponse as any).items ??
        (tagsResponse as any).data ??
        tagsResponse ??
        [];

      setCategories(normalizedCategories as Category[]);
      setTags(normalizedTags as Tag[]);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  };


const loadProducts = async () => {
  try {
    setLoading(true);

    console.log('[ProductsPage] loading products', {
      page: currentPage,
      size: itemsPerPage,
      filters,
    });

    const response = await apiClient.products.getProducts({
      page: currentPage,      // page=1 -> jak w Postmanie
      size: itemsPerPage,     // np. 6
      ...filters,             // sort domyślnie = createdAt,desc
    });

    const items =
      (response as any).items ??
      [];

    const totalItems =
      (response as any).totalItems ??
      (response as any).total ??
      items.length;

    console.log('[ProductsPage] response items:', items.length, 'total:', totalItems);

    setProducts(items);
    setTotal(totalItems);
  } catch (error) {
    console.error('Failed to load products:', error);
  } finally {
    setLoading(false);
  }
};

  const loadFavorites = async () => {
    try {
      const response = await apiClient.users.getFavorites();

      const items =
        (response as any).items ??
        (response as any).data ??
        response ??
        [];

      setFavorites(
        (items as any[]).map((p) =>
          String((p as any).productId ?? (p as any).id)
        )
      );
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };


  const updateUrlParams = () => {
    const params = new URLSearchParams();

    if (currentPage > 1) params.set('page', currentPage.toString());
    if (filters.categorySlug) params.set('category', filters.categorySlug);
    if (filters.tag) params.set('tag', filters.tag);
    if (filters.personalizable) params.set('personalizable', 'true');
    if (filters.minPrice) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice.toString());
    if (filters.sort && filters.sort !== 'createdAt,desc') { params.set('sort', filters.sort);}
    if (filters.search) params.set('search', filters.search);

    setSearchParams(params);
  };

  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
    goToPage(1); // Reset to first page when filters change
  };

  const handleToggleFavorite = async (productId: string) => {
    if (!isAuthenticated) return;

    try {
      if (favorites.includes(productId)) {
        await apiClient.users.removeFromFavorites(productId);
        setFavorites(prev => prev.filter(id => id !== productId));
      } else {
        await apiClient.users.addToFavorites(productId);
        setFavorites(prev => [...prev, productId]);
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy mb-2">Products</h1>
        <p className="text-gray-600">
          Discover our collection of beautiful wall decorations
        </p>
      </div>

      {/* Search Results Header */}
      {filters.search && (
        <div className="mb-6 p-4 bg-light-gray rounded-lg">
          <p className="text-navy">
            Showing results for "<span className="font-semibold">{filters.search}</span>"
            {total > 0 && <span className="text-gray-600 ml-2">({total} products found)</span>}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden mb-4">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="w-full"
            >
              <Filter className="h-4 w-4 mr-2" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </div>

          <div className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
            <ProductFilters
              categories={categories}
              tags={tags}
              filters={filters}
              onFilterChange={handleFilterChange}
            />
          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">
                Showing {products.length} of {total} products
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="p-2"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="p-2 opacity-50 cursor-not-allowed"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Products */}
          <ProductGrid
            products={products}
            loading={loading}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousPage}
                disabled={!hasPreviousPage}
              >
                Previous
              </Button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(
                  totalPages - 4,
                  Math.max(1, currentPage - 2)
                )) + i;

                if (pageNum > totalPages) return null;

                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === currentPage ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}

              <Button
                variant="outline"
                size="sm"
                onClick={goToNextPage}
                disabled={!hasNextPage}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};