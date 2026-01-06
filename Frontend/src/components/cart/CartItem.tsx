import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem as CartItemType } from '../../types/api';
import { Button } from '../ui/Button';

const toNumber = (value?: number | string) => {
  if (value === undefined || value === null) return 0;
  const parsed = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isFinite(parsed) ? parsed : 0;
};

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
  loading?: boolean;
}

export const CartItem: React.FC<CartItemProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
  loading = false,
}) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

  // API sometimes returns a nested product (frontend shape) or a flat shape with productName.
  const productName = item.product?.name ?? item.productName ?? 'Product';
  const productSlug = item.product?.slug;
  const productId = item.product?.id ?? item.productId;
  const variantDescription = item.variant
    ? `${item.variant.size} • ${item.variant.material} • ${item.variant.orientation}`
    : item.variantDescription;

  const mainImage = item.product?.mainImageUrl;
  const imageUrl = mainImage
    ? `${API_BASE_URL.replace('/api/v1', '')}${mainImage}`
    : 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=200';

  return (
    <div className="flex items-center space-x-4 p-4 border-b last:border-b-0">
      {/* Product Image */}
      <Link to={productSlug ? `/products/${productSlug}` : `/products/${productId ?? ''}`} className="flex-shrink-0">
        <img
          src={imageUrl}
          alt={productName}
          className="w-20 h-20 object-cover rounded-lg"
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            img.src = 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=200';
          }}
        />
      </Link>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <Link
          to={productSlug ? `/products/${productSlug}` : `/products/${productId ?? ''}`}
          className="font-medium text-navy hover:text-coral transition-colors duration-200"
        >
          {productName}
        </Link>

        {variantDescription && (
          <p className="text-sm text-gray-600 mt-1">{variantDescription}</p>
        )}

        <p className="text-lg font-semibold text-navy mt-1">
          ${toNumber(item.unitPrice).toFixed(2)}
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
          disabled={loading || item.quantity <= 1}
          className="p-1"
        >
          <Minus className="h-4 w-4" />
        </Button>
        
        <span className="w-12 text-center font-medium">
          {item.quantity}
        </span>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
          disabled={loading}
          className="p-1"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Total Price */}
      <div className="text-right">
        <p className="font-semibold text-navy">
          ${toNumber(item.totalPrice).toFixed(2)}
        </p>
      </div>

      {/* Remove Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onRemove(item.id)}
        disabled={loading}
        className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
};