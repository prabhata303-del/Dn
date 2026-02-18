import React, { useEffect, useState, useCallback } from 'react';
import Header from '../common/Header';
import { useCartWishlist } from '../../context/CartWishlistContext';
import { useAppConfig } from '../../context/AppConfigContext';
import { MIN_ORDER_AMOUNT, MIN_ORDER_QTY } from '../../constants';
import type { PageId } from '../../App';
import type { CartItem } from '../../types';

interface CartPageProps {
  showPage: (id: PageId) => void;
}

const CartPage: React.FC<CartPageProps> = ({ showPage }) => {
  const { cart, modQty } = useCartWishlist();
  const { appConfig } = useAppConfig();
  const [subtotal, setSubtotal] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [total, setTotal] = useState(0);
  const [cartConstraintsMet, setCartConstraintsMet] = useState(false);
  const adminDeliveryFee = appConfig.delivery?.deliveryFee || 10.00;
  const freeDeliveryThreshold = appConfig.delivery?.freeDeliveryThreshold || 0;

  const calculateCartSummary = useCallback((currentCart: CartItem[]) => {
    const newSubtotal = currentCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const newDeliveryFee = newSubtotal >= freeDeliveryThreshold ? 0 : adminDeliveryFee;
    const newTotal = newSubtotal + newDeliveryFee;

    setSubtotal(newSubtotal);
    setDeliveryFee(newDeliveryFee);
    setTotal(newTotal);

    const totalQuantity = currentCart.reduce((sum, item) => sum + item.quantity, 0);
    setCartConstraintsMet(totalQuantity >= MIN_ORDER_QTY && newSubtotal >= MIN_ORDER_AMOUNT);
  }, [adminDeliveryFee, freeDeliveryThreshold]);

  useEffect(() => {
    calculateCartSummary(cart);
  }, [cart, calculateCartSummary]);


  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header title="My Cart" showBackButton={true} onBack={() => showPage('appContainer')} />
      <div className="flex-1 p-5 overflow-y-auto">
        {!cartConstraintsMet && (
          <p className="text-danger text-center mb-4">
            Minimum order: {MIN_ORDER_QTY} items AND ₹{MIN_ORDER_AMOUNT.toFixed(2)}
          </p>
        )}
        {cartConstraintsMet && deliveryFee === 0 && (
          <p className="text-success text-center mb-4">You qualify for free delivery!</p>
        )}

        {cart.length === 0 ? (
          <div className="text-center text-gray-600 mt-12">
            <i className="fas fa-shopping-basket text-4xl mb-2.5"></i>
            <p>Your cart is empty.</p>
          </div>
        ) : (
          <div id="cartItemsContainer">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center bg-white p-3 rounded-lg mb-3 shadow-sm">
                <img src={item.img || 'https://picsum.photos/65'} alt={item.name} className="w-16 h-16 rounded-lg object-cover mr-4" />
                <div className="flex-1">
                  <h4 className="m-0 text-base">{item.name}</h4>
                  <p className="m-0 mt-0.5 text-primary font-semibold">
                    ₹{item.price.toFixed(2)} x {item.quantity} = ₹{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-full">
                  <button
                    onClick={() => modQty(item.id, -1)}
                    className="bg-white border-none w-6 h-6 rounded-full cursor-pointer text-primary font-bold shadow-sm"
                  >
                    <i className="fas fa-minus"></i>
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => modQty(item.id, 1)}
                    className="bg-white border-none w-6 h-6 rounded-full cursor-pointer text-primary font-bold shadow-sm"
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 border-t border-borderColor pt-5">
          <div className="flex justify-between mb-2.5">
            <span>Subtotal</span>
            <span id="subtotal-price">₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-2.5">
            <span>Delivery Fee</span>
            <span id="delivery-fee-display">{deliveryFee === 0 ? 'Free' : `₹${deliveryFee.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-bold text-xl text-[#2d3436] mt-2.5">
            <span>Total</span>
            <span id="total-price">₹{total.toFixed(2)}</span>
          </div>
          <button
            onClick={() => showPage('checkoutPage')}
            className="w-full p-4 bg-primary-gradient text-white font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center mt-6"
            disabled={!cartConstraintsMet}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
