import React from 'react'
import FormattedPrice from './FormattedPrice'
import { LuMinus, LuPlus } from 'react-icons/lu'
import {IoMdClose} from 'react-icons/io';
import { useDispatch } from 'react-redux'; 
import { increaseQuantity,decreaseQuantity, deleteProduct } from '@/store/nextSlice';
interface Item{

    brand:string,
    category:string,
    description:string,
    image:string,
    isNew:boolean,
    oldPrice:number,
    price:number,
    title:string,
    _id:number,
    quantity:number

}

interface CartProductsProps{
    item: Item
}
const CartProduct = ({item}:CartProductsProps) => {
    const dispatch = useDispatch();
  return (
    <div className='bg-gray-100 rounded-lg flex items-center gap-4 p-3.5'>

       <div className=' w-2/12 h-[150px]  bg-white rounded-md'>
       <img className=' object-contain w-full h-full' src={item?.image}  alt='' />
       </div>
       
        <div className='flex w-10/12 items-center px-2 gap-4'>
            <div className=' flex  flex-col gap-1'>
                <p className=' text-amazon_blue text-lg font-bold'>{item.title}</p>
                <p className=' text-gray-600 text-sm  font-bold'>{item.description}</p>
                <p className='text-sm text-gray-600'>
                    Unit Price

                    <span className=' font-semibold'>
                        <FormattedPrice amount={item?.price}  />
                    </span>
                </p>
                <div  className=' flex items-center gap-6'>
                <div className=' flex items-center justify-between border border-gray-300 px-4 py-1 rounded-full w-28 shadow-lg shadow-gray-300 mt-1'>
                <span onClick={()=>dispatch(increaseQuantity({
                     _id:item._id,
                     brand:item.brand,
                     category:item.category,
                     image:item.image,
                     description:item.description,
                     isNew:item.isNew,
                     oldPrice:item.oldPrice,
                     price:item.price,
                     title:item.title,
                     quantity:1
                }))} className='w-6 h-6 text-black flex  items-center justify-center rounded-full bg-transparent hover:bg-gray-300 cursor-pointer decoration-purple-300'>
                    <LuPlus/>
                </span>
                    <span className='text-black text-bold'>{item?.quantity}</span>
                    <span onClick={()=>dispatch(decreaseQuantity({
                     _id:item._id,
                     brand:item.brand,
                     category:item.category,
                     image:item.image,
                     description:item.description,
                     isNew:item.isNew,
                     oldPrice:item.oldPrice,
                     price:item.price,
                     title:item.title,
                     quantity:1
                }))} className='w-6 h-6 text-black flex  items-center justify-center rounded-full bg-transparent hover:bg-gray-300 cursor-pointer decoration-purple-300'>
                    <LuMinus/>
                </span>
                </div>
                <div onClick={()=>dispatch(deleteProduct(item._id))} className='flex items-center  text-sm font-medium text-gray-400 hover:text-red-600  cursor-pointer duration-300'>
                    <IoMdClose className="mt-[2px]" /> <p>remove</p>
                </div>
            </div>
            </div>
            <div className='text-lg font-semibold text-amazon_blue'>
                <FormattedPrice amount={item.price * item.quantity} />
            </div>
        </div>
        
    </div>
  )
}

export default CartProduct