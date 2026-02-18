import React, { useState, useEffect, useCallback } from 'react';
import Header from '../common/Header';
import { useAuth } from '../../context/AuthContext';
import { useCartWishlist } from '../../context/CartWishlistContext';
import { useAppConfig } from '../../context/AppConfigContext';
import { FirebaseService } from '../../services/firebaseService';
import { MIN_ORDER_AMOUNT, MIN_ORDER_QTY } from '../../constants';
import type { PageId } from '../../App';
import type { OrderItemStored, OrderStatus, Dish } from '../../types';

interface CheckoutPageProps {
  showPage: (id: PageId) => void;
  allDishesData: Dish[]; // Pass allDishesData from App.tsx
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ showPage, allDishesData }) => {
  const { currentUser, userData, loading: authLoading } = useAuth();
  const { cart, setCart } = useCartWishlist();
  const { appConfig } = useAppConfig();

  const [customerName, setCustomerName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [addressPincode, setAddressPincode] = useState('');
  const [addressStateDistrict, setAddressStateDistrict] = useState('');
  const [addressFullLine, setAddressFullLine] = useState('');
  const [addressInstructions, setAddressInstructions] = useState('');
  const [isOrderValid, setIsOrderValid] = useState(false);
  const [loading, setLoading] = useState(false);

  const adminDeliveryFee = appConfig.delivery?.deliveryFee || 10.00;
  const freeDeliveryThreshold = appConfig.delivery?.freeDeliveryThreshold || 0;

  const loadCheckoutAddress = useCallback(() => {
    if (userData && userData.address) {
      setCustomerName(userData.name || currentUser?.displayName || currentUser?.email?.split('@')[0] || '');
      setContactPhone(userData.mobile || '');
      setAddressPincode(userData.pincode || '');
      setAddressStateDistrict(`${userData.address.state || 'N/A'}, ${userData.address.district || 'N/A'}`);
      setAddressFullLine(userData.address.line || '');
      setAddressInstructions(''); // Clear instructions
    } else {
      setCustomerName(currentUser?.displayName || currentUser?.email?.split('@')[0] || '');
      setContactPhone('');
      setAddressPincode('');
      setAddressStateDistrict('Address not set. Update in Profile.');
      setAddressFullLine('');
      setAddressInstructions('');
    }
  }, [currentUser, userData]);

  const checkOrderValidity = useCallback(() => {
    // Check editable fields
    const nameValid = customerName.trim() !== '';
    const phoneValid = contactPhone.length === 10 && !isNaN(Number(contactPhone));
    const pincodeValid = addressPincode.length === 6 && !isNaN(Number(addressPincode));
    const addressLineValid = addressFullLine.trim() !== '';

    // Check cart constraints
    const totalQuantity = cart.reduce((a, b) => a + b.quantity, 0);
    const subtotal = cart.reduce((a, b) => a + b.price * b.quantity, 0);
    const cartConstraintsMet = totalQuantity >= MIN_ORDER_QTY && subtotal >= MIN_ORDER_AMOUNT;

    setIsOrderValid(nameValid && phoneValid && pincodeValid && addressLineValid && cartConstraintsMet);
  }, [customerName, contactPhone, addressPincode, addressFullLine, cart]);

  useEffect(() => {
    if (!authLoading && currentUser) {
      loadCheckoutAddress();
    }
  }, [authLoading, currentUser, loadCheckoutAddress]);

  useEffect(() => {
    checkOrderValidity();
  }, [customerName, contactPhone, addressPincode, addressFullLine, cart, checkOrderValidity]);


  const handlePlaceOrder = async () => {
    if (!currentUser) {
      alert("Please login to place an order.");
      showPage('loginPage');
      return;
    }

    if (!isOrderValid) {
      alert("Please fill in all required fields correctly and ensure minimum order criteria are met.");
      return;
    }

    const totalQuantity = cart.reduce((a, b) => a + b.quantity, 0);
    const subtotal = cart.reduce((a, b) => a + b.price * b.quantity, 0);
    const deliveryFee = subtotal >= freeDeliveryThreshold ? 0 : adminDeliveryFee;
    const total = (subtotal + deliveryFee).toFixed(2);

    const fullAddress = `${addressFullLine}, ${addressStateDistrict} (Pincode: ${addressPincode}) - Instructions: ${addressInstructions || 'None'}`;

    const itemsToStore: OrderItemStored[] = cart.map(item => {
      // Find the original dish data to get restaurantPrice and adminFee
      const originalDish = allDishesData.find(d => d.key === item.id);

      return {
        id: item.id,
        name: item.name,
        price: item.price.toFixed(2), // Discounted price
        img: item.img,
        quantity: item.quantity,
        // Fix: Ensure toFixed is called on a number
        restaurantPrice: (originalDish?.price?.restaurantPrice ?? item.price).toFixed(2),
        adminFee: (originalDish?.price?.adminFee?.toFixed(2) ?? '0.00'), // Ensure adminFee is a string with 2 decimal places
      };
    });

    const order = {
      userId: currentUser.uid,
      customerName: customerName,
      email: currentUser.email || 'N/A',
      phone: contactPhone,
      address: fullAddress,
      items: itemsToStore,
      subtotal: subtotal.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      total: total,
      // Fix: Explicitly cast to OrderStatus
      status: 'PLACED' as OrderStatus,
      // Fix: Explicitly cast 'COD' to the literal type "COD" to satisfy the interface.
      method: 'COD' as "COD",
      timestamp: Date.now(),
    };

    setLoading(true);
    try {
      await FirebaseService.placeOrder(order);
      setCart([]); // Clear cart locally
      alert('Order placed successfully!');
      showPage('thankYouPage');
    } catch (e) {
      console.error("Order failed:", e);
      alert("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header title="Checkout" showBackButton={true} onBack={() => showPage('cartPage')} />
      <div className="flex-1 p-5 overflow-y-auto">
        <h3 className="text-lg font-bold mb-4 text-primary">1. Confirm Delivery Address</h3>

        <div className="mb-5">
          <label className="block mb-2 font-semibold text-[#2d3436] text-sm">Customer Name</label>
          <input
            type="text"
            className="w-full p-3.5 border border-gray-200 rounded-xl box-border font-inherit bg-white"
            placeholder="Full Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-semibold text-[#2d3436] text-sm">Mobile Number (For Delivery)</label>
          <input
            type="tel"
            className="w-full p-3.5 border border-gray-200 rounded-xl box-border font-inherit bg-white"
            placeholder="10-digit Mobile Number"
            maxLength={10}
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            required
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-semibold text-[#2d3436] text-sm">Pincode</label>
          <input
            type="tel"
            className="w-full p-3.5 border border-gray-200 rounded-xl box-border font-inherit bg-white"
            placeholder="Pincode"
            maxLength={6}
            value={addressPincode}
            onChange={(e) => setAddressPincode(e.target.value)}
            required
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-semibold text-[#2d3436] text-sm">State & District (From Registration - Read Only)</label>
          <input
            type="text"
            className="w-full p-3.5 border border-gray-200 rounded-xl box-border font-inherit bg-gray-100 text-[#636e72] font-medium"
            value={addressStateDistrict}
            readOnly
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-semibold text-[#2d3436] text-sm">Village / Building / House</label>
          <input
            type="text"
            className="w-full p-3.5 border border-gray-200 rounded-xl box-border font-inherit bg-white"
            placeholder="Flat No, Building Name, Village"
            value={addressFullLine}
            onChange={(e) => setAddressFullLine(e.target.value)}
            required
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-semibold text-[#2d3436] text-sm">Delivery Instructions / Landmark (Optional)</label>
          <input
            type="text"
            className="w-full p-3.5 border border-gray-200 rounded-xl box-border font-inherit bg-white"
            placeholder="e.g., Near Hanuman Temple, Call before arriving"
            value={addressInstructions}
            onChange={(e) => setAddressInstructions(e.target.value)}
          />
        </div>

        <div className="flex items-center text-center text-[#b2bec3] font-semibold text-xs tracking-wider my-6 before:flex-1 before:border-b before:border-[#dfe6e9] before:mr-4 after:flex-1 after:border-b after:border-[#dfe6e9] after:ml-4">
          ORDER CONFIRMATION (COD Only)
        </div>

        <button
          onClick={handlePlaceOrder}
          className="w-full p-4 bg-primary-gradient text-white font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center"
          disabled={!isOrderValid || loading}
        >
          {loading
            ? 'Confirming Order...'
            : !isOrderValid
              ? `Fill all required address details & Min Order ₹${MIN_ORDER_AMOUNT.toFixed(2)} / ${MIN_ORDER_QTY} items`
              : 'Confirm Order'}
        </button>
      </div>
    </div>
  );
};

export default CheckoutPage;