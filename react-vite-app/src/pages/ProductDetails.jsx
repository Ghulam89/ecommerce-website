import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productsAPI } from '@/utils/api';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDispatch } from 'react-redux';
import { addToCart, addToFavorite } from '@/store/nextSlice';
import FormattedPrice from '@/components/FormattedPrice';
import { HiShoppingCart } from 'react-icons/hi';
import { FaHeart, FaStar, FaArrowLeft, FaChevronRight, FaHome } from 'react-icons/fa';
import { LuMinus, LuPlus } from 'react-icons/lu';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { assetUrl } = useSiteSettings();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const data = await productsAPI.getById(id);
        setProduct(data);
      } catch (error) {
        console.error('Failed to fetch product:', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      fetchProduct();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <Link to="/" className="text-blue-600 hover:underline">
          Go back to homepage
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const mainImage = images[selectedImageIndex] || product.image || '';
  const imageSrc = assetUrl(mainImage);
  const categoryName =
    typeof product.category === 'object' && product.category && 'name' in product.category
      ? product.category.name
      : String(product.category || '');
  
  // Extract subcategory name (adjust based on your data structure)
  const subCategoryName = 
    typeof product.subCategory === 'object' && product.subCategory && 'name' in product.subCategory
      ? product.subCategory.name
      : String(product.subCategory || '');

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        _id: product._id,
        brand: product.brand || '',
        category: product.category,
        image: imageSrc,
        description: product.description || '',
        isNew: Boolean(product.isNew),
        oldPrice: product.oldPrice || 0,
        price: product.price || 0,
        title: product.title || '',
        quantity: quantity,
      })
    );
  };

  const handleAddToFavorite = () => {
    dispatch(
      addToFavorite({
        _id: product._id,
        brand: product.brand || '',
        category: product.category,
        image: imageSrc,
        description: product.description || '',
        isNew: Boolean(product.isNew),
        oldPrice: product.oldPrice || 0,
        price: product.price || 0,
        title: product.title || '',
        quantity: 1,
      })
    );
  };

  const discount = product.oldPrice && product.price ? product.oldPrice - product.price : 0;
  const discountPercent =
    product.oldPrice && product.price
      ? Math.round((discount / product.oldPrice) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
     
        {/* Breadcrumb */}
        <nav className="" aria-label="Breadcrumb">
          <ol className="flex items-center flex-wrap gap-2 text-sm">
            <li className="flex items-center">
              <Link to="/" className="text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-1">
                <FaHome color='black' className="w-5 h-5" />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <FaChevronRight className="w-2 h-2 mx-2 text-gray-400" />
            </li>
            {categoryName && (
              <>
                <li className="flex items-center">
                  <Link 
                    to={`/category/${categoryName.toLowerCase().replace(/\s+/g, '-')}`}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {categoryName}
                  </Link>
                </li>
                <li>
                  <FaChevronRight className="w-2 h-2 mx-2 text-gray-400" />
                </li>
              </>
            )}
            {subCategoryName && (
              <>
                <li className="flex items-center">
                  <Link 
                    to={`/category/${categoryName.toLowerCase().replace(/\s+/g, '-')}/${subCategoryName.toLowerCase().replace(/\s+/g, '-')}`}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {subCategoryName}
                  </Link>
                </li>
                <li>
                  <FaChevronRight className="w-2 h-2 mx-2 text-gray-400" />
                </li>
              </>
            )}
            <li className="text-gray-900 font-semibold truncate max-w-lg">
              {product.title}
            </li>
          </ol>
        </nav>

        <div className="overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 md:p-8">
            {/* Product Images */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={product.title}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      const target = e.target;
                      target.style.display = 'none';
                      target.nextElementSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className="hidden w-full h-full items-center justify-center text-gray-400">
                  No Image Available
                </div>
              </div>

              {/* Thumbnail Images */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((img, index) => {
                    const thumbSrc = assetUrl(img);
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${
                          selectedImageIndex === index
                            ? 'border-blue-600'
                            : 'border-gray-200 hover:border-gray-300'
                        } transition-colors`}
                      >
                        <img
                          src={thumbSrc}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-4">
              {/* Category & Brand */}
              <div className="space-y-2">
                <p className="text-sm text-gray-500 font-semibold uppercase">{categoryName}</p>
               
              </div>

              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{product.title}</h1>
              {product.brand && (
                  <p className="text-sm text-gray-600">Brand: {product.brand}</p>
                )}

              {/* Rating */}
              {product.rating && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(product.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">({product.rating})</span>
                </div>
              )}

              {/* Price */}
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  {product.oldPrice && product.oldPrice > product.price && (
                    <>
                      <span className="text-2xl md:text-3xl font-bold text-amazon_blue">
                        <FormattedPrice amount={product.price} />
                      </span>
                      <span className="text-xl text-gray-500 line-through">
                        <FormattedPrice amount={product.oldPrice} />
                      </span>
                      {discountPercent > 0 && (
                        <span className="px-3 py-1 bg-red-100 text-red-600 rounded-md text-sm font-semibold">
                          {discountPercent}% OFF
                        </span>
                      )}
                    </>
                  )}
                  {(!product.oldPrice || product.oldPrice <= product.price) && (
                    <span className="text-2xl md:text-3xl font-bold text-amazon_blue">
                      <FormattedPrice amount={product.price} />
                    </span>
                  )}
                </div>
                {product.isNew && discount > 0 && (
                  <p className="text-sm text-green-600 font-semibold">
                    You save: <FormattedPrice amount={discount} />
                  </p>
                )}
              </div>

              {/* Stock Status */}
              {product.stock !== undefined && (
                <div>
                  {product.stock > 0 ? (
                    <p className="text-green-600 font-semibold">In Stock ({product.stock} available)</p>
                  ) : (
                    <p className="text-red-600 font-semibold">Out of Stock</p>
                  )}
                </div>
              )}

              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <label className="text-sm font-semibold text-gray-700">Quantity:</label>
                <div className="flex items-center border border-gray-300 rounded-md">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 text-black hover:bg-gray-100 transition-colors"
                    disabled={quantity <= 1}
                  >
                    <LuMinus className="w-5 h-5" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.stock || 999}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setQuantity(Math.max(1, Math.min(val, product.stock || 999)));
                    }}
                    className="w-16 text-center text-black border-x border-gray-300 py-2 focus:outline-none"
                  />
                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock || 999, quantity + 1))
                    }
                    className="px-3 py-2 text-black hover:bg-gray-100 transition-colors"
                    disabled={product.stock !== undefined && quantity >= product.stock}
                  >
                    <LuPlus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock !== undefined && product.stock === 0}
                  className="flex-1 flex items-center justify-center gap-2 bg-amazon_blue text-white font-bold py-3 px-6 rounded-md hover:bg-amazon_yellow hover:text-black transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <HiShoppingCart className="w-5 h-5" />
                  Add to Cart
                </button>
               
              </div>

              {/* Description */}
              <div className="border-t">
                <h2 className="text-xl font-bold text-black my-4">Product Description</h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {product.description || 'No description available.'}
                </p>
              </div>

              {/* Additional Info */}
              <div className="border-t pt-6 space-y-2">
                <h3 className="font-semibold text-gray-900">Product Information</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {categoryName && (
                    <>
                      <span className="text-gray-600">Category:</span>
                      <span className="text-gray-900">{categoryName}</span>
                    </>
                  )}
                  {product.brand && (
                    <>
                      <span className="text-gray-600">Brand:</span>
                      <span className="text-gray-900">{product.brand}</span>
                    </>
                  )}
                  {subCategoryName && (
                    <>
                      <span className="text-gray-600">Sub Category:</span>
                      <span className="text-gray-900">{subCategoryName}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;