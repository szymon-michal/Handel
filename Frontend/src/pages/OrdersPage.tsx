import React, { useEffect, useState } from 'react';
import { Calendar, Package, Receipt, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Button } from '../components/ui/Button';

interface OrderListItem {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number | string;
  createdAt: string;
}

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.orders.getOrders();

      const items =
        (response as any).items ??
        (response as any).data ??
        response ??
        [];

      const normalized: OrderListItem[] = (items as any[]).map((o) => ({
        id: String((o as any).id ?? ''),
        orderNumber: (o as any).orderNumber ?? '—',
        status: (o as any).status ?? 'NEW',
        totalAmount: (o as any).totalAmount ?? 0,
        createdAt: (o as any).createdAt ?? new Date().toISOString(),
      }));

      setOrders(normalized);
    } catch (err: any) {
      console.error('Failed to load orders:', err);
      setError('Nie udało się pobrać zamówień. Upewnij się, że jesteś zalogowany.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-coral">Orders</p>
          <h1 className="text-3xl font-bold text-navy">Order History</h1>
          <p className="text-gray-600">Przeglądaj swoje ostatnie zamówienia.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={loadOrders} disabled={loading}>
          <RefreshCw className="h-4 w-4 mr-2" /> Odśwież
        </Button>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="bg-white border rounded-xl p-8 text-center space-y-3 shadow-sm">
          <Package className="h-10 w-10 text-gray-400 mx-auto" />
          <h3 className="text-lg font-semibold text-navy">Brak zamówień</h3>
          <p className="text-gray-600">Zamów coś, a historia pojawi się tutaj.</p>
          <Button variant="outline" onClick={() => navigate('/products')}>
            Przeglądaj produkty
          </Button>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Receipt className="h-4 w-4" />
                  <span>{order.orderNumber}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-600">Status: <span className="font-semibold text-navy">{order.status}</span></p>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-lg font-semibold text-navy">{typeof order.totalAmount === 'number' ? `$${order.totalAmount.toFixed(2)}` : String(order.totalAmount)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
