import React from 'react';
import type { Dish } from '../../types';
import { useCartWishlist } from '../../context/CartWishlistContext';

interface DishCardProps {
  dish: Dish;
  onClick: (dish: Dish) => void;
}

const DishCard: React.FC<DishCardProps> = ({ dish, onClick }) => {
  const { wishlist, addToCart, toggleWishlist } = useCartWishlist();
  const isWished = wishlist.includes(dish.key);

  const dishImage = dish.imageUrl || 'https://picsum.photos/150/110';
  const discount = dish.discount || 0;
  // Fix: dish.price.final and dish.customerPrice are already numbers
  const originalPrice = dish.price.final;
  const discountedPrice = dish.customerPrice;

  const priceDisplay = discount > 0
    ? `₹${discountedPrice.toFixed(2)} <span class="text-sm text-lightText line-through ml-1.5 font-normal">₹${originalPrice.toFixed(2)}</span>`
    : `₹${originalPrice.toFixed(2)}`;

  const discountTag = discount > 0 ? (
    <div className="absolute top-1.5 right-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-danger text-xs font-bold text-white shadow-md">
      -{discount}%
    </div>
  ) : null;

  const isInStock = dish.isInStock === undefined ? true : dish.isInStock;
  const stockOverlay = !isInStock ? (
    <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-base font-bold text-danger z-10 rounded-xl">
      Out of Stock
    </div>
  ) : null;
  const cardClass = `relative bg-white rounded-xl shadow-sm overflow-hidden ${!isInStock ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`;

  const handleCardClick = (e: React.MouseEvent) => {
    if (!isInStock) {
      e.stopPropagation(); // Prevent card click if out of stock
      alert('This product is out of stock.');
      return;
    }
    onClick(dish);
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when clicking button
    if (isInStock) {
      addToCart(dish, 1);
    } else {
      alert('This product is out of stock.');
    }
  };

  const handleToggleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when clicking button
    toggleWishlist(dish);
  };

  return (
    <div className={cardClass} onClick={handleCardClick}>
      {stockOverlay}
      {discountTag}
      <img src={dishImage} alt={dish.name} className="w-full h-28 object-contain bg-gray-100" />
      <div className="absolute bottom-2.5 right-2.5 flex gap-1 z-20">
        <button
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200
            ${isWished ? 'bg-danger text-white shadow-red-400/40' : 'bg-white/80 text-gray-400 shadow-lg'}`}
          onClick={handleToggleWishlistClick}
        >
          <i className="fas fa-heart"></i>
        </button>
        <button
          className="w-8 h-8 rounded-full flex items-center justify-center bg-primary text-white shadow-lg transition-colors duration-200 disabled:bg-gray-400"
          onClick={handleAddToCartClick}
          disabled={!isInStock}
        >
          <i className="fas fa-plus"></i>
        </button>
      </div>
      <div className="p-3">
        <h3 className="m-0 mb-1 text-sm whitespace-nowrap overflow-hidden text-ellipsis font-semibold">{dish.name}</h3>
        <p className="text-primary font-bold text-sm m-0" dangerouslySetInnerHTML={{ __html: priceDisplay }}></p>
      </div>
    </div>
  );
};

export default DishCard;