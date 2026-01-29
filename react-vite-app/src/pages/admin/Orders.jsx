import { useState, useEffect } from 'react';
import { ordersAPI } from '@/utils/api';
import { useSelector } from 'react-redux';
import FormattedPrice from '@/components/FormattedPrice';

const Orders = () => {
  const { userInfo } = useSelector((state) => state.next);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await ordersAPI.getAll();
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, orderStatus, paymentStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, { orderStatus, paymentStatus });
      fetchOrders();
    } catch (error) {
      alert(error.message || 'Failed to update order status');
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-amazon_blue mb-6">Orders Management</h1>

      {loading ? (
        <div className="text-center py-8">Loading orders...</div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-6 rounded-lg shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-amazon_blue">
                    Order #{order._id.slice(-8)}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">Customer: {order.user?.name || order.user?.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600">
                    <FormattedPrice amount={order.totalAmount} />
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-semibold mb-2">Order Items:</h4>
                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center border-b pb-2">
                      <div className="flex items-center gap-3">
                        {item.product?.images?.[0] && (
                          <img
                            src={item.product.images[0]}
                            alt={item.product.title}
                            className="w-16 h-16 object-cover rounded"
                          />
                        )}
                        <div>
                          <p className="font-medium">{item.product?.title || 'Product'}</p>
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-semibold">
                        <FormattedPrice amount={item.price * item.quantity} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-semibold mb-2">Shipping Address:</h4>
                <p className="text-sm text-gray-600">
                  {order.shippingAddress?.name || 'N/A'}
                  <br />
                  {order.shippingAddress?.address || ''}
                  <br />
                  {order.shippingAddress?.city || ''}, {order.shippingAddress?.country || ''}
                  <br />
                  {order.shippingAddress?.zipCode || ''}
                </p>
              </div>

              <div className="flex gap-4 items-center">
                <div>
                  <label className="block text-sm font-medium mb-1">Order Status</label>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusUpdate(order._id, e.target.value, order.paymentStatus)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Payment Status</label>
                  <select
                    value={order.paymentStatus}
                    onChange={(e) => handleStatusUpdate(order._id, order.orderStatus, e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <div className="ml-auto">
                  <span
                    className={`px-3 py-1 rounded text-sm ${
                      order.orderStatus === 'delivered'
                        ? 'bg-green-100 text-green-800'
                        : order.orderStatus === 'cancelled'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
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
