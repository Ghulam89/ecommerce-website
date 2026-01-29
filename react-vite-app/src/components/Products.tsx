import React from 'react';
import { HiShoppingCart } from 'react-icons/hi';
import { FaHeart } from 'react-icons/fa';
import FormattedPrice from './FormattedPrice';
import { useDispatch } from 'react-redux';
import { addToCart, addToFavorite } from '@/store/nextSlice';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const Products = ({ productData }: { productData?: Array<Record<string, unknown>> }) => {
  const dispatch = useDispatch();
  const { assetUrl } = useSiteSettings();

  return (
    <div className='w-full px-0 md:px-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6'>
      {productData?.map((p: Record<string, unknown>) => {
        const title = p.title as string;
        const _id = p._id;
        const description = (p.description as string) ?? '';
        const oldPrice = (p.oldPrice as number) ?? 0;
        const price = (p.price as number) ?? 0;
        const brand = (p.brand as string) ?? '';
        const category = p.category;
        const isNew = Boolean(p.isNew);
        const images = p.images as string[] | undefined;
        const imagePath = Array.isArray(images) && images[0] ? images[0] : (p.image as string) ?? '';
        const imageSrc = assetUrl(imagePath);

        return (
          <div key={String(_id)} className='w-full bg-white text-black p-4 border border-gray-300 rounded-lg group overflow-hidden'>

            <div className='w-full h-72 relative flex items-center justify-center'>
              <img
                className='max-h-full max-w-full object-contain scale-90 hover:scale-100 transition-transform duration-300'
                src={imageSrc}
                alt={title}
              />
              <div className='w-12 h-24 absolute bottom-10 right-0 border-[1px] border-gray-400
              rounded-md flex flex-col translate-x-20  group-hover:translate-x-0 duration-300 '>
                <span className='w-full h-full border border-b-gray-400 flex items-center justify-center text-xl bg-transparent  hover:bg-amazon_yellow cursor-pointer duration-300 transition-transform'>
                  <HiShoppingCart />
                </span>
                <span className='w-full h-full border border-b-gray-400 flex items-center justify-center text-xl bg-transparent  hover:bg-amazon_yellow cursor-pointer duration-300 transition-transform'


                  onClick={() => {
                    dispatch(
                      addToFavorite({
                        _id,
                        brand,
                        category,
                        image: imageSrc,
                        description,
                        isNew,
                        oldPrice,
                        price,
                        title,
                        quantity: 1,
                      })
                    );
                  }}
                >
                  <FaHeart />
                </span>
              </div>
              {isNew && (
                <p className='absolute top-0 right-0 text-amazon_blue font-bold text-xs tracking-wide animate-bounce'>
                  !save <FormattedPrice amount={oldPrice - price} />
                </p>
              )}
            </div>

            <hr />

            <div className='px-3 py-3 flex flex-col gap-1'>
              <p className='text-gray-500 text-xs tracking-wide font-bold'>
                {typeof category === 'object' && category && 'name' in category ? (category as { name?: string }).name : String(category ?? '')}
              </p>
              <p className='text-gray-500 text-base tracking-wide font-semibold line-clamp-3'>
                {title}
              </p>
              <p className='flex items-center gap-2'>
                <span className='line-through text-amazon_light'>
                  <FormattedPrice amount={oldPrice} />
                </span>
                <span className='text-amazon_blue font-semibold'>
                  <FormattedPrice amount={price} />
                </span>
              </p>
              <p className='text-xs text-gray-600 text-justify font-black'>{description.slice(0, 120)}</p>

              <button
                onClick={() => {
                  dispatch(
                    addToCart({
                      _id,
                      brand,
                      category,
                      image: imageSrc,
                      description,
                      isNew,
                      oldPrice,
                      price,
                      title,
                      quantity: 1,
                    })
                  );
                }}
                className='h-10 font-bold bg-amazon_blue text-white rounded-md hover:bg-amazon_yellow hover:text-black duration-300 mt-2'
              >
                add to cart
              </button>
            </div>

          </div>
        );
      })}
    </div>
  )
}
export default Products
