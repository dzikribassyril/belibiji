// Utility functions for managing cart in cookies

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  category: string;
}

const CART_COOKIE_NAME = 'belibiji_cart';

// Get cart from cookies
export const getCart = (): CartItem[] => {
  if (typeof document === 'undefined') return [];
  
  const cookies = document.cookie.split(';');
  const cartCookie = cookies.find(c => c.trim().startsWith(`${CART_COOKIE_NAME}=`));
  
  if (!cartCookie) return [];
  
  try {
    const cartData = decodeURIComponent(cartCookie.split('=')[1]);
    return JSON.parse(cartData);
  } catch (error) {
    console.error('Error parsing cart cookie:', error);
    return [];
  }
};

// Add item to cart
export const addToCart = (item: CartItem): CartItem[] => {
  const cart = getCart();
  
  // Check if item already exists
  const existingItem = cart.find(c => c.productId === item.productId);
  
  if (existingItem) {
    existingItem.qty += item.qty;
  } else {
    cart.push(item);
  }
  
  saveCart(cart);
  return cart;
};

// Remove item from cart
export const removeFromCart = (productId: string): CartItem[] => {
  const cart = getCart();
  const filtered = cart.filter(item => item.productId !== productId);
  saveCart(filtered);
  return filtered;
};

// Update item quantity
export const updateCartQty = (productId: string, qty: number): CartItem[] => {
  const cart = getCart();
  const item = cart.find(c => c.productId === productId);
  
  if (item) {
    item.qty = Math.max(1, qty);
  }
  
  saveCart(cart);
  return cart;
};

// Clear entire cart
export const clearCart = (): void => {
  document.cookie = `${CART_COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('belibiji_cart_updated'));
  }
};

// Save cart to cookies
const saveCart = (cart: CartItem[]): void => {
  const cartJson = JSON.stringify(cart);
  const encodedCart = encodeURIComponent(cartJson);
  
  // Set cookie to expire in 30 days
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + 30);
  
  document.cookie = `${CART_COOKIE_NAME}=${encodedCart}; expires=${expiryDate.toUTCString()}; path=/`;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('belibiji_cart_updated'));
  }
};
