import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

type Category = { _id: string; name: string; slug?: string };
type Product = {
  _id: unknown;
  title: string;
  description: string;
  oldPrice: number;
  price: number;
  brand: string;
  category: unknown;
  isNew?: boolean;
  images?: string[];
  image?: string;
};

const CategorySection = ({
  category,
  products,
  altBg = false,
}: {
  category: Category;
  products: Product[];
  altBg?: boolean;
}) => {
  const { assetUrl } = useSiteSettings();

  if (!products?.length) return null;

  const showCount = 8;
  const displayProducts = products.slice(0, showCount);

  return (
    <section className={`w-full px-4 md:px-6 py-6 ${altBg ? 'bg-gray-50' : 'bg-white'}`}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">{category.name}</h2>
          <Link
            to={`/?category=${category._id}`}
            className="text-amazon_blue hover:text-amazon_yellow font-medium text-sm md:text-base transition-colors"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
          {displayProducts.map((p) => {
            const images = p.images as string[] | undefined;
            const imagePath = Array.isArray(images) && images[0] ? images[0] : (p.image as string) ?? '';
            const imageSrc = assetUrl(imagePath);
            return (
              <ProductCard key={String(p._id)} product={p as Product} imageSrc={imageSrc} />
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
