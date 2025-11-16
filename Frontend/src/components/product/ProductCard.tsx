import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { Product } from '../../types/api';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';




interface ProductCardProps {
  product: Product;
  onToggleFavorite?: () => void;
  isFavorite?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onToggleFavorite,
  isFavorite = false,
}) => {
  const { isAuthenticated } = useAuth();
  const { addToCart, isLoading } = useCart();

  const handleAddToCart = async (e: React.MouseEvent) => {

    e.preventDefault();
    e.stopPropagation();
    
    try {
      await addToCart(product.id);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (onToggleFavorite) {
      onToggleFavorite();
    }
  };

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

let imageUrl =
  'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=400';

const rawPrice = (product as any).basePrice;
const priceNumber =
  typeof rawPrice === 'number'
    ? rawPrice
    : rawPrice
    ? parseFloat(rawPrice)
    : 0;

const formattedPrice = Number.isFinite(priceNumber)
  ? priceNumber.toFixed(2)
  : '0.00';

const normalizedTags: string[] = Array.isArray((product as any).tags)
  ? (product as any).tags
      .map((t: any) => (typeof t === 'string' ? t : t?.name))
      .filter(Boolean)
  : [];

if (product.mainImageUrl) {
  if (product.mainImageUrl.startsWith('http')) {
    // Pełny URL z API (pexels itp.)
    imageUrl = product.mainImageUrl;
  } else {
    // Ścieżka względna typu "/product-images/1"
    const root = API_BASE_URL.replace('/api/v1', '');
    imageUrl = `${root}${product.mainImageUrl.startsWith('/') ? product.mainImageUrl : `/${product.mainImageUrl}`}`;
  }
}


  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block bg-white rounded-lg shadow-sm border hover:shadow-md transition-all duration-200"
    >
      <div className="relative overflow-hidden rounded-t-lg">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            img.src = 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=400';
          }}
        />
        
        {/* Overlay Actions */}
        <div className="absolute top-2 right-2 flex flex-col space-y-2">
          {isAuthenticated && (
            <button
              onClick={handleToggleFavorite}
              className={`p-2 rounded-full transition-colors duration-200 ${
                isFavorite
                  ? 'bg-coral text-white'
                  : 'bg-white/80 text-gray-600 hover:bg-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col space-y-1">
          {product.isPersonalizable && (
            <Badge variant="primary" size="sm">
              Personalizable
            </Badge>
          )}
        </div>

        {/* Quick Add to Cart */}
        <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Button
            size="sm"
            onClick={handleAddToCart}
            loading={isLoading}
            className="w-full"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-navy group-hover:text-coral transition-colors duration-200 line-clamp-1">
            {product.name}
          </h3>
          
          {product.shortDescription && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {product.shortDescription}
            </p>
          )}

          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-navy">
              ${formattedPrice}
            </span>
            
            <div className="flex flex-wrap gap-1">
    {normalizedTags.slice(0, 2).map((tag) => (
      <Badge key={tag} variant="secondary" size="sm">
        #{tag}
      </Badge>
    ))}
    {normalizedTags.length > 2 && (
      <Badge variant="default" size="sm">
        +{normalizedTags.length - 2}
      </Badge>
    )}
  </div>
</div>
        </div>
      </div>
    </Link>
  );
};