import React from 'react';
import { Link } from 'react-router-dom';
import { HiShoppingCart } from 'react-icons/hi';
import { FaEye } from 'react-icons/fa';
import FormattedPrice from './FormattedPrice';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/store/nextSlice';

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

const ProductCard = ({ product, imageSrc }: { product: Product; imageSrc: string }) => {
  const dispatch = useDispatch();
  const { _id, title, description, oldPrice, price, brand, category, isNew } = product;

  return (
    <div className="w-full bg-white text-black p-4 border border-gray-300 rounded-lg group overflow-hidden">
      <Link to={`/product/${_id}`} className="block">
        <div className="w-full h-[220px] relative flex items-center justify-center overflow-hidden cursor-pointer">
          <img
            className="max-h-full w-full object-contain scale-90 group-hover:scale-100 transition-transform duration-300"
            src={imageSrc}
            alt={title}
          />
        <div className="absolute bottom-2 right-2 w-12 h-24 border border-gray-400 rounded-md flex flex-col translate-x-20 group-hover:translate-x-0 duration-300 bg-white/90">
          <span className="w-full h-full border-b border-gray-400 flex items-center justify-center text-xl hover:bg-amazon_yellow cursor-pointer duration-300">
            <HiShoppingCart />
          </span>
          <span className="w-full h-full flex items-center justify-center text-xl hover:bg-amazon_yellow cursor-pointer duration-300">
            <FaEye />
          </span>
        </div>
        {isNew && (
          <p className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-[11px] font-semibold text-green-700 shadow-sm">
            <span className="uppercase tracking-wide">Save</span>
            <span>
              <FormattedPrice amount={oldPrice - price} />
            </span>
          </p>
        )}
        </div>
      </Link>
      <hr />
      <div className="px-0 py-3 flex flex-col gap-1">
        <p className="text-gray-500 text-xs tracking-wide font-bold">
          {typeof category === 'object' && category && 'name' in category
            ? (category as { name?: string }).name
            : String(category ?? '')}
        </p>
        <Link to={`/product/${_id}`} className="text-gray-700 text-sm font-semibold line-clamp-2 hover:text-amazon_blue transition-colors">
          {title}
        </Link>
        <p className="flex items-center gap-2">
          <span className="line-through text-amazon_light text-sm">
            <FormattedPrice amount={oldPrice} />
          </span>
          <span className="text-amazon_blue font-semibold">
            <FormattedPrice amount={price} />
          </span>
        </p>
        <p className="text-xs text-gray-600 line-clamp-2">{(description || '').slice(0, 80)}</p>
        <button
          onClick={() => {
            dispatch(
              addToCart({
                _id,
                brand,
                category,
                image: imageSrc,
                description,
                isNew: Boolean(isNew),
                oldPrice,
                price,
                title,
                quantity: 1,
              })
            );
          }}
          className="h-9 font-bold bg-amazon_blue text-white rounded-md hover:bg-amazon_yellow hover:text-black duration-300 mt-1 text-sm"
        >
          Add to cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
