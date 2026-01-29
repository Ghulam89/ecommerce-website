import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ordersAPI } from '@/utils/api';
import FormattedPrice from '@/components/FormattedPrice';

const Orders = () => {
  const { userInfo } = useSelector((state) => state.next);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userInfo) {
      setLoading(false);
      return;
    }
    fetchOrders();
  }, [userInfo]);

  const fetchOrders = async () => {
    try {
      setError('');
      setLoading(true);
      const data = await ordersAPI.getMyOrders();
      setOrders(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load your orders');
    } finally {
      setLoading(false);
    }
  };

  if (!userInfo) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-amazon_blue mb-4">My Orders</h1>
        <p className="text-gray-600">
          Please login to view your orders.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-amazon_blue">My Orders</h1>
          <p className="text-sm text-gray-600 mt-1">
            View the status and details of your recent purchases.
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="text-sm text-amazon_blue hover:text-amazon_yellow font-medium flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Refresh
        </button>
      </div>

      {loading && (
        <div className="text-center py-10 text-gray-600">Loading your orders...</div>
      )}

      {error && !loading && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
          <p className="text-lg font-medium text-gray-700 mb-2">You have no orders yet.</p>
          <p className="text-gray-500 text-sm">
            Browse products and place your first order to see it here.
          </p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-amazon_blue">
                    Order #{order._id?.slice(-8)}
                  </h2>
                  <p className="text-sm text-gray-600">
                    Placed on{' '}
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString()
                      : 'N/A'}
                  </p>
                  {order.shippingAddress && (
                    <p className="text-xs text-gray-500 mt-1">
                      Delivering to: {order.shippingAddress.name},{' '}
                      {order.shippingAddress.city}
                    </p>
                  )}
                </div>
                <div className="text-right space-y-1">
                  <p className="text-xl font-bold text-green-600">
                    <FormattedPrice amount={order.totalAmount || 0} />
                  </p>
                  <div className="flex flex-wrap justify-end gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                        order.orderStatus === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : order.orderStatus === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {order.orderStatus || 'pending'}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                        order.paymentStatus === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.paymentStatus === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {order.paymentStatus || 'pending'} payment
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Items in this order
                </h3>
                <div className="space-y-3">
                  {order.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center gap-4 border-b last:border-b-0 border-gray-100 pb-3"
                    >
                      <div className="flex items-center gap-3">
                        {item.product?.images?.[0] && (
                          <img
                            src={item.product.images[0]}
                            alt={item.product.title}
                            className="w-14 h-14 object-cover rounded-md border border-gray-100"
                          />
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {item.product?.title || 'Product'}
                          </p>
                          <p className="text-xs text-gray-500">
                            Qty: {item.quantity} ×{' '}
                            <FormattedPrice amount={item.price} />
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">
                        <FormattedPrice amount={(item.price || 0) * (item.quantity || 1)} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;

