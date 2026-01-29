import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoriesAPI, productsAPI } from '@/utils/api';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

type Category = { _id: string; name: string; slug?: string };
type Product = {
  _id: unknown;
  title: string;
  description?: string;
  oldPrice?: number;
  price?: number;
  brand?: string;
  category?: { _id: string; name: string; slug?: string } | string;
  isNew?: boolean;
  images?: string[];
  image?: string;
};

const CategoryProductCards = () => {
  const [categorySections, setCategorySections] = useState<
    Array<{ category: Category; products: Product[] }>
  >([]);
  const [loading, setLoading] = useState(true);
  const { assetUrl } = useSiteSettings();

  useEffect(() => {
    async function fetchData() {
      try {
        const [categoriesRes, productsRes] = await Promise.all([
          categoriesAPI.getAll(),
          productsAPI.getAll(),
        ]);
        const categories = Array.isArray(categoriesRes) ? categoriesRes : [];
        const products = Array.isArray(productsRes) ? productsRes : [];

        // Create a map to group products by category
        const byCategoryId = new Map<string, { category: Category; products: Product[] }>();

        // Process each product
        for (const p of products as Product[]) {
          const cat = p.category;
          let categoryId: string | null = null;
          let categoryObj: Category | null = null;

          // Handle category as object (populated) or string (ID)
          if (typeof cat === 'object' && cat && cat !== null) {
            // Category is populated object - extract _id
            const catObj = cat as { _id?: string | { toString?: () => string } | unknown; name?: string; slug?: string };
            
            // Try to get _id in various formats
            let idValue: string | null = null;
            if (catObj._id) {
              if (typeof catObj._id === 'string') {
                idValue = catObj._id;
              } else if (typeof catObj._id === 'object' && catObj._id !== null && 'toString' in catObj._id) {
                idValue = (catObj._id as { toString: () => string }).toString();
              }
            }
            
            categoryId = idValue;
            if (categoryId) {
              // Try to find category by _id (handle both string and ObjectId comparisons)
              categoryObj = categories.find((x: Category) => {
                const xId = String(x._id);
                const catId = String(categoryId);
                return xId === catId;
              }) || null;
              
              // If not found in categories list, create from populated object
              if (!categoryObj && categoryId) {
                categoryObj = {
                  _id: categoryId,
                  name: catObj.name || 'Unnamed',
                  slug: catObj.slug || ''
                };
              }
            }
          } else if (typeof cat === 'string') {
            // Category is just an ID string
            categoryId = cat;
            categoryObj = categories.find((x: Category) => String(x._id) === String(categoryId)) || null;
          }

          if (!categoryId) {
            console.warn('Product without category:', p._id, p.title);
            continue;
          }

          // Initialize category entry if it doesn't exist
          if (!byCategoryId.has(categoryId)) {
            const defaultCategory: Category = categoryObj || { 
              _id: categoryId, 
              name: typeof cat === 'object' && cat && 'name' in cat ? String((cat as { name?: unknown }).name) : 'Unnamed',
              slug: categoryObj?.slug || ''
            };
            byCategoryId.set(categoryId, {
              category: defaultCategory,
              products: [],
            });
          }
          byCategoryId.get(categoryId)!.products.push(p);
        }

        // Build output array, prioritizing categories in order
        const out: Array<{ category: Category; products: Product[] }> = [];
        
        // First, add categories that exist in the categories list (maintain order)
        for (const c of categories as Category[]) {
          const cId = String(c._id);
          if (byCategoryId.has(cId)) {
            out.push(byCategoryId.get(cId)!);
          }
        }
        
        // Then add any categories found in products but not in categories list
        for (const [id, v] of byCategoryId) {
          if (!categories.some((x: Category) => String(x._id) === String(id))) {
            out.push(v);
          }
        }

        // Limit to 3 categories and 4 products per category
        const limitedOut = out
          .slice(0, 3)
          .map(section => ({
            ...section,
            products: section.products.slice(0, 4)
          }))
          .filter(section => section.products.length > 0);

        console.log('Category sections found:', limitedOut.length);
        setCategorySections(limitedOut);
      } catch (error) {
        console.error('Failed to fetch category products:', error);
        setCategorySections([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (categorySections.length === 0) {
    return (
      <div className="w-full px-4 md:px-6 py-12 text-center text-gray-600">
        No products yet.
      </div>
    );
  }

  const getProductImage = (product: Product): string => {
    if (product.images && Array.isArray(product.images) && product.images[0]) {
      return assetUrl(product.images[0]);
    }
    if (product.image) {
      return assetUrl(product.image);
    }
    return '';
  };

  const getProductLabel = (product: Product): string => {
    if (product.category) {
      if (typeof product.category === 'object' && product.category && 'name' in product.category) {
        return (product.category as { name?: string }).name || product.title;
      }
    }
    return product.title;
  };

  return (
    <div className="w-full px-4 md:px-6 py-6">
      <div className="max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {categorySections.map(({ category, products }) => (
            <div
              key={category._id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300"
            >
              {/* Card Title */}
              <div className="px-4 pt-5 pb-3">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight">
                  {category.name}
                </h2>
              </div>

              {/* Products Grid (2x2) */}
              <div className="px-4 pb-3">
                <div className="grid grid-cols-2 gap-3">
                  {products.map((product) => {
                    const imageSrc = getProductImage(product);
                    const label = getProductLabel(product);
                    
                    return (
                      <Link
                        key={String(product._id)}
                        to={`/product/${product._id}`}
                        className="flex flex-col items-center cursor-pointer group"
                      >
                        <div className="w-full aspect-square bg-gray-50 rounded-md overflow-hidden mb-2 flex items-center justify-center border border-gray-100">
                          {imageSrc ? (
                            <img
                              src={imageSrc}
                              alt={product.title}
                              className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                              No Image
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-black text-center  mt-2 font-bold line-clamp-2 min-h-[2.5rem]">
                          {label}
                        </p>
                      </Link>
                    );
                  })}
                  {/* Fill empty slots if less than 4 products */}
                  {Array.from({ length: Math.max(0, 4 - products.length) }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="flex flex-col items-center opacity-0 pointer-events-none">
                      <div className="w-full aspect-square bg-transparent rounded-md mb-2" />
                      <p className="text-xs text-transparent">Placeholder</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shop Now Link */}
              <div className="px-4 pb-5">
                <Link
                  to={`/shop?category=${encodeURIComponent(category._id)}`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-semibold hover:underline inline-block transition-colors duration-200"
                >
                  Shop now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryProductCards;
