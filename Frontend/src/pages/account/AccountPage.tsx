import React, { useState, useEffect } from 'react';
import { User, MapPin, Heart, Package, Palette } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { User as UserType, Address, Product } from '../../types/api';
import { apiClient } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export const AccountPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState<UserType | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const { user, refreshUser } = useAuth();

  useEffect(() => {
    loadAccountData();
  }, []);

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone || '',
      });
    }
  }, [profile]);

  const loadAccountData = async () => {
    try {
      setLoading(true);
      const [profileResponse, addressesResponse, favoritesResponse] = await Promise.all([
        apiClient.users.getMyAccount(),
        apiClient.users.getAddresses(),
        apiClient.users.getFavorites(),
      ]);

      setProfile(profileResponse.data);
      setAddresses(addressesResponse.data);
      setFavorites(favoritesResponse.data);
    } catch (error) {
      console.error('Failed to load account data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await apiClient.users.updateMyAccount(formData);
      await refreshUser();
      await loadAccountData();
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading your account...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'favorites', label: 'Favorites', icon: Heart },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy mb-2">My Account</h1>
        <p className="text-gray-600">
          Welcome back, {user?.firstName}! Manage your account settings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-coral text-white'
                      : 'text-navy hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Links */}
          <div className="mt-8 pt-8 border-t">
            <h3 className="text-sm font-semibold text-navy mb-4">Quick Links</h3>
            <div className="space-y-2">
              <a href="/orders" className="block text-sm text-gray-600 hover:text-coral">
                Order History
              </a>
              <a href="/custom-designs" className="block text-sm text-gray-600 hover:text-coral">
                Custom Designs
              </a>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg border p-6">
            {activeTab === 'profile' && (
              <div>
                <h2 className="text-xl font-semibold text-navy mb-6">Profile Information</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="First Name"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                    <Input
                      label="Last Name"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                  <Input
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                  />

                  <div className="flex space-x-4">
                    <Button type="submit" loading={saving}>
                      Save Changes
                    </Button>
                    <Button variant="outline" type="button">
                      Change Password
                    </Button>
                  </div>
                </form>

                {profile && (
                  <div className="mt-8 pt-8 border-t">
                    <h3 className="text-lg font-medium text-navy mb-4">Account Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Member since:</span>
                        <span className="text-navy">
                          {new Date(profile.dateJoined).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last login:</span>
                        <span className="text-navy">
                          {profile.lastLogin 
                            ? new Date(profile.lastLogin).toLocaleDateString()
                            : 'Never'
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-navy">Saved Addresses</h2>
                  <Button size="sm">Add New Address</Button>
                </div>

                {addresses.length === 0 ? (
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-navy mb-2">No addresses saved</h3>
                    <p className="text-gray-600 mb-4">
                      Add an address for faster checkout.
                    </p>
                    <Button>Add Your First Address</Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className="border rounded-lg p-4 hover:border-coral transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-navy">
                                {address.firstName} {address.lastName}
                              </span>
                              {address.isDefault && (
                                <span className="text-xs bg-coral text-white px-2 py-0.5 rounded">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              {address.street}<br />
                              {address.city}, {address.postalCode}<br />
                              {address.country}
                            </p>
                            {address.phone && (
                              <p className="text-sm text-gray-600 mt-1">{address.phone}</p>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm">Delete</Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'favorites' && (
              <div>
                <h2 className="text-xl font-semibold text-navy mb-6">Favorite Products</h2>

                {favorites.length === 0 ? (
                  <div className="text-center py-8">
                    <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-navy mb-2">No favorites yet</h3>
                    <p className="text-gray-600 mb-4">
                      Start browsing and save products you love.
                    </p>
                    <Button>Browse Products</Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {favorites.map((product) => {
                      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
                      const imageUrl = product.mainImageUrl 
                        ? `${API_BASE_URL.replace('/api/v1', '')}${product.mainImageUrl}` 
                        : 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=300';

                      return (
                        <div key={product.id} className="border rounded-lg p-4 hover:border-coral transition-colors">
                          <div className="flex space-x-3">
                            <img
                              src={imageUrl}
                              alt={product.name}
                              className="w-16 h-16 object-cover rounded-lg"
                              onError={(e) => {
                                const img = e.target as HTMLImageElement;
                                img.src = 'https://images.pexels.com/photos/1647976/pexels-photo-1647976.jpeg?auto=compress&cs=tinysrgb&w=300';
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-navy truncate">{product.name}</h3>
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {product.shortDescription}
                              </p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="font-semibold text-navy">
                                  ${product.basePrice.toFixed(2)}
                                </span>
                                <div className="flex space-x-2">
                                  <Button variant="ghost" size="sm">View</Button>
                                  <Button variant="ghost" size="sm">Remove</Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};