import { useState, useEffect } from 'react';
import { productsAPI, categoriesAPI, uploadAPI, ASSET_BASE } from '@/utils/api';
import { useSelector } from 'react-redux';
import FormattedPrice from '@/components/FormattedPrice';

const Products = () => {
  const { userInfo } = useSelector((state) => state.next);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    oldPrice: '',
    category: '',
    subCategory: '',
    brand: '',
    stock: '',
    isNew: false,
    featured: false,
    images: [],
  });
  const [imageFiles, setImageFiles] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsData, categoriesData] = await Promise.all([
        productsAPI.getAll(),
        categoriesAPI.getAll(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const assetUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const base = ASSET_BASE ?? '';
    return base ? `${base}${path.startsWith('/') ? path : '/' + path}` : (path.startsWith('/') ? path : '/' + path);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Upload images first
      const uploadedImages = [];
      for (const file of imageFiles) {
        const result = await uploadAPI.uploadFile(file, 'products');
        uploadedImages.push(result.url);
      }

      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        oldPrice: formData.oldPrice ? parseFloat(formData.oldPrice) : undefined,
        stock: parseInt(formData.stock),
        images: uploadedImages.length > 0 ? uploadedImages : formData.images,
      };

      if (editingProduct) {
        await productsAPI.update(editingProduct._id, productData);
      } else {
        await productsAPI.create(productData);
      }

      setShowForm(false);
      setEditingProduct(null);
      setFormData({
        title: '',
        description: '',
        price: '',
        oldPrice: '',
        category: '',
        subCategory: '',
        brand: '',
        stock: '',
        isNew: false,
        featured: false,
        images: [],
      });
      setImageFiles([]);
      fetchData();
    } catch (error) {
      alert(error.message || 'Failed to save product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      description: product.description,
      price: product.price,
      oldPrice: product.oldPrice || '',
      category: product.category._id || product.category,
      subCategory: product.subCategory || '',
      brand: product.brand || '',
      stock: product.stock || '',
      isNew: product.isNew || false,
      featured: product.featured || false,
      images: product.images || [],
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productsAPI.delete(id);
        fetchData();
      } catch (error) {
        alert(error.message || 'Failed to delete product');
      }
    }
  };


  const selectedCategory = categories.find((cat) => cat._id === formData.category);
  const subCategories = selectedCategory?.subCategories || [];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-amazon_blue">Products Management</h1>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingProduct(null);
            setFormData({
              title: '',
              description: '',
              price: '',
              oldPrice: '',
              category: '',
              subCategory: '',
              brand: '',
              stock: '',
              isNew: false,
              featured: false,
              images: [],
            });
            setImageFiles([]);
          }}
          className="bg-amazon_blue text-white px-6 py-2 rounded-lg hover:bg-amazon_yellow hover:text-black transition"
        >
          Add New Product
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
          <h2 className="text-2xl font-bold mb-4">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Old Price</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.oldPrice}
                  onChange={(e) => setFormData({ ...formData, oldPrice: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category *</label>
                <select
                  required
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.category}
                  onChange={(e) => {
                    setFormData({ ...formData, category: e.target.value, subCategory: '' });
                  }}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Sub Category</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.subCategory}
                  onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                >
                  <option value="">Select Sub Category</option>
                  {subCategories.map((sub) => (
                    <option key={sub._id} value={sub.slug}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Brand</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Stock</label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description *</label>
              <textarea
                required
                rows="4"
                className="w-full px-3 py-2 border rounded-md"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Product Images</label>
              <input
                type="file"
                multiple
                accept="image/*"
                className="w-full px-3 py-2 border rounded-md"
                onChange={(e) => setImageFiles(Array.from(e.target.files))}
              />
              {/* Preview existing images when editing */}
              {formData.images && formData.images.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-4">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative w-24 h-24 border border-gray-300 rounded overflow-hidden">
                      <img
                        src={assetUrl(img)}
                        alt={`Product ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
              {/* Preview new images */}
              {imageFiles.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-4">
                  {imageFiles.map((file, idx) => (
                    <div key={idx} className="relative w-24 h-24 border border-gray-300 rounded overflow-hidden">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`New ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isNew}
                  onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                  className="mr-2"
                />
                New Product
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="mr-2"
                />
                Featured
              </label>
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-amazon_blue text-white px-6 py-2 rounded-lg hover:bg-amazon_yellow hover:text-black transition"
              >
                {editingProduct ? 'Update' : 'Create'} Product
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProduct(null);
                }}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-amazon_blue text-white">
            <tr>
              <th className="px-4 py-3 text-left">Image</th>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Stock</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b">
                <td className="px-4 py-3">
                  {product.images?.[0] ? (
                    <img
                      src={assetUrl(product.images[0])}
                      alt={product.title}
                      className="w-16 h-16 object-cover rounded"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="text-gray-400 text-sm">No image</span>
                  )}
                </td>
                <td className="px-4 py-3">{product.title}</td>
                <td className="px-4 py-3">
                  {product.category?.name || 'N/A'}
                  {product.subCategory && ` / ${product.subCategory}`}
                </td>
                <td className="px-4 py-3">
                  <FormattedPrice amount={product.price} />
                </td>
                <td className="px-4 py-3">{product.stock}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Products;
