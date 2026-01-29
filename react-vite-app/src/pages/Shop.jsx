import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsAPI, categoriesAPI } from '@/utils/api';
import Products from '@/components/Products';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [productData, setProductData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = searchParams.get('category') || '';
  const subCategory = searchParams.get('subCategory') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    async function fetchInitial() {
      try {
        const cats = await categoriesAPI.getAll();
        setCategories(Array.isArray(cats) ? cats : []);
      } catch {
        // ignore category load errors for now
      }
    }
    fetchInitial();
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError('');
        const params = {};
        if (category) params.category = category;
        if (subCategory) params.subCategory = subCategory;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        const data = await productsAPI.getAll(params);
        setProductData(data || []);
      } catch (err) {
        setError(err.message || 'Failed to load products');
        setProductData([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [category, subCategory]);

  const handleFilterChange = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key === 'category') {
      // when category changes, clear dependent filters
      next.delete('subCategory');
    }
    setSearchParams(next);
  };

  return (
    <main className="max-w-screen-2xl mx-auto px-4 md:px-6 py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Filters sidebar */}
        <aside className="w-full md:w-72 bg-white rounded-xl shadow-sm border border-gray-200 p-4 h-max">
          <h2 className="text-lg font-bold text-amazon_blue mb-4">Filters</h2>

          {/* Category filter as list with radio-style indicator */}
          <div className="mb-5">
            <p className="text-sm font-semibold text-gray-700 mb-2">Category</p>
            <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => handleFilterChange('category', '')}
                className={`w-full flex items-center gap-2 rounded-md px-2 py-1 text-sm ${
                  !category ? 'bg-amazon_blue/5 text-amazon_blue font-semibold' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className={`w-3 h-3 rounded-full border ${!category ? 'bg-amazon_blue border-amazon_blue' : 'border-gray-400'}`} />
                <span>All categories</span>
              </button>
              {categories.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => handleFilterChange('category', String(c._id))}
                  className={`w-full flex items-center gap-2 rounded-md px-2 py-1 text-sm ${
                    String(c._id) === category
                      ? 'bg-amazon_blue/5 text-amazon_blue font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full border flex-shrink-0 ${
                      String(c._id) === category ? 'bg-amazon_blue border-amazon_blue' : 'border-gray-400'
                    }`}
                  />
                  <span className="truncate">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subcategory filter (only when a category is selected and it has subcategories) */}
          {category && (
            <div className="mb-5">
              <p className="text-sm font-semibold text-gray-700 mb-2">Subcategory</p>
              <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => handleFilterChange('subCategory', '')}
                  className={`w-full flex items-center gap-2 rounded-md px-2 py-1 text-xs ${
                    !subCategory ? 'bg-gray-100 text-gray-800 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className={`w-3 h-3 rounded border flex-shrink-0 ${!subCategory ? 'bg-amazon_blue border-amazon_blue' : 'border-gray-400'}`} />
                  <span>All</span>
                </button>
                {categories
                  .find((c) => String(c._id) === category)?.subCategories
                  ?.map((sc) => (
                    <button
                      key={sc.slug}
                      type="button"
                      onClick={() => handleFilterChange('subCategory', sc.slug)}
                      className={`w-full flex items-center gap-2 rounded-md px-2 py-1 text-xs ${
                        subCategory === sc.slug
                          ? 'bg-gray-100 text-amazon_blue font-semibold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span
                        className={`w-3 h-3 rounded border flex-shrink-0 ${
                          subCategory === sc.slug ? 'bg-amazon_blue border-amazon_blue' : 'border-gray-400'
                        }`}
                      />
                      <span className="truncate">{sc.name}</span>
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Price range filter */}
          <div className="mb-4">
            <p className="text-sm font-semibold text-gray-700 mb-2">Price (PKR)</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs"
                placeholder="Min"
              />
              <span className="text-xs text-gray-400">—</span>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs"
                placeholder="Max"
              />
            </div>
          </div>

          {/* Clear filters */}
          <button
            onClick={() => setSearchParams({})}
            className="w-full mt-2 text-xs font-semibold text-gray-600 hover:text-amazon_blue underline"
          >
            Clear all filters
          </button>
        </aside>

        {/* Products list */}
        <section className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-amazon_blue">Shop</h1>
              <p className="text-xs text-gray-500">
                Browse all products and use filters to find what you like.
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Showing <span className="font-semibold">{productData.length}</span> products
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 text-red-700 border border-red-200 px-4 py-2 rounded text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="text-gray-600 text-lg">Loading products...</div>
            </div>
          ) : productData.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 py-12 text-center text-gray-500">
              No products found for selected filters.
            </div>
          ) : (
            <Products productData={productData} />
          )}
        </section>
      </div>
    </main>
  );
};

export default Shop;

