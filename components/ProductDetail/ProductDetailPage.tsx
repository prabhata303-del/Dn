import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from '../common/Header';
import { useCartWishlist } from '../../context/CartWishlistContext';
import { MAX_ITEM_QTY } from '../../constants';
import type { PageId } from '../../App';
import type { Dish } from '../../types';

interface ProductDetailPageProps {
  showPage: (id: PageId) => void;
  dish: Dish | null;
  allDishesData: Dish[]; // Needed for getting actual dish data (not just the prop)
}

const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ showPage, dish, allDishesData }) => {
  const { cart, addToCart, wishlist, toggleWishlist } = useCartWishlist();
  const [pdpQuantity, setPdpQuantity] = useState(1);
  const [currentSlide, setCurrentSlide] = useState(0);
  const pdpAutoScrollIntervalRef = useRef<number | null>(null);

  // Ensure we're working with the latest dish data from allDishesData if possible
  const currentDish = dish ? allDishesData.find(d => d.key === dish.key) : null;

  const images = currentDish?.images && currentDish.images.length > 0
    ? currentDish.images
    : [currentDish?.imageUrl || 'https://picsum.photos/300/250'];

  const goToPdpSlide = useCallback((index: number) => {
    const slider = document.getElementById('pdpSlider');
    const dots = document.querySelectorAll('#pdpDots .pdp-dot');
    if (slider && dots.length > 0) {
      slider.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
      setCurrentSlide(index);
    }
  }, []);

  const pdpNextSlide = useCallback(() => {
    if (images.length <= 1) return;
    let nextIndex = currentSlide + 1;
    if (nextIndex >= images.length) nextIndex = 0;
    goToPdpSlide(nextIndex);
  }, [currentSlide, goToPdpSlide, images.length]);

  useEffect(() => {
    // Reset state when a new dish is loaded or component mounts
    setPdpQuantity(1);
    setCurrentSlide(0);
    goToPdpSlide(0);

    // Clear and restart auto-scroll if there's more than one image
    if (pdpAutoScrollIntervalRef.current) {
      clearInterval(pdpAutoScrollIntervalRef.current);
    }
    if (images.length > 1) {
      pdpAutoScrollIntervalRef.current = window.setInterval(pdpNextSlide, 2000); // 2 sec auto-scroll
    }

    // Cleanup interval on unmount
    return () => {
      if (pdpAutoScrollIntervalRef.current) {
        clearInterval(pdpAutoScrollIntervalRef.current);
      }
    };
  }, [currentDish, images.length, goToPdpSlide, pdpNextSlide]);

  if (!currentDish) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Product Details" showBackButton={true} onBack={() => showPage('appContainer')} />
        <div className="flex-1 p-5 text-center text-gray-500">Product not found.</div>
      </div>
    );
  }

  const discount = currentDish.discount || 0;
  // Fix: currentDish.price.final and currentDish.customerPrice are already numbers
  const originalPrice = currentDish.price.final;
  const discountedPrice = currentDish.customerPrice;
  const isInStock = currentDish.isInStock === undefined ? true : currentDish.isInStock;
  const isWished = wishlist.includes(currentDish.key);

  const handleAddToCart = () => {
    const existingItem = cart.find(i => i.id === currentDish.key);
    const currentTotal = existingItem ? existingItem.quantity : 0;

    if (currentTotal + pdpQuantity > MAX_ITEM_QTY) {
      alert(`You can only have a maximum of ${MAX_ITEM_QTY} of this item in your cart (Current: ${currentTotal}, Adding: ${pdpQuantity}). Please reduce the quantity.`);
      return;
    }

    addToCart(currentDish, pdpQuantity);
    alert(`${pdpQuantity} x ${currentDish.name} added to cart!`);
    showPage('cartPage');
  };

  const handleToggleWishlist = () => {
    toggleWishlist(currentDish);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header title="Product Details" showBackButton={true} onBack={() => showPage('appContainer')} />

      <div className="flex-1 overflow-y-auto">
        {/* Image Slider */}
        <div className="w-full h-[250px] overflow-hidden relative bg-gray-50">
          <div id="pdpSlider" className="flex transition-transform duration-300 ease-out h-full">
            {images.map((imgSrc, index) => (
              <div key={index} className="min-w-full h-full">
                <img src={imgSrc} alt={currentDish.name} className="w-full h-full object-contain" />
              </div>
            ))}
          </div>
          <div id="pdpDots" className="absolute bottom-2.5 left-0 right-0 flex justify-center gap-1.5">
            {images.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full cursor-pointer ${currentSlide === index ? 'bg-primary' : 'bg-gray-300'}`}
                onClick={() => goToPdpSlide(index)}
              ></div>
            ))}
          </div>
        </div>

        <div className="p-5">
          {/* Price & Discount */}
          <div className="flex justify-between items-start">
            <div>
              <span className="text-2xl font-bold text-primary">₹{discountedPrice.toFixed(2)}</span>
              {discount > 0 && (
                <span className="text-base text-lightText line-through ml-2.5 font-normal">₹{originalPrice.toFixed(2)}</span>
              )}
            </div>
            {discount > 0 && (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-danger text-xs font-bold text-white shadow-md">
                -{discount}%
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="mb-5">
            <h2 className="text-2xl font-bold mb-1.5">{currentDish.name}</h2>
            <p className="text-lightText">Unit: {currentDish.unit || 'Unit N/A'}</p>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="flex items-center justify-between mt-5 py-4 border-t border-gray-100">
            <label className="font-semibold">Quantity (Max {MAX_ITEM_QTY}):</label>
            <div className="flex items-center gap-2 bg-white border border-borderColor p-1.5 rounded-full">
              <button
                onClick={() => setPdpQuantity(prev => (prev > 1 ? prev - 1 : 1))}
                className="bg-white border-none w-6 h-6 rounded-full cursor-pointer text-primary font-bold shadow-sm disabled:opacity-50"
                disabled={pdpQuantity <= 1}
              >
                <i className="fas fa-minus"></i>
              </button>
              <span className="text-lg font-semibold">{pdpQuantity}</span>
              <button
                onClick={() => setPdpQuantity(prev => (prev < MAX_ITEM_QTY ? prev + 1 : MAX_ITEM_QTY))}
                className="bg-white border-none w-6 h-6 rounded-full cursor-pointer text-primary font-bold shadow-sm disabled:opacity-50"
                disabled={pdpQuantity >= MAX_ITEM_QTY}
              >
                <i className="fas fa-plus"></i>
              </button>
            </div>
          </div>
          <p className="text-danger text-sm font-semibold mt-1.5">
            {isInStock ? `Maximum purchase quantity per item: ${MAX_ITEM_QTY}` : 'This product is currently out of stock.'}
          </p>

          <button
            onClick={handleAddToCart}
            className="w-full p-4 bg-primary-gradient text-white font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center mt-5"
            disabled={!isInStock}
          >
            <i className="fas fa-shopping-basket mr-2"></i> Add to Cart (Max {MAX_ITEM_QTY})
          </button>

          <h3 className="text-lg font-bold mt-7 mb-2.5 text-primary">Product Description</h3>
          <p className="leading-relaxed text-textColor">{currentDish.description || 'No description available for this product.'}</p>

          <button
            onClick={handleToggleWishlist}
            className={`w-full p-4 rounded-xl shadow-none mt-7 flex items-center justify-center
            ${isWished ? 'bg-danger text-white shadow-red-400/40' : 'bg-white text-textColor'}`}
          >
            <i className={`fas fa-heart mr-2 ${isWished ? 'text-white' : 'text-gray-300'}`}></i>{' '}
            {isWished ? 'Remove from Wishlist' : 'Add to Wishlist'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;