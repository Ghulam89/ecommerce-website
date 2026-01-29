import { useState, useEffect } from 'react';
import { categoriesAPI, uploadAPI, ASSET_BASE } from '@/utils/api';
import { useSelector } from 'react-redux';

const Categories = () => {
  const { userInfo } = useSelector((state) => state.next);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showSubForm, setShowSubForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingSubCategory, setEditingSubCategory] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: null,
  });
  const [subFormData, setSubFormData] = useState({
    name: '',
    description: '',
    image: null,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await categoriesAPI.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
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
      let imageUrl = '';
      if (formData.image && formData.image.name) {
        // New file selected
        const result = await uploadAPI.uploadFile(formData.image, 'general');
        imageUrl = result.url;
      } else if (editingCategory && editingCategory.image) {
        // Keep existing image when editing
        imageUrl = editingCategory.image;
      }

      const categoryData = {
        name: formData.name,
        description: formData.description,
        ...(imageUrl && { image: imageUrl }),
      };

      if (editingCategory) {
        await categoriesAPI.update(editingCategory._id, categoryData);
      } else {
        await categoriesAPI.create(categoryData);
      }

      setShowForm(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', image: null });
      fetchCategories();
    } catch (error) {
      alert(error.message || 'Failed to save category');
    }
  };

  const handleSubCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = '';
      if (subFormData.image && subFormData.image.name) {
        // New file selected
        const result = await uploadAPI.uploadFile(subFormData.image, 'general');
        imageUrl = result.url;
      } else if (editingSubCategory && editingSubCategory.image) {
        // Keep existing image when editing
        imageUrl = editingSubCategory.image;
      }

      const subCategoryData = {
        name: subFormData.name,
        description: subFormData.description,
        ...(imageUrl && { image: imageUrl }),
      };

      if (editingSubCategory) {
        // Update existing subcategory
        await categoriesAPI.updateSubCategory(
          selectedCategoryId,
          editingSubCategory._id,
          subCategoryData
        );
      } else {
        // Add new subcategory
        await categoriesAPI.addSubCategory(selectedCategoryId, subCategoryData);
      }

      setShowSubForm(false);
      setSelectedCategoryId('');
      setEditingSubCategory(null);
      setSubFormData({ name: '', description: '', image: null });
      fetchCategories();
    } catch (error) {
      alert(error.message || 'Failed to save sub-category');
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      image: null, // Reset to null, we'll use editingCategory.image for existing image
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await categoriesAPI.delete(id);
        fetchCategories();
      } catch (error) {
        alert(error.message || 'Failed to delete category');
      }
    }
  };

  const handleDeleteSubCategory = async (categoryId, subId) => {
    if (window.confirm('Are you sure you want to delete this sub-category?')) {
      try {
        await categoriesAPI.deleteSubCategory(categoryId, subId);
        fetchCategories();
      } catch (error) {
        alert(error.message || 'Failed to delete sub-category');
      }
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-amazon_blue">Categories Management</h1>
        <div className="flex gap-4">
          <button
            onClick={() => {
              setShowSubForm(true);
              setEditingSubCategory(null);
              setSelectedCategoryId(categories[0]?._id || '');
              setSubFormData({ name: '', description: '', image: null });
            }}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
          >
            Add Sub-Category
          </button>
          <button
            onClick={() => {
              setShowForm(true);
              setEditingCategory(null);
              setFormData({ name: '', description: '', image: null });
            }}
            className="bg-amazon_blue text-white px-6 py-2 rounded-lg hover:bg-amazon_yellow hover:text-black transition"
          >
            Add Category
          </button>
        </div>
      </div>

      {/* Category Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
          <h2 className="text-2xl font-bold mb-4">
            {editingCategory ? 'Edit Category' : 'Add New Category'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Category Name *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border rounded-md"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                rows="3"
                className="w-full px-3 py-2 border rounded-md"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category Image</label>
              <input
                type="file"
                accept="image/*"
                className="w-full px-3 py-2 border rounded-md"
                onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
              />
              {/* Show existing image when editing and no new file selected */}
              {editingCategory && editingCategory.image && !(formData.image instanceof File) && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">Current Image:</p>
                  <div className="w-32 h-32 border border-gray-300 rounded overflow-hidden">
                    <img
                      src={assetUrl(editingCategory.image)}
                      alt={editingCategory.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
              {/* Show preview of new image */}
              {formData.image && formData.image instanceof File && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">New Image Preview:</p>
                  <div className="w-32 h-32 border border-gray-300 rounded overflow-hidden">
                    <img
                      src={URL.createObjectURL(formData.image)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-amazon_blue text-white px-6 py-2 rounded-lg hover:bg-amazon_yellow hover:text-black transition"
              >
                {editingCategory ? 'Update' : 'Create'} Category
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingCategory(null);
                }}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sub-Category Form */}
      {showSubForm && (
        <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
          <h2 className="text-2xl font-bold mb-4">
            {editingSubCategory ? 'Edit Sub-Category' : 'Add Sub-Category'}
          </h2>
          <form onSubmit={handleSubCategorySubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Parent Category *</label>
              <select
                required
                className="w-full px-3 py-2 border rounded-md"
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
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
              <label className="block text-sm font-medium mb-2">Sub-Category Name *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border rounded-md"
                value={subFormData.name}
                onChange={(e) => setSubFormData({ ...subFormData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                rows="3"
                className="w-full px-3 py-2 border rounded-md"
                value={subFormData.description}
                onChange={(e) => setSubFormData({ ...subFormData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sub-Category Image</label>
              <input
                type="file"
                accept="image/*"
                className="w-full px-3 py-2 border rounded-md"
                onChange={(e) => setSubFormData({ ...subFormData, image: e.target.files?.[0] || null })}
              />
              {/* Show existing image when editing and no new file selected */}
              {editingSubCategory && editingSubCategory.image && !(subFormData.image instanceof File) && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">Current Image:</p>
                  <div className="w-32 h-32 border border-gray-300 rounded overflow-hidden">
                    <img
                      src={assetUrl(editingSubCategory.image)}
                      alt={editingSubCategory.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
              {/* Show preview of new image */}
              {subFormData.image && subFormData.image instanceof File && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">New Image Preview:</p>
                  <div className="w-32 h-32 border border-gray-300 rounded overflow-hidden">
                    <img
                      src={URL.createObjectURL(subFormData.image)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
              >
                {editingSubCategory ? 'Update' : 'Add'} Sub-Category
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubForm(false);
                  setSelectedCategoryId('');
                }}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center min-h-[40vh]">
          <p className="text-gray-500">Loading...</p>
        </div>
      ) : (
        /* Categories List */
        <div className="space-y-6">
          {categories.map((category) => (
          <div key={category._id} className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                {category.image ? (
                  <img src={assetUrl(category.image)} alt={category.name} className="w-20 h-20 object-cover rounded" onError={(e) => { e.target.style.display = 'none'; }} />
                ) : (
                  <div className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center">
                    <span className="text-gray-400 text-xs">No image</span>
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold text-amazon_blue">{category.name}</h3>
                  {category.description && (
                    <p className="text-gray-600 text-sm mt-1">{category.description}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(category)}
                  className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(category._id)}
                  className="bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Sub-Categories */}
            {category.subCategories && category.subCategories.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-semibold mb-3">Sub-Categories:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.subCategories.map((sub) => (
                    <div
                      key={sub._id}
                      className="border rounded-lg p-3 flex justify-between items-center gap-3"
                    >
                      {sub.image && (
                        <img src={assetUrl(sub.image)} alt={sub.name} className="w-16 h-16 object-cover rounded" onError={(e) => { e.target.style.display = 'none'; }} />
                      )}
                      <div className="flex-1">
                        <p className="font-medium">{sub.name}</p>
                        {sub.description && (
                          <p className="text-sm text-gray-600">{sub.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingSubCategory(sub);
                            setSelectedCategoryId(category._id);
                            setSubFormData({
                              name: sub.name,
                              description: sub.description || '',
                              image: null, // Reset to null, we'll use editingSubCategory.image for existing image
                            });
                            setShowSubForm(true);
                          }}
                          className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteSubCategory(category._id, sub._id)}
                          className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        </div>
      )}
    </div>
  );
};

export default Categories;
