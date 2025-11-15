import React from 'react';
import { Category, Tag } from '../../types/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface ProductFiltersProps {
  categories: Category[];
  tags: Tag[];
  filters: {
    categorySlug?: string;
    tag?: string;
    personalizable?: boolean;
    minPrice?: number;
    maxPrice?: number;
    sort: string;
  };
  onFilterChange: (filters: any) => void;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories,
  tags,
  filters,
  onFilterChange,
}) => {
  const handleClearFilters = () => {
    onFilterChange({
      categorySlug: undefined,
      tag: undefined,
      personalizable: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      sort: 'name',
    });
  };

  const hasActiveFilters = Boolean(
    filters.categorySlug ||
    filters.tag ||
    filters.personalizable ||
    filters.minPrice ||
    filters.maxPrice
  );

  return (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-navy">Filters</h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleClearFilters}>
            Clear All
          </Button>
        )}
      </div>

      {/* Sort */}
      <div>
        <label className="block text-sm font-medium text-navy mb-2">Sort By</label>
        <select
          value={filters.sort}
          onChange={(e) => onFilterChange({ ...filters, sort: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral/50 focus:border-coral"
        >
          <option value="name">Name A-Z</option>
          <option value="-name">Name Z-A</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
          <option value="-createdAt">Newest First</option>
          <option value="createdAt">Oldest First</option>
        </select>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-navy mb-2">Category</label>
          <select
            value={filters.categorySlug || ''}
            onChange={(e) => onFilterChange({ 
              ...filters, 
              categorySlug: e.target.value || undefined 
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral/50 focus:border-coral"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-navy mb-2">Tag</label>
          <select
            value={filters.tag || ''}
            onChange={(e) => onFilterChange({ 
              ...filters, 
              tag: e.target.value || undefined 
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral/50 focus:border-coral"
          >
            <option value="">All Tags</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.slug}>
                {tag.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Range */}
      <div>
        <label className="block text-sm font-medium text-navy mb-2">Price Range</label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => onFilterChange({ 
              ...filters, 
              minPrice: e.target.value ? parseFloat(e.target.value) : undefined 
            })}
          />
          <Input
            type="number"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => onFilterChange({ 
              ...filters, 
              maxPrice: e.target.value ? parseFloat(e.target.value) : undefined 
            })}
          />
        </div>
      </div>

      {/* Personalizable */}
      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={filters.personalizable || false}
            onChange={(e) => onFilterChange({ 
              ...filters, 
              personalizable: e.target.checked || undefined 
            })}
            className="rounded border-gray-300 text-coral focus:ring-coral/50"
          />
          <span className="text-sm text-navy">Personalizable only</span>
        </label>
      </div>
    </div>
  );
};