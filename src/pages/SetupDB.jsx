import { useState } from 'react';
import { collection, doc, setDoc, addDoc, serverTimestamp, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { mockProducts } from '../data/mockProducts';

export default function SetupDB() {
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const initializeCollections = async () => {
    setLoading(true);
    setStatus('Initializing database... Please check your Firebase Console after this completes.');
    
    try {
      // Helper to generate a random date within the last X days
      const getRandomDate = (daysAgo) => {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
        return date;
      };

      // Helper to clear a collection
      const clearCollection = async (collectionName) => {
        setStatus(`Clearing old data from ${collectionName}...`);
        const snapshot = await getDocs(collection(db, collectionName));
        const deletePromises = [];
        snapshot.forEach((docSnap) => {
          deletePromises.push(deleteDoc(doc(db, collectionName, docSnap.id)));
        });
        await Promise.all(deletePromises);
      };

      await clearCollection('products');
      await clearCollection('users');
      await clearCollection('analytics_events');
      await clearCollection('ad_campaigns');
      await clearCollection('orders');
      await clearCollection('internal_promos');

      // 1. Initialize Products Collection
      setStatus('Populating "products" collection...');
      for (const product of mockProducts) {
        await setDoc(doc(db, 'products', product.id), product);
      }

      // 2. Initialize Users Collection (15 dummy users)
      setStatus('Populating "users" collection (15 users)...');
      const userIds = [];
      for (let i = 0; i < 15; i++) {
        const uid = `user_${i}`;
        userIds.push(uid);
        await setDoc(doc(db, 'users', uid), {
          uid: uid,
          name: `Customer ${i}`,
          email: `customer${i}@example.com`,
          createdAt: getRandomDate(90) // Users created in last 90 days
        });
      }

      // 3. Initialize Analytics Events Collection (200 events)
      setStatus('Populating "analytics_events" collection (200 events)...');
      const eventTypes = ['page_view', 'add_to_cart', 'checkout_started', 'purchase'];
      for (let i = 0; i < 200; i++) {
        await addDoc(collection(db, 'analytics_events'), {
          eventType: eventTypes[Math.floor(Math.random() * eventTypes.length)],
          timestamp: getRandomDate(30),
          userId: userIds[Math.floor(Math.random() * userIds.length)]
        });
      }

      // 4. Initialize Ad Campaigns Collection (5 diverse campaigns)
      setStatus('Populating "ad_campaigns" collection...');
      const campaigns = [
        { name: 'Diwali Mega Sale', platform: 'Google Ads', spend: 850, impressions: 15000, clicks: 450 },
        { name: 'Summer Collection', platform: 'Facebook', spend: 450, impressions: 8000, clicks: 200 },
        { name: 'Influencer Promo', platform: 'Instagram', spend: 300, impressions: 5000, clicks: 120 },
        { name: 'Retargeting Q3', platform: 'Google Ads', spend: 200, impressions: 2500, clicks: 80 },
        { name: 'Organic Social', platform: 'Twitter', spend: 0, impressions: 1000, clicks: 35 }
      ];
      for (const camp of campaigns) {
        await addDoc(collection(db, 'ad_campaigns'), {
          campaignName: camp.name,
          platform: camp.platform,
          spent: camp.spend,
          impressions: camp.impressions,
          clicks: camp.clicks,
          startDate: getRandomDate(60)
        });
      }

      // 5. Initialize Internal Promos Collection
      setStatus('Populating "internal_promos" collection...');
      const internalPromos = [
        {
          campaignName: 'Internal Promo 1',
          title: 'Summer Tech Bundle',
          description: 'Get our top 3 gadgets in a single bundle and save 30% instantly.',
          imageUrl: 'https://images.unsplash.com/photo-1550009158-9ebf6d1736eb?w=1200&q=80',
          linkUrl: '/products'
        },
        {
          campaignName: 'Internal Promo 2',
          title: 'Flash Sale: 50% Off',
          description: 'Limited time offer on all premium audio accessories.',
          imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=80',
          linkUrl: '/products'
        },
        {
          campaignName: 'Internal Promo 3',
          title: 'VIP Member Access',
          description: 'Sign in to unlock exclusive pricing on new arrivals.',
          imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&q=80',
          linkUrl: '/login'
        }
      ];
      for (const promo of internalPromos) {
        await addDoc(collection(db, 'internal_promos'), {
          ...promo,
          createdAt: serverTimestamp(),
          active: true
        });
      }

      // 6. Initialize Orders Collection (25 random orders)
      setStatus('Populating "orders" collection (25 orders)...');
      for (let i = 0; i < 25; i++) {
        // Pick 1 to 3 random products
        const numItems = Math.floor(Math.random() * 3) + 1;
        const items = [];
        let totalAmount = 0;
        for(let j=0; j<numItems; j++) {
          const product = mockProducts[Math.floor(Math.random() * mockProducts.length)];
          items.push({ ...product, quantity: 1 });
          totalAmount += product.price;
        }

        await addDoc(collection(db, 'orders'), {
          orderId: `ORD-${Math.floor(Math.random() * 1000000)}`,
          userId: userIds[Math.floor(Math.random() * userIds.length)],
          amount: totalAmount,
          status: 'Completed',
          createdAt: getRandomDate(30), // Orders in last 30 days
          items: items
        });
      }

      setStatus('✅ Success! Beautiful Dashboard Data has been injected!');
    } catch (error) {
      console.error(error);
      setStatus(`❌ Error: ${error.message}. Make sure your Firestore rules are set to allow read/writes!`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-20 text-center">
      <h1 className="text-3xl font-black text-slate-900 mb-6">Database Setup</h1>
      <p className="text-slate-600 mb-8">
        Firestore collections are automatically created when the first document is added. 
        Click the button below to populate all required collections with dummy data so they appear in your Firebase Console.
      </p>
      
      <button 
        onClick={initializeCollections}
        disabled={loading}
        className="bg-blue-600 text-white font-bold py-4 px-8 rounded-full hover:bg-blue-700 disabled:bg-slate-400 transition-colors shadow-lg"
      >
        {loading ? 'Processing...' : 'Enable & Populate Collections'}
      </button>

      {status && (
        <div className={`mt-8 p-4 rounded-xl font-medium ${status.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-800'}`}>
          {status}
        </div>
      )}
    </div>
  );
}
