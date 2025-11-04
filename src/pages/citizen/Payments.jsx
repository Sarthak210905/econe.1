import { useState, useEffect } from 'react';
import { paymentsAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import Loading from '../../components/common/Loading';
import { useTranslation } from 'react-i18next';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Payments = () => {
  const { user } = useAuthStore();
  const { addAlert } = useAlertStore();
  const { t } = useTranslation();
  const [paymentType, setPaymentType] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (showHistory) {
      fetchHistory();
    }
  }, [showHistory]);

  const fetchHistory = async () => {
    try {
  const response = await paymentsAPI.getHistory(user?.user_id || user?.id);
      setHistory(response.data);
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to fetch payment history' });
    }
  };

  const handlePayment = async () => {
    if (!paymentType || !amount || parseFloat(amount) <= 0) {
      addAlert({ type: 'warning', message: 'Please select payment type and enter valid amount' });
      return;
    }

    setLoading(true);
    try {
      const response = await paymentsAPI.initiate({
        user_id: user?.user_id || user?.id,
        amount: parseFloat(amount),
        type: paymentType,
      });

      // Initialize Razorpay
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_XXXXX',
        amount: response.data.amount * 100, // Amount in paise
        currency: 'INR',
        name: 'EcoOne Payments',
        description: `${paymentType} Payment`,
        order_id: response.data.order_id,
        handler: async (razorpayResponse) => {
          // Verify payment
            try {
            await paymentsAPI.verify({
              order_id: response.data.order_id,
              payment_id: razorpayResponse.razorpay_payment_id,
              signature: razorpayResponse.razorpay_signature,
            });
            addAlert({ type: 'success', message: 'Payment successful!' });
            setAmount('');
            setPaymentType('');
            if (showHistory) fetchHistory();
          } catch (error) {
            addAlert({ type: 'error', message: 'Payment verification failed' });
          }
        },
        prefill: {
          name: user?.name || '',
          contact: user?.phone || '',
        },
        theme: {
          color: '#22c55e',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      addAlert({ type: 'error', message: error.response?.data?.message || 'Payment initiation failed' });
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = (transaction) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Payment Receipt', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Transaction ID: ${transaction.transaction_id}`, 20, 40);
    doc.text(`Type: ${transaction.type}`, 20, 50);
    doc.text(`Amount: ₹${transaction.amount}`, 20, 60);
    doc.text(`Status: ${transaction.status}`, 20, 70);
    doc.text(`Date: ${new Date(transaction.timestamp).toLocaleString()}`, 20, 80);

    doc.save(`receipt-${transaction.transaction_id}.pdf`);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {t('common.payments') || 'Pay Revenue'}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <div className="card shadow-lg">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Make Payment
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Type
                  </label>
                  <select
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value)}
                    className="input-field text-lg"
                  >
                    <option value="">Select payment type</option>
                    <option value="property_tax">Property Tax</option>
                    <option value="water_tax">Water Tax</option>
                    <option value="renewable">Renewable Energy</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg font-semibold">₹</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="input-field pl-10 text-lg"
                      placeholder="0.00"
                      min="1"
                    />
                  </div>
                  {amount && parseFloat(amount) > 0 && (
                    <p className="mt-2 text-sm text-gray-600">
                      You will be redirected to Razorpay secure checkout
                    </p>
                  )}
                </div>

                {paymentType && amount && parseFloat(amount) > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-700 font-medium">Payment Type:</span>
                      <span className="font-semibold text-gray-900">{paymentType.replace('_', ' ').toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-medium">Amount:</span>
                      <span className="text-2xl font-bold text-primary-600">₹{parseFloat(amount).toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handlePayment}
                  disabled={loading || !paymentType || !amount || parseFloat(amount) <= 0}
                  className="btn-primary w-full py-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    'Proceed to Razorpay Checkout'
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Actions & Info */}
          <div className="space-y-6">
            <div className="card shadow-lg">
              <h2 className="text-xl font-semibold mb-6">Quick Actions</h2>
              <div className="space-y-4">
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="btn-secondary w-full"
                >
                  {showHistory ? 'Hide' : 'View'} Payment History
                </button>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <h3 className="font-semibold text-gray-900 mb-3">Payment Security</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Secure payment via Razorpay</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Instant receipt generation</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Track all transactions</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment History */}
        {showHistory && (
          <div className="card mt-8">
            <h2 className="text-xl font-semibold mb-4">Payment History</h2>
            {history.length === 0 ? (
              <p className="text-gray-600">No payment history found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Transaction ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {history.map((transaction) => (
                      <tr key={transaction.payment_id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.transaction_id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {transaction.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                          ₹{transaction.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${
                              transaction.status === 'success'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {transaction.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(transaction.timestamp).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => downloadReceipt(transaction)}
                            className="text-primary-600 hover:text-primary-800"
                          >
                            Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Payments;


