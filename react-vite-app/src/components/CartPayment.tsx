import React, { useEffect, useState } from 'react'
import {SiMediamarkt} from 'react-icons/si';
import FormattedPrice from './FormattedPrice';
import { useSelector, useDispatch } from 'react-redux';
import { StoreProduct, stateProps } from '../../type';
import { ordersAPI, walletAPI } from '@/utils/api';
import { useNavigate, Link } from 'react-router-dom';
import { resetCart } from '@/store/nextSlice';

const CartPayment = () => {
    const {productData, userInfo} = useSelector((state:stateProps)=>state.next);
    const [totalAmount, setTotalAmount] = useState(0);
    const [walletBalance, setWalletBalance] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(()=>{
        let amt=0;
        productData.map((item:StoreProduct)=>{
            amt += item.price * item.quantity;
        });
        setTotalAmount(amt);
    },[productData])

    useEffect(() => {
        if (userInfo) {
            fetchWalletBalance();
        }
    }, [userInfo]);

    const fetchWalletBalance = async () => {
        try {
            const data = await walletAPI.getBalance();
            setWalletBalance(data.balance);
        } catch (err) {
            console.error('Failed to fetch wallet balance:', err);
        }
    };

    const handleCheckout = async()=>{
        if (!userInfo) {
            setError('Please login to continue');
            navigate('/login');
            return;
        }

        if (walletBalance < totalAmount) {
            setError(`Insufficient balance. You need ${totalAmount - walletBalance} more.`);
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Prepare order items
            const items = productData.map((item: StoreProduct) => ({
                product: item._id,
                quantity: item.quantity,
                price: item.price,
            }));

            // Create order
            const order = await ordersAPI.create({
                items,
                totalAmount,
                shippingAddress: userInfo.profile || {},
            });

            // Clear cart
            dispatch(resetCart());
            
            // Redirect to order success or orders page
            navigate('/orders');
        } catch (err) {
            setError(err.message || 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    }
  return (
    <div className=' flex flex-col gap-5'>
        {error && (
            <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm'>
                {error}
            </div>
        )}
        <div className='flex gap-2'>
            <span className=' bg-green-600 rounded-full p-1 h-6 w-6 text-white flex items-center justify-center mt-1'><SiMediamarkt/></span>
            <p className=' text-sm  text-black font-semibold'>Your order qualifies for FREE Shipping by Choosing this option at checkout. See details......</p>
        </div>
        <p  className=' flex items-center justify-between px-2 font-semibold text-amazon_blue'>Total: <span className=' font-bold text-xl'><FormattedPrice amount={totalAmount}/></span></p>
        {userInfo && (
            <div className='text-sm text-gray-600'>
                <p>Wallet Balance: <span className='font-semibold'><FormattedPrice amount={walletBalance}/></span></p>
                {walletBalance < totalAmount && (
                    <p className='text-red-500 text-xs mt-1'>Insufficient balance. <Link to="/wallet" className='underline'>Add money</Link></p>
                )}
            </div>
        )}
       {userInfo? <div className=' flex flex-col items-center'>
            <button 
                onClick={handleCheckout} 
                disabled={loading || walletBalance < totalAmount}
                className=' w-full h-10 text-sm font-semibold bg-amazon_blue  text-white rounded-lg hover:bg-amazon_yellow hover:text-black duration-300 disabled:opacity-50 disabled:cursor-not-allowed'>
                {loading ? 'Processing...' : 'Proceed to Buy'}
            </button>
           
        </div>: <div className=' flex flex-col items-center'>
            <button className=' w-full h-10 text-sm font-semibold bg-amazon_blue bg-opacity-50 text-white rounded-lg cursor-not-allowed'>Proceed to Buy</button>
            <p className=' text-xs mt-1 text-red-500 font-semibold animate-bounce'>Please login to continue</p>
        </div>}
    </div>
  )
}

export default CartPayment