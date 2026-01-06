import React, { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Truck, Shield, RotateCcw, CameraOff, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Product, ProductVariant, Review } from '../types/api';
import { apiClient } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { LoadingScreen } from '../components/ui/LoadingSpinner';

export const ProductDetailPage: React.FC = () => {
 // const { id } = useParams<{ id: string }>();
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const calculatePrice = () => {
    if (!product) return 0;

    const base = Number((product as any).basePrice ?? 0);
    const variantPriceRaw = selectedVariant && (selectedVariant as any).price;
    const variantPrice =
      variantPriceRaw !== undefined && variantPriceRaw !== null
        ? Number(variantPriceRaw)
        : null;

    return Number.isFinite(variantPrice as number) ? (variantPrice as number) : base;
  };

  const currentPriceNumber = Number(calculatePrice() ?? 0);
  const basePriceNumber = Number((product as any)?.basePrice ?? 0);
  const formattedCurrentPrice = currentPriceNumber.toFixed(2);
  const formattedBasePrice =
  Number.isFinite(basePriceNumber) && basePriceNumber > 0
    ? basePriceNumber.toFixed(2)
    : null;

  const { isAuthenticated } = useAuth();
  const { addToCart, isLoading: cartLoading } = useCart();

  useEffect(() => {
    if (slug) {
      loadProduct();
    }
  }, [slug]);


  useEffect(() => {
    if (product && isAuthenticated) {
      checkFavoriteStatus();
    }
  }, [product, isAuthenticated]);

  const loadProduct = async () => {
    if (!slug) return;

    try {
      setLoading(true);

      // 1. Produkt po slug
      const productResponse = await apiClient.products.getProduct(slug);


      const productData =
        (productResponse as any).data ??
        productResponse;

      setProduct(productData);

      // 2. Warianty – backend już je zwraca w szczegółach produktu
      const variantsFromProduct = (productData as any).variants ?? [];
      setVariants(variantsFromProduct);
      if (variantsFromProduct.length > 0) {
        setSelectedVariant(variantsFromProduct[0]);
      }

      // 3. Opinie – jeśli masz endpoint, pobierz po ID produktu
      try {
        const reviewsResp: any = await apiClient.products.getProductReviews(
          String((productData as any).id),
        );
        const reviewItems = reviewsResp.items ?? reviewsResp.data ?? [];
        setReviews(reviewItems);
      } catch {
        setReviews([]);
      }
    } catch (error) {
      console.error('Failed to load product:', error);
      if (error instanceof Error && error.message.includes('404')) {
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  };



  const checkFavoriteStatus = async () => {
    if (!product || !isAuthenticated) return;

    try {
      const response = await apiClient.users.getFavorites();

      // Obsługa różnych kształtów odpowiedzi:
      // - { items: [...] }
      // - { data: [...] }
      // - bez wrappera
      const items =
        (response as any).items ??
        (response as any).data ??
        response ??
        [];

      const favoriteIds = (items as any[]).map((p: any) => p.productId ?? p.id);
      setIsFavorite(favoriteIds.includes(product.id));
    } catch (error) {
      console.error('Failed to check favorite status:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!product || !isAuthenticated) return;

    try {
      if (isFavorite) {
        await apiClient.users.removeFromFavorites(product.id);
        setIsFavorite(false);
      } else {
        await apiClient.users.addToFavorites(product.id);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      await addToCart(
        product.id,
        selectedVariant?.id,
        quantity
      );
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const handleOpenLightbox = (index: number) => {
    if (!allImages.length) return;
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  };

  const handleCloseLightbox = () => setIsLightboxOpen(false);
  const goToPrevImage = () => setLightboxIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  const goToNextImage = () => setLightboxIndex((prev) => (prev + 1) % allImages.length);

  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length 
    : 0;

  if (loading) return <LoadingScreen />;
  if (notFound || !product) return <Navigate to="/404" replace />;

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
  const buildImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${API_BASE_URL.replace('/api/v1', '')}${url}`;
  };
  const productImages = product.images ?? [];
  const allImages = productImages.length > 0 ? productImages : [];
  const descriptionContent =
    (product as any).descLong ??
    product.description ??
    (product as any).descShort ??
    '';
  const hasDescription = Boolean(descriptionContent?.trim());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
            {allImages.length > 0 ? (
              <button
                type="button"
                onClick={() => handleOpenLightbox(selectedImageIndex)}
                className="w-full h-full"
              >
                <img
                  src={buildImageUrl(allImages[selectedImageIndex]?.url) || 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=800'}
                  alt={allImages[selectedImageIndex]?.altText || product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    img.src = 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=800';
                  }}
                />
              </button>
            ) : (
              <div className="text-center text-gray-500 space-y-2">
                <CameraOff className="h-12 w-12 mx-auto text-gray-400" />
                <p>Brak zdjęć produktu</p>
              </div>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {allImages.map((image, index) => (
                <button
                  type="button"
                  key={image.id ?? index}
                  onClick={() => {
                    setSelectedImageIndex(index);
                    handleOpenLightbox(index);
                  }}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                    index === selectedImageIndex
                      ? 'border-coral'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <img
                    src={buildImageUrl(image.url) || 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=200'}
                    alt={image.altText || product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      img.src = 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=200';
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-navy">{product.name}</h1>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < averageRating
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              </div>

              {isAuthenticated && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleFavorite}
                  className={isFavorite ? 'text-coral' : 'text-gray-400'}
                >
                  <Heart className={`h-6 w-6 ${isFavorite ? 'fill-current' : ''}`} />
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {product.isPersonalizable && (
                <Badge variant="primary">Personalizable</Badge>
              )}
              {product.tags.map((tag) => (
                <Badge key={tag.id} variant="secondary">
                  {tag.name}
                </Badge>
              ))}
            </div>

           <div className="text-3xl font-bold text-navy">
  {formattedCurrentPrice} zł
  {formattedBasePrice && (
    <span className="text-sm text-gray-500 ml-2">
      (Base: {formattedBasePrice} zł)
    </span>
  )}
</div>

          </div>

          {/* Variants */}
          {variants.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-navy">Options</h3>
              
              <div className="grid grid-cols-1 gap-3">
                {variants.map((variant) => {
  const priceModifierNumber =
    variant.priceModifier !== undefined && variant.priceModifier !== null
      ? Number(variant.priceModifier)
      : 0;

  return (
    <button
      key={variant.id}
      onClick={() => setSelectedVariant(variant)}
      className={`p-3 border rounded-lg text-left transition-colors ${
        selectedVariant?.id === variant.id
          ? 'border-coral bg-coral/5'
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="font-medium text-navy">
            {variant.size} • {variant.material} • {variant.orientation}
          </span>
          {priceModifierNumber !== 0 && (
            <span className="text-sm text-gray-600 ml-2">
              {priceModifierNumber > 0 ? '+' : ''}
              {priceModifierNumber.toFixed(2)} zł
            </span>
          )}
        </div>
        <div className="text-sm text-gray-600">
          Stock: {variant.stockQuantity}
        </div>
      </div>
    </button>
  );
})}

              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-navy">Quantity</label>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              //  disabled={selectedVariant && quantity >= selectedVariant.stockQuantity}
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart */}
          <div className="space-y-4">
            <Button
              size="lg"
              onClick={handleAddToCart}
              loading={cartLoading}
             // disabled={selectedVariant && selectedVariant.stockQuantity < quantity}
              className="w-full"
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              Add to Cart
            </Button>

            {selectedVariant && selectedVariant.stockQuantity < quantity && (
              <p className="text-sm text-red-600">
                Not enough stock available. Only {selectedVariant.stockQuantity} items left.
              </p>
            )}
          </div>

          {/* Features */}
          <div className="border-t pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3">
                <Truck className="h-5 w-5 text-coral" />
                <div>
                  <p className="font-medium text-navy">Free Shipping</p>
                  <p className="text-sm text-gray-600">On orders over $50</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-coral" />
                <div>
                  <p className="font-medium text-navy">Quality Guarantee</p>
                  <p className="text-sm text-gray-600">Premium materials</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <RotateCcw className="h-5 w-5 text-coral" />
                <div>
                  <p className="font-medium text-navy">Easy Returns</p>
                  <p className="text-sm text-gray-600">30-day return policy</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold text-navy mb-4">Opis produktu</h2>
        <div className="prose prose-gray max-w-none">
          {hasDescription ? (
            descriptionContent.includes('<') ? (
              <div
                className="text-gray-600"
                dangerouslySetInnerHTML={{ __html: descriptionContent }}
              />
            ) : (
              <p className="text-gray-600">{descriptionContent}</p>
            )
          ) : (
            <p className="text-gray-600 italic">
              Jeszcze nie ma opisu, ale dodamy go jak najszybciej. Miłych zakupów!
            </p>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 border-t pt-16">
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-navy mb-4">Customer Reviews</h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < averageRating
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-lg font-medium">{averageRating.toFixed(1)}</span>
              <span className="text-gray-600">({reviews.length} reviews)</span>
            </div>
          </div>

          {reviews.length === 0 ? (
            <p className="text-gray-600 italic">
              Brak komentarzy — zostań pierwszym komentującym!
            </p>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border-b pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-navy">{review.userName}</span>
                        {review.isVerified && (
                          <Badge variant="success" size="sm">Verified Purchase</Badge>
                        )}
                      </div>
                      <div className="flex items-center mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-600">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isLightboxOpen && allImages.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6">
          <button
            type="button"
            onClick={handleCloseLightbox}
            className="absolute top-4 right-4 text-white hover:text-coral"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={goToPrevImage}
            className="absolute left-4 text-white hover:text-coral"
          >
            <ChevronLeft className="h-10 w-10" />
          </button>
          <img
            src={buildImageUrl(allImages[lightboxIndex]?.url)}
            alt={allImages[lightboxIndex]?.altText || product.name}
            className="max-h-[80vh] max-w-[80vw] object-contain rounded-lg shadow-2xl"
          />
          <button
            type="button"
            onClick={goToNextImage}
            className="absolute right-4 text-white hover:text-coral"
          >
            <ChevronRight className="h-10 w-10" />
          </button>
        </div>
      )}
    </div>
  );
};