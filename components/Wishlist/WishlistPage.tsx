import React, { useEffect, useState } from 'react';
import Header from '../common/Header';
import { useAuth } from '../../context/AuthContext';
import { useCartWishlist } from '../../context/CartWishlistContext';
import { FirebaseService } from '../../services/firebaseService';
import type { PageId } from '../../App';
import type { WishlistItem } from '../../types';

interface WishlistPageProps {
  showPage: (id: PageId) => void;
}

const WishlistPage: React.FC<WishlistPageProps> = ({ showPage }) => {
  const { currentUser } = useAuth();
  const { addToCart, toggleWishlist, wishlist } = useCartWishlist();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      if (currentUser) {
        try {
          const items = await FirebaseService.fetchWishlistItems(currentUser.uid);
          setWishlistItems(items);
        } catch (error) {
          console.error("Error fetching wishlist items:", error);
          setWishlistItems([]);
        }
      } else {
        setWishlistItems([]);
      }
      setLoading(false);
    };

    fetchItems();
  }, [currentUser, wishlist]); // Re-fetch when wishlist keys change in context

  if (loading) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="My Wishlist" showBackButton={true} onBack={() => showPage('appContainer')} />
        <div className="flex-1 p-5 text-center text-gray-500">Loading wishlist...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header title="My Wishlist" showBackButton={true} onBack={() => showPage('appContainer')} />
      <div className="flex-1 p-5 overflow-y-auto" id="wishlistContainer">
        {wishlistItems.length === 0 ? (
          <div className="text-center mt-12 text-gray-400">
            <i className="fas fa-heart-broken text-5xl mb-4"></i>
            <p>Your wishlist is empty. Start adding items!</p>
          </div>
        ) : (
          wishlistItems.map((item) => {
            const dishImage = item.imageUrl || 'https://picsum.photos/150';
            const discount = item.discount || 0;
            const discountedPrice = parseFloat(item.price.toFixed(2));
            const originalPrice = discountedPrice / (1 - discount / 100); // Calculate original price

            return (
              <div key={item.key} className="flex items-center bg-white p-3 rounded-lg mb-3 shadow-sm">
                <img src={dishImage} alt={item.name} className="w-16 h-16 rounded-lg object-cover mr-4" />
                <div className="flex-1">
                  <h4 className="m-0 text-base">{item.name}</h4>
                  <p className="m-0 mt-0.5 text-primary font-semibold">
                    ₹{discountedPrice.toFixed(2)}
                    {discount > 0 && (
                      <span className="text-sm text-lightText line-through ml-1.5 font-normal">
                        ₹{originalPrice.toFixed(2)}
                      </span>
                    )}
                  </p>
                  {discount > 0 && (
                    <p className="m-0 text-sm text-danger">Save {discount}%</p>
                  )}
                </div>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => addToCart({ ...item, key: item.key, price: { final: originalPrice, restaurantPrice: 0, adminFee: 0 }, customerPrice: discountedPrice, unit: item.unit || 'N/A', description: '' }, 1)} // Reconstruct dish to add to cart
                    className="w-auto px-4 py-2 bg-primary-gradient text-white font-semibold rounded-lg text-sm m-0 shadow-md"
                  >
                    <i className="fas fa-shopping-basket mr-1"></i> Add
                  </button>
                  <button
                    onClick={() => toggleWishlist({ ...item, key: item.key, price: { final: originalPrice, restaurantPrice: 0, adminFee: 0 }, customerPrice: discountedPrice, unit: item.unit || 'N/A', description: '' })} // Reconstruct dish to toggle wishlist
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-danger text-white shadow-md"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
