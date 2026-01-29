import { useState, useEffect } from 'react';
import { walletAPI } from '@/utils/api';
import { useSelector } from 'react-redux';
import FormattedPrice from '@/components/FormattedPrice';
import { 
  FaFileInvoice, 
  FaReceipt, 
  FaBitcoin, 
  FaUniversity, 
  FaCreditCard, 
  FaMobileAlt,
  FaMoneyBillWave,
  FaWallet
} from 'react-icons/fa';
import { RiMoneyDollarCircleFill } from 'react-icons/ri';

const Wallet = () => {
  const { userInfo } = useSelector((state) => state.next);
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpData, setTopUpData] = useState({
    amount: '',
    paymentMethod: 'easypaisa',
    paymentProof: null,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      const [balanceData, transactionsData] = await Promise.all([
        walletAPI.getBalance(),
        walletAPI.getTransactions(),
      ]);
      setBalance(balanceData);
      setTransactions(transactionsData);
    } catch (err) {
      setError(err.message || 'Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const handleTopUpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!topUpData.amount || parseFloat(topUpData.amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (!topUpData.paymentProof) {
      setError('Please upload payment proof');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('amount', topUpData.amount);
      formData.append('paymentMethod', topUpData.paymentMethod);
      formData.append('paymentProof', topUpData.paymentProof);

      await walletAPI.topUp(formData);
      setSuccess('Top-up request submitted successfully! Waiting for admin approval.');
      setShowTopUp(false);
      setTopUpData({ amount: '', paymentMethod: 'easypaisa', paymentProof: null });
      fetchWalletData();
    } catch (err) {
      setError(err.message || 'Failed to submit top-up request');
    }
  };

  const paymentMethods = [
    { 
      value: 'easypaisa', 
      label: 'Easypaisa', 
      icon: <FaMobileAlt className="w-8 h-8" />, 
      color: 'from-green-500 to-emerald-600',
      gradient: 'bg-gradient-to-r from-green-500 to-emerald-600',
      description: 'Mobile wallet payment via Telenor',
      iconColor: 'text-white'
    },
    { 
      value: 'jazzcash', 
      label: 'JazzCash', 
      icon: <RiMoneyDollarCircleFill className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-700',
      gradient: 'bg-gradient-to-r from-blue-500 to-blue-700',
      description: 'Mobile wallet payment via Jazz',
      iconColor: 'text-white'
    },
    { 
      value: 'bank_transfer', 
      label: 'Bank Transfer', 
      icon: <FaUniversity className="w-8 h-8" />,
      color: 'from-purple-500 to-indigo-600',
      gradient: 'bg-gradient-to-r from-purple-500 to-indigo-600',
      description: 'Direct bank transfer',
      iconColor: 'text-white'
    },
    { 
      value: 'credit_card', 
      label: 'Credit Card', 
      icon: <FaCreditCard className="w-8 h-8" />,
      color: 'from-amber-500 to-orange-600',
      gradient: 'bg-gradient-to-r from-amber-500 to-orange-600',
      description: 'Visa/MasterCard payment',
      iconColor: 'text-white'
    },
    { 
      value: 'bitcoin', 
      label: 'Bitcoin', 
      icon: <FaBitcoin className="w-8 h-8" />,
      color: 'from-yellow-500 to-orange-600',
      gradient: 'bg-gradient-to-r from-yellow-500 to-orange-600',
      description: 'Cryptocurrency payment',
      iconColor: 'text-white'
    },
    { 
      value: 'cash', 
      label: 'Cash Deposit', 
      icon: <FaMoneyBillWave className="w-8 h-8" />,
      color: 'from-green-600 to-green-800',
      gradient: 'bg-gradient-to-r from-green-600 to-green-800',
      description: 'Cash deposit at branch',
      iconColor: 'text-white'
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-amazon_blue mb-6">My Wallet</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {/* Wallet Card */}
      <div className="bg-gradient-to-r from-amazon_blue to-amazon_light text-white p-6 rounded-2xl shadow-md mb-8 border border-white/20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <FaWallet className="w-6 h-6 text-white/80" />
              <p className="text-white/80 text-sm font-medium">Available Balance</p>
            </div>
            <p className="text-5xl font-bold mt-2">
              <FormattedPrice amount={balance?.balance || 0} />
            </p>
            <p className="text-white/70 text-sm mt-3">
              User ID: {userInfo?._id || 'N/A'}
            </p>
            <div className="mt-4 space-y-1 text-sm">
              <p className="text-white/80">
                Wallet/Card Number:{' '}
                <span className="font-semibold tracking-widest">
                  {balance?.cardNumber || 'N/A'}
                </span>
              </p>
              <p className="text-white/80">
                CVC / Security Code:{' '}
                <span className="font-semibold">
                  {balance?.cvc || 'N/A'}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowTopUp(!showTopUp)}
            className="bg-amazon_yellow text-white px-8 py-3 rounded-xl font-bold hover:bg-yellow-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl flex items-center gap-2 min-w-[160px] justify-center"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Money
          </button>
        </div>
      </div>

      {/* Top Up Form */}
      {showTopUp && (
        <div className="bg-white p-8 rounded-2xl shadow-md mb-8 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-amazon_blue">Add Money to Wallet</h2>
            <button
              onClick={() => setShowTopUp(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <form onSubmit={handleTopUpSubmit}>
            <div className="space-y-6">
              {/* Amount Input */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Enter Amount (PKR)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">₨</span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="0.00"
                    className="w-full pl-12 pr-4 py-4 text-2xl font-bold border-2 border-gray-200 rounded-xl focus:outline-none focus:border-amazon_yellow focus:ring-2 focus:ring-amazon_yellow/20 text-gray-800 bg-white transition-all"
                    value={topUpData.amount}
                    onChange={(e) => setTopUpData({ ...topUpData, amount: e.target.value })}
                  />
                </div>
               
              </div>

              {/* Payment Methods */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.value}
                      onClick={() => setTopUpData({ ...topUpData, paymentMethod: method.value })}
                      className={`relative cursor-pointer rounded-xl border-2 transition-all duration-300 transform hover:scale-[1.02] group ${
                        topUpData.paymentMethod === method.value
                          ? 'border-amazon_yellow shadow-lg ring-2 ring-amazon_yellow ring-opacity-30'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center p-4">
                        {/* Icon Container */}
                        <div className={`${method.gradient} p-3 rounded-xl mr-4 group-hover:scale-110 transition-transform`}>
                          <div className={method.iconColor}>
                            {method.icon}
                          </div>
                        </div>
                        
                        {/* Method Info */}
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800 text-lg">{method.label}</h3>
                          <p className="text-xs text-gray-500">{method.description}</p>
                        </div>
                        
                        {/* Selection Indicator */}
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          topUpData.paymentMethod === method.value
                            ? 'border-amazon_yellow bg-amazon_yellow'
                            : 'border-gray-300'
                        }`}>
                          {topUpData.paymentMethod === method.value && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Proof */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Upload Payment Proof
                </label>
                <div className="space-y-4">
                  <div className="flex items-center justify-center w-full">
                    <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                      topUpData.paymentProof
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                    }`}>
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {topUpData.paymentProof ? (
                          <>
                            <FaFileInvoice className="w-10 h-10 mb-3 text-green-500" />
                            <p className="mb-2 text-sm text-green-700 font-semibold">
                              {topUpData.paymentProof.name}
                            </p>
                            <p className="text-xs text-green-600">Click to change file</p>
                          </>
                        ) : (
                          <>
                            <svg className="w-10 h-10 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <p className="mb-2 text-sm text-gray-500">
                              <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">PNG, JPG, PDF up to 5MB</p>
                          </>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        required
                        className="hidden"
                        onChange={(e) => setTopUpData({ ...topUpData, paymentProof: e.target.files[0] })}
                      />
                    </label>
                  </div>
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <p className="text-sm text-yellow-700">
                        Please upload clear screenshot/photo of your payment confirmation. Your funds will be added after verification.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-amazon_blue to-amazon_light text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <FaReceipt className="w-5 h-5" />
                  Submit Payment Request
                </button>
                <button
                  type="button"
                  onClick={() => setShowTopUp(false)}
                  className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Transaction History */}
      <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-amazon_blue">Transaction History</h2>
          <button
            onClick={fetchWalletData}
            className="text-sm text-amazon_blue hover:text-amazon_yellow font-medium flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
        
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaReceipt className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">No transactions yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-4 px-6 text-gray-700 font-semibold">Date & Time</th>
                  <th className="text-left py-4 px-6 text-gray-700 font-semibold">Type</th>
                  <th className="text-left py-4 px-6 text-gray-700 font-semibold">Amount</th>
                  <th className="text-left py-4 px-6 text-gray-700 font-semibold">Method</th>
                  <th className="text-left py-4 px-6 text-gray-700 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction._id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="text-gray-800 font-medium">
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(transaction.createdAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          transaction.type === 'credit'
                            ? 'bg-green-100 text-green-600'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {transaction.type === 'credit' ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                            </svg>
                          )}
                        </div>
                        <span className={`font-medium ${
                          transaction.type === 'credit' ? 'text-green-700' : 'text-red-700'
                        }`}>
                          {transaction.type.toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className={`text-lg font-bold ${
                        transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}
                        <FormattedPrice amount={transaction.amount} />
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {/* Method Icon based on payment method */}
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          transaction.paymentMethod === 'easypaisa' ? 'bg-green-100 text-green-600' :
                          transaction.paymentMethod === 'jazzcash' ? 'bg-blue-100 text-blue-600' :
                          transaction.paymentMethod === 'bank_transfer' ? 'bg-purple-100 text-purple-600' :
                          transaction.paymentMethod === 'credit_card' ? 'bg-amber-100 text-amber-600' :
                          transaction.paymentMethod === 'bitcoin' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {transaction.paymentMethod === 'easypaisa' ? <FaMobileAlt className="w-4 h-4" /> :
                           transaction.paymentMethod === 'jazzcash' ? <RiMoneyDollarCircleFill className="w-4 h-4" /> :
                           transaction.paymentMethod === 'bank_transfer' ? <FaUniversity className="w-4 h-4" /> :
                           transaction.paymentMethod === 'credit_card' ? <FaCreditCard className="w-4 h-4" /> :
                           transaction.paymentMethod === 'bitcoin' ? <FaBitcoin className="w-4 h-4" /> :
                           <FaMoneyBillWave className="w-4 h-4" />}
                        </div>
                        <span className="text-gray-800 capitalize">
                          {transaction.paymentMethod?.replace('_', ' ') || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 ${
                        transaction.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : transaction.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {transaction.status === 'approved' && (
                          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                        {transaction.status === 'pending' && (
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        )}
                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wallet;