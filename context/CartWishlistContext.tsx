import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { useAuth } from './AuthContext';
import { FirebaseService } from '../services/firebaseService';
import { MAX_ITEM_QTY, MIN_ORDER_AMOUNT, MIN_ORDER_QTY } from '../constants';
import type { CartItem, Dish, WishlistItem } from '../types';

interface CartWishlistContextType {
  cart: CartItem[];
  wishlist: string[]; // Stores only dish keys in wishlist
  addToCart: (dish: Dish, quantity?: number) => void;
  modQty: (itemId: string, num: number) => void;
  toggleWishlist: (dish: Dish) => void;
  updateCartUI: (currentCart: CartItem[]) => void;
  listenForWishlistUpdates: (uid: string | null) => void;
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>; // Added for CheckoutPage
}

const CartWishlistContext = createContext<CartWishlistContextType | undefined>(undefined);

interface CartWishlistProviderProps {
  children: ReactNode;
}

export const CartWishlistProvider: React.FC<CartWishlistProviderProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const wishlistUnsubscribeRef = useRef<(() => void) | undefined>(undefined);

  const addToCart = useCallback((dish: Dish, quantity: number = 1) => {
    if (!currentUser) return;

    if (dish.isInStock === false) {
      alert('This product is currently out of stock.');
      return;
    }

    const discountedPrice = parseFloat(dish.customerPrice.toFixed(2));

    setCart(prevCart => {
      const existingItem = prevCart.find(i => i.id === dish.key);
      let newQuantity = quantity;

      if (existingItem) {
        newQuantity = existingItem.quantity + quantity;
      }

      if (newQuantity > MAX_ITEM_QTY) {
        alert(`Cannot add. Maximum quantity for this item is ${MAX_ITEM_QTY}.`);
        // If it was a single item add from a card button and quantity was below max
        if (existingItem && existingItem.quantity < MAX_ITEM_QTY && quantity === 1) {
          existingItem.quantity = MAX_ITEM_QTY;
          alert(`Quantity automatically adjusted to the maximum of ${MAX_ITEM_QTY}.`);
          return [...prevCart]; // Return updated cart
        }
        return prevCart; // Do not update cart if max exceeded
      } else {
        if (existingItem) {
          return prevCart.map(item =>
            item.id === dish.key ? { ...item, quantity: newQuantity } : item
          );
        } else {
          return [...prevCart, { id: dish.key, name: dish.name, price: discountedPrice, img: dish.imageUrl, quantity: newQuantity }];
        }
      }
    });
  }, [currentUser]);

  const modQty = useCallback((itemId: string, num: number) => {
    setCart(prevCart => {
      const itemToModify = prevCart.find(x => x.id === itemId);
      if (itemToModify) {
        const newQty = itemToModify.quantity + num;

        if (newQty < 1) {
          return prevCart.filter(x => x.id !== itemId); // Remove item if quantity drops to 0 or less
        } else if (newQty > MAX_ITEM_QTY) {
          alert(`Cannot increase quantity above maximum limit of ${MAX_ITEM_QTY}.`);
          return prevCart; // Return original cart if max exceeded
        } else {
          return prevCart.map(item =>
            item.id === itemId ? { ...item, quantity: newQty } : item
          );
        }
      }
      return prevCart;
    });
  }, []);

  const toggleWishlist = useCallback(async (dish: Dish) => {
    if (!currentUser) return; // AuthContext should prevent this, but for safety

    if (dish.isInStock === false) {
      alert('This product is currently out of stock.');
      return;
    }

    const isWished = wishlist.includes(dish.key);
    await FirebaseService.toggleWishlist(currentUser.uid, dish, isWished);
  }, [currentUser, wishlist]);


  const updateCartUI = useCallback((currentCart: CartItem[]) => {
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
      cartCountElement.textContent = currentCart.reduce((a, b) => a + b.quantity, 0).toString();
    }
  }, []);

  const listenForWishlistUpdates = useCallback((uid: string | null) => {
    if (wishlistUnsubscribeRef.current) {
      wishlistUnsubscribeRef.current(); // Detach previous listener
    }

    if (uid) {
      wishlistUnsubscribeRef.current = FirebaseService.listenForWishlistUpdates(uid, (wishlistKeys) => {
        setWishlist(wishlistKeys);
      });
    } else {
      setWishlist([]); // Clear wishlist if no user
    }
  }, []);

  useEffect(() => {
    updateCartUI(cart); // Update UI whenever local cart state changes
  }, [cart, updateCartUI]);

  const value = {
    cart,
    wishlist,
    addToCart,
    modQty,
    toggleWishlist,
    updateCartUI,
    listenForWishlistUpdates,
    setCart,
  };

  return <CartWishlistContext.Provider value={value}>{children}</CartWishlistContext.Provider>;
};

export const useCartWishlist = (): CartWishlistContextType => {
  const context = useContext(CartWishlistContext);
  if (context === undefined) {
    throw new Error('useCartWishlist must be used within a CartWishlistProvider');
  }
  return context;
};