import { useState, useEffect } from 'react';
import { walletAPI } from '@/utils/api';
import { useSelector } from 'react-redux';
import FormattedPrice from '@/components/FormattedPrice';

const WalletApprovals = () => {
  const { userInfo } = useSelector((state) => state.next);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});

  useEffect(() => {
    fetchPendingPayments();
  }, []);

  const fetchPendingPayments = async () => {
    try {
      const data = await walletAPI.getPending();
      setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch pending payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await walletAPI.approve(id, notes[id] || '');
      setNotes({ ...notes, [id]: '' });
      fetchPendingPayments();
    } catch (error) {
      alert(error.message || 'Failed to approve payment');
    }
  };

  const handleReject = async (id) => {
    try {
      await walletAPI.reject(id, notes[id] || 'Rejected by admin');
      setNotes({ ...notes, [id]: '' });
      fetchPendingPayments();
    } catch (error) {
      alert(error.message || 'Failed to reject payment');
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-amazon_blue mb-6">Wallet Payment Approvals</h1>

      {loading ? (
        <div className="text-center py-8">Loading pending payments...</div>
      ) : transactions.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <p className="text-gray-600 text-lg">No pending payment requests</p>
        </div>
      ) : (
        <div className="space-y-6">
          {transactions.map((transaction) => (
            <div key={transaction._id} className="bg-white p-6 rounded-lg shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-amazon_blue">
                    Payment Request #{transaction._id.slice(-8)}
                  </h3>
                  <p className="text-sm text-gray-600">
                    User: {transaction.user?.name || transaction.user?.email}
                  </p>
                  <p className="text-sm text-gray-600">
                    Date: {new Date(transaction.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600">
                    <FormattedPrice amount={transaction.amount} />
                  </p>
                  <p className="text-sm text-gray-600 capitalize">
                    {transaction.paymentMethod}
                  </p>
                </div>
              </div>

              {transaction.paymentProof && (
                <div className="mb-4">
                  <h4 className="font-semibold mb-2">Payment Proof:</h4>
                  <a
                    href={`http://localhost:5000${transaction.paymentProof}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View Payment Proof
                  </a>
                  {transaction.paymentProof.match(/\.(jpg|jpeg|png|gif)$/i) && (
                    <img
                      src={`http://localhost:5000${transaction.paymentProof}`}
                      alt="Payment proof"
                      className="mt-2 max-w-md rounded-lg border"
                    />
                  )}
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Admin Notes (Optional)</label>
                <textarea
                  rows="2"
                  className="w-full px-3 py-2 border rounded-md"
                  value={notes[transaction._id] || ''}
                  onChange={(e) => setNotes({ ...notes, [transaction._id]: e.target.value })}
                  placeholder="Add notes for this transaction..."
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => handleApprove(transaction._id)}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Approve Payment
                </button>
                <button
                  onClick={() => handleReject(transaction._id)}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
                >
                  Reject Payment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WalletApprovals;
