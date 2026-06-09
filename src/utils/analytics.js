import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

// Helper to get UTM parameters from URL and store in LocalStorage
export const captureUTMParameters = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const utmParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  
  let utmObj = {};
  utmParams.forEach(param => {
    const value = urlParams.get(param);
    if (value) utmObj[param] = value;
  });

  if (Object.keys(utmObj).length > 0) {
    localStorage.setItem('utm_params', JSON.stringify(utmObj));
  }
};

const getStoredUTMParameters = () => {
  const stored = localStorage.getItem('utm_params');
  return stored ? JSON.parse(stored) : {};
};

const logEvent = async (eventData) => {
  try {
    const utmParams = getStoredUTMParameters();
    await addDoc(collection(db, 'analytics_events'), {
      ...eventData,
      ...utmParams,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error("Error logging analytics event:", error);
  }
};

export const trackPageView = (page) => {
  logEvent({
    eventType: 'page_view',
    page
  });
};

export const trackImpression = (productId, productName) => {
  logEvent({
    eventType: 'impression',
    productId,
    productName
  });
};

export const trackClick = (productId, productName) => {
  logEvent({
    eventType: 'click',
    productId,
    productName
  });
};

export const trackProductView = (productId) => {
  logEvent({
    eventType: 'product_view',
    productId
  });
};

export const trackAddToCart = (productId) => {
  logEvent({
    eventType: 'add_to_cart',
    productId
  });
};

export const trackCheckout = (cartValue) => {
  logEvent({
    eventType: 'checkout_started',
    cartValue
  });
};

export const trackPurchase = (orderId, revenue) => {
  logEvent({
    eventType: 'purchase',
    orderId,
    revenue
  });
};

export const trackAdImpression = (campaignName) => {
  logEvent({
    eventType: 'ad_impression',
    campaignName
  });
};

export const trackAdClick = (campaignName) => {
  logEvent({
    eventType: 'ad_click',
    campaignName
  });
};
