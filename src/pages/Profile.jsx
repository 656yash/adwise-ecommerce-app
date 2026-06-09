import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { User, Package, LogOut } from 'lucide-react';

export default function Profile() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', currentUser.uid)
        );
        const querySnapshot = await getDocs(q);
        const ordersData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Sorting manually since index might not be created for orderBy yet
        ordersData.sort((a, b) => {
          if (!a.createdAt || !b.createdAt) return 0;
          return b.createdAt.toMillis() - a.createdAt.toMillis();
        });
        
        setOrders(ordersData);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [currentUser, navigate]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
          <User className="w-12 h-12" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-black text-slate-900 mb-2">My Account</h1>
          <p className="text-slate-500 mb-4">{currentUser.email}</p>
          <button 
            onClick={handleLogout}
            className="inline-flex items-center text-red-500 hover:text-red-700 font-semibold transition-colors bg-red-50 px-4 py-2 rounded-full"
          >
            <LogOut className="w-4 h-4 mr-2" /> Log Out
          </button>
        </div>
      </div>

      {/* Order History */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 md:p-8 border-b border-slate-100 flex items-center">
          <Package className="w-6 h-6 text-blue-600 mr-3" />
          <h2 className="text-2xl font-bold text-slate-900">Order History</h2>
        </div>
        
        <div className="p-6 md:p-8">
          {loading ? (
            <div className="text-center py-10 text-slate-500">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-slate-400 mb-4">No orders found</div>
              <button onClick={() => navigate('/products')} className="text-blue-600 font-semibold hover:underline">
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map(order => (
                <div key={order.id} className="border border-slate-200 rounded-2xl p-6">
                  <div className="flex flex-col md:flex-row justify-between mb-4 border-b border-slate-100 pb-4">
                    <div>
                      <div className="text-sm text-slate-500">Order ID: <span className="font-mono text-slate-900">{order.id}</span></div>
                      <div className="text-sm text-slate-500">
                        Date: {order.createdAt ? new Date(order.createdAt.toMillis()).toLocaleDateString() : 'Pending'}
                      </div>
                    </div>
                    <div className="mt-2 md:mt-0 text-left md:text-right">
                      <div className="text-lg font-bold text-slate-900">₹{order.amount?.toFixed(2)}</div>
                      <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 mt-1">
                        {order.status}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <div className="flex items-center">
                          <img src={item.image} alt={item.name} className="w-10 h-10 rounded-md object-cover mr-3 bg-slate-50" />
                          <span className="text-slate-700">{item.quantity}x {item.name}</span>
                        </div>
                        <span className="font-semibold text-slate-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
