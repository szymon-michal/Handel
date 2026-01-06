import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Palette, Truck, Shield, Star } from 'lucide-react';
import { Product, Category } from '../types/api';
import { apiClient } from '../services/api';
import { Button } from '../components/ui/Button';
import { ProductGrid } from '../components/product/ProductGrid';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Curated fallback artwork for homepage category tiles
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
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      setLoading(true);
      
      // Load featured products and categories in parallel
      const [productsResponse, categoriesResponse] = await Promise.all([
        apiClient.products.getProducts({  page: 0,   size: 12, sort: 'createdAt,desc' }),
        apiClient.categories.getCategories(),
      ]);

       setFeaturedProducts(productsResponse.items);
      setCategories(categoriesResponse.items ?? []);
    } catch (error) {
      console.error('Failed to load home data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-light-gray to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-bold text-navy leading-tight">
                  Twoja ściana,
                  <br />
                  <span className="text-coral">Twoja historia</span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Modern wall decorations – posters & DIY stickers in many styles.
                  From A5 up to 3m x 2m wall-filling prints.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link to="/products">
                  <Button size="lg" className="w-full sm:w-auto">
                    Shop Posters
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/custom-designs">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    <Palette className="mr-2 h-5 w-5" />
                    Custom Design
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-coral/10 to-navy/10 rounded-full flex items-center justify-center">
                <div className="text-8xl">🦎</div>
              </div>
              <div className="absolute -top-4 -right-4 bg-coral text-white px-4 py-2 rounded-full text-sm font-medium">
                Kameleon Dekorator
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-coral/10 rounded-full flex items-center justify-center mx-auto">
              <Palette className="h-8 w-8 text-coral" />
            </div>
            <h3 className="text-xl font-semibold text-navy">Personalized Graphics</h3>
            <p className="text-gray-600">
              Create unique custom designs that reflect your personality and style.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-coral/10 rounded-full flex items-center justify-center mx-auto">
              <Truck className="h-8 w-8 text-coral" />
            </div>
            <h3 className="text-xl font-semibold text-navy">Fast Shipping</h3>
            <p className="text-gray-600">
              Quick and reliable delivery to bring your wall art home safely.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-coral/10 rounded-full flex items-center justify-center mx-auto">
              <Shield className="h-8 w-8 text-coral" />
            </div>
            <h3 className="text-xl font-semibold text-navy">Quality Guarantee</h3>
            <p className="text-gray-600">
              Premium materials and printing for long-lasting beautiful decorations.
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      {(categories?.length  ?? 0) > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold text-navy">Shop by Category</h2>
            <p className="text-gray-600">Discover our wide range of wall decoration styles</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.slice(0, 8).map((category) => {
              const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
              const imageUrl = category.imageUrl 
                ? `${API_BASE_URL.replace('/api/v1', '')}${category.imageUrl}` 
                : categoryImages[category.slug] ?? categoryImages.filmy;

              return (
                <Link
                  key={category.id}
                  to={`/products?category=${category.slug}`}
                  className="group block"
                >
                  <div className="relative overflow-hidden rounded-lg bg-white border shadow-sm hover:shadow-md transition-shadow duration-200">
                    <div className="aspect-square">
                      <img
                        src={imageUrl}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          img.src = 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=400';
                        }}
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-navy group-hover:text-coral transition-colors duration-200">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link to="/categories">
              <Button variant="outline">
                View All Categories
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl font-bold text-navy">Featured Products</h2>
          <p className="text-gray-600">Our newest and most popular wall decorations</p>
        </div>

        {loading ? (
          <div className="flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            <ProductGrid products={featuredProducts} />
            <div className="text-center mt-8">
              <Link to="/products">
                <Button variant="outline">
                  View All Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Testimonials */}
      <section className="bg-light-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold text-navy">What Our Customers Say</h2>
            <p className="text-gray-600">Real reviews from satisfied customers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Anna K.',
                rating: 5,
                comment: 'Amazing quality posters! The custom design service exceeded my expectations. My living room looks incredible now.',
              },
              {
                name: 'Michał P.',
                rating: 5,
                comment: 'Fast delivery and perfect packaging. The 2x3m print looks stunning on our bedroom wall. Highly recommended!',
              },
              {
                name: 'Kasia W.',
                rating: 5,
                comment: 'Great variety of designs and sizes. The personalized poster for my daughter\'s room is exactly what we wanted.',
              },
            ].map((testimonial, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center space-x-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < testimonial.rating
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">"{testimonial.comment}"</p>
                <p className="font-semibold text-navy">— {testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};