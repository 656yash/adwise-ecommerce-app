import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { trackPurchase } from '../utils/analytics';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { CheckCircle, ShieldCheck } from 'lucide-react';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: currentUser ? currentUser.email : '',
    address: '',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (cart.length === 0 && !orderSuccess) {
      navigate('/cart');
    }
  }, [cart, navigate, orderSuccess]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Create Order in Firestore
      const orderRef = await addDoc(collection(db, 'orders'), {
        userId: currentUser ? currentUser.uid : 'guest',
        customerDetails: formData,
        items: cart,
        amount: cartTotal,
        status: 'Completed',
        createdAt: serverTimestamp()
      });

      // 2. Track Purchase Analytics Event
      trackPurchase(orderRef.id, cartTotal);

      // 3. Clear Cart & Show Success
      clearCart();
      setOrderId(orderRef.id);
      setOrderSuccess(true);
    } catch (error) {
      console.error("Error creating order: ", error);
      alert("There was an error processing your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-16">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h1 className="text-4xl font-black text-slate-900 mb-4">Order Confirmed!</h1>
        <p className="text-lg text-slate-600 mb-2">Thank you for your purchase, {formData.name}.</p>
        <p className="text-slate-500 mb-8">Your order ID is: <span className="font-mono font-bold text-slate-900">{orderId}</span></p>
        
        <button 
          onClick={() => navigate('/')}
          className="bg-slate-900 text-white font-bold py-3 px-8 rounded-full hover:bg-slate-800 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-black text-slate-900 mb-8">Checkout</h1>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Checkout Form */}
        <div className="flex-1 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <div className="flex items-center mb-6 text-slate-900 font-bold text-xl">
            <ShieldCheck className="w-6 h-6 text-green-600 mr-2" />
            Secure Checkout
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
              <input 
                required type="text" name="name" value={formData.name} onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <input 
                required type="email" name="email" value={formData.email} onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Shipping Address</label>
              <textarea 
                required name="address" value={formData.address} onChange={handleChange} rows="3"
                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
              <input 
                required type="tel" name="phone" value={formData.phone} onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
              />
            </div>
            
            <div className="pt-6">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className={`w-full text-white font-bold py-4 px-6 rounded-full transition-colors shadow-lg flex items-center justify-center ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-xl transform hover:-translate-y-0.5 duration-200'}`}
              >
                {isSubmitting ? 'Processing...' : `Pay ₹${cartTotal.toFixed(2)}`}
              </button>
            </div>
          </form>
        </div>

        {/* Order Summary Sidebar */}
        <div className="w-full md:w-80 flex-shrink-0">
          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
            <h3 className="font-bold text-slate-900 mb-4">Order Summary</h3>
            <div className="space-y-3 mb-6">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-slate-600 line-clamp-1 flex-1 pr-2">{item.quantity}x {item.name}</span>
                  <span className="font-semibold text-slate-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-lg font-bold">
              <span className="text-slate-900">Total</span>
              <span className="text-slate-900">₹{cartTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
