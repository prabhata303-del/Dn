import React from 'react';
import type { PageId } from '../../App';

interface CartFABProps {
  showPage: (id: PageId) => void;
  cartItemCount: number;
}

const CartFAB: React.FC<CartFABProps> = ({ showPage, cartItemCount }) => {
  return (
    <div className="fixed bottom-20 right-5 z-40"> {/* Adjusted bottom for nav bar */}
      <button
        onClick={() => showPage('cartPage')}
        className="w-15 h-15 rounded-full flex items-center justify-center bg-white text-primary text-2xl shadow-lg cursor-pointer relative transition-transform duration-200 active:scale-90"
      >
        <i className="fas fa-shopping-basket"></i>
        {cartItemCount > 0 && (
          <div className="absolute top-[-2px] right-[-2px] bg-danger text-white rounded-full w-5.5 h-5.5 text-xs flex items-center justify-center font-extrabold shadow-md border-2 border-white">
            {cartItemCount}
          </div>
        )}
      </button>
    </div>
  );
};

export default CartFAB;
