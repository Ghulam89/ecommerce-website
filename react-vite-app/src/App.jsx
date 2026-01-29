import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import RootLayout from '@/components/RootLayout.tsx.tsx';
import AdminLayout from '@/components/admin/AdminLayout';
import { Banner, Products, CategoryProductCards, ProductSliders } from '@/components';
import Cart from '@/pages/Cart';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Wallet from '@/pages/Wallet';
import Orders from '@/pages/Orders';
import Shop from '@/pages/Shop';
import Contact from '@/pages/Contact';
import ProductDetails from '@/pages/ProductDetails';
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminProducts from '@/pages/admin/Products';
import AdminCategories from '@/pages/admin/Categories';
import AdminOrders from '@/pages/admin/Orders';
import AdminWalletApprovals from '@/pages/admin/WalletApprovals';
import AdminContentBranding from '@/pages/admin/ContentBranding';
import AdminLogin from '@/pages/admin/AdminLogin';
import { productsAPI } from '@/utils/api';

function HomePage() {
  const [searchParams] = useSearchParams();
  const [productData, setProductData] = useState([]);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || '';
  const subCategory = searchParams.get('subCategory') || '';

  useEffect(() => {
    async function fetchProducts() {
      try {
        const params = {};
        if (category) params.category = category;
        if (subCategory) params.subCategory = subCategory;
        const data = await productsAPI.getAll(params);
        setProductData(data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setProductData([]);
      } finally {
        setLoading(false);
      }
    }
    setLoading(true);
    fetchProducts();
  }, [category, subCategory]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading products...</div>
      </div>
    );
  }

  return (
    <main>
      <div className="max-w-screen max-auto">
        <Banner />
        {category || subCategory ? (
          // Show filtered products when category/subCategory is selected
          <div className="md:-mt-20 relative lgl:-mt-20 xl:-mt-60 z-20 mb-10">
            <Products productData={productData} />
          </div>
        ) : (
          // Show category-wise product cards on homepage
          <>
            <div className="md:-mt-20 relative lgl:-mt-20 xl:-mt-60 z-20 mb-10">
              <CategoryProductCards />
            </div>
            {/* Product Sliders - Featured and All Products */}
            <ProductSliders />
          </>
        )}
      </div>
    </main>
  );
}

function App() {
  return (
    <div className="font-bodyFont bg-gray-100 min-h-screen">
      <Routes>
        {/* Public Routes */}
        <Route
          path="/*"
          element={
            <RootLayout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/wallet" element={<Wallet />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/contact" element={<Contact />} />
              </Routes>
            </RootLayout>
          }
        />

        {/* Admin Routes */}
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route
          path="/admin/*"
          element={
            <Routes>
              <Route path="login" element={<AdminLogin />} />
              <Route
                path="*"
                element={
                  <AdminLayout>
                    <Routes>
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="products" element={<AdminProducts />} />
                      <Route path="categories" element={<AdminCategories />} />
                      <Route path="orders" element={<AdminOrders />} />
                      <Route path="wallet" element={<AdminWalletApprovals />} />
                      <Route path="content" element={<AdminContentBranding />} />
                      <Route path="" element={<Navigate to="/admin/dashboard" replace />} />
                    </Routes>
                  </AdminLayout>
                }
              />
            </Routes>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
