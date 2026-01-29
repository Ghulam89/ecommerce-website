import React, { useEffect, useState, useRef } from 'react';
import { productsAPI } from '@/utils/api';
import ProductCard from './ProductCard';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';

type Product = {
  _id: unknown;
  title: string;
  description?: string;
  oldPrice?: number;
  price?: number;
  brand?: string;
  category?: unknown;
  isNew?: boolean;
  images?: string[];
  image?: string;
  featured?: boolean;
};

type ProductSliderProps = {
  title: string;
  products: Product[];
  featured?: boolean;
};

const ProductSlider = ({ title, products, featured = false }: ProductSliderProps) => {
  const { assetUrl } = useSiteSettings();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const checkScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
      }
    };

    checkScroll();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);
      return () => {
        container.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
  }, [products]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!products || products.length === 0) return null;

  return (
    <section className="w-full px-4 md:px-6 py-6 ">
      <div className="max-w-screen-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">{title}</h2>
          <div className="flex gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`p-2 rounded-full border border-gray-300 ${
                canScrollLeft
                  ? 'hover:bg-gray-100 text-gray-700'
                  : 'text-gray-300 cursor-not-allowed'
              } transition-colors`}
              aria-label="Scroll left"
            >
              <HiChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`p-2 rounded-full border border-gray-300 ${
                canScrollRight
                  ? 'hover:bg-gray-100 text-gray-700'
                  : 'text-gray-300 cursor-not-allowed'
              } transition-colors`}
              aria-label="Scroll right"
            >
              <HiChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2"
        >
          {products.map((product) => {
            const images = product.images as string[] | undefined;
            const imagePath =
              Array.isArray(images) && images[0] ? images[0] : (product.image as string) ?? '';
            const imageSrc = assetUrl(imagePath);
            return (
              <div key={String(product._id)} className="flex-shrink-0 w-[280px] md:w-[300px]">
                <ProductCard product={product as Product} imageSrc={imageSrc} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const ProductSliders = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const [featuredRes, allRes] = await Promise.all([
          productsAPI.getAll({ featured: 'true' }),
          productsAPI.getAll(),
        ]);
        setFeaturedProducts(Array.isArray(featuredRes) ? featuredRes : []);
        setAllProducts(Array.isArray(allRes) ? allRes : []);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setFeaturedProducts([]);
        setAllProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-xl">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="">
      {featuredProducts.length > 0 && (
        <ProductSlider title="Featured Products" products={featuredProducts} featured={true} />
      )}
      {allProducts.length > 0 && (
        <ProductSlider title="All Products" products={allProducts} />
      )}
    </div>
  );
};

export default ProductSliders;
