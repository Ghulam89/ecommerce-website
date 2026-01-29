import { useState, useEffect } from 'react';
import { adminAPI } from '@/utils/api';
import { useSelector } from 'react-redux';

const Dashboard = () => {
  const { userInfo } = useSelector((state) => state.next);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const data = await adminAPI.getDashboard();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-amazon_blue mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Total Users</h3>
          <p className="text-3xl font-bold text-amazon_blue">{stats?.totalUsers || 0}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Total Orders</h3>
          <p className="text-3xl font-bold text-amazon_blue">{stats?.totalOrders || 0}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Total Products</h3>
          <p className="text-3xl font-bold text-amazon_blue">{stats?.totalProducts || 0}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Total Sales</h3>
          <p className="text-3xl font-bold text-green-600">
            ${stats?.totalSales?.toFixed(2) || '0.00'}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold text-amazon_blue mb-4">Pending Payment Approvals</h2>
        <p className="text-3xl font-bold text-yellow-600">{stats?.pendingPayments || 0}</p>
        <p className="text-gray-600 text-sm mt-2">
          <a href="/admin/wallet" className="text-amazon_blue hover:underline">
            Review pending payments →
          </a>
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
