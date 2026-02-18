import React, { useEffect, useState, useCallback, useRef } from 'react';
import Header from '../common/Header';
import { useAuth } from '../../context/AuthContext';
import { FirebaseService } from '../../services/firebaseService';
import type { PageId } from '../../App';
import type { Order, OrderItemStored } from '../../types';

interface OrdersPageProps {
  showPage: (id: PageId) => void;
}

const OrdersPage: React.FC<OrdersPageProps> = ({ showPage }) => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const ordersUnsubscribeRef = useRef<(() => void) | undefined>(undefined);

  const confirmCancelOrder = useCallback((orderKey: string) => {
    if (window.confirm("Kya aap sach mein yeh order cancel karna chahte hain? Ek baar cancel hone ke baad wapas nahi ho payega.")) {
      FirebaseService.cancelOrder(orderKey)
        .catch(e => {
          alert("Order cancel karne mein fail ho gaye. Kripya dobara try karein.");
          console.error("Cancellation Failed:", e);
        });
    }
  }, []);

  const confirmDeleteOrder = useCallback((orderKey: string) => {
    if (window.confirm("Kya aap sach mein yeh order history se hatana chahte hain?")) {
      FirebaseService.deleteOrder(orderKey)
        .catch(e => {
          alert("Order history se hatane mein fail ho gaye. Kripya dobara try karein.");
          console.error("Deletion Failed:", e);
        });
    }
  }, []);

  const updateOrderCardHTML = useCallback((o: Order): string => {
    const st = o.customerStatus;
    let s1 = '', s2 = '', s3 = '', s4 = '';

    // Apply tracking bar logic
    if (st.startsWith('Cancelled')) {
      s1 = 'passed'; s2 = 'passed'; s3 = 'passed'; // Simulating progress before cancellation
    } else if (st !== 'Done') {
      if (st === 'Placed') s1 = 'active';
      else if (st === 'Preparing') { s1 = 'passed'; s2 = 'active'; }
      else if (st === 'On Way') { s1 = 'passed'; s2 = 'passed'; s3 = 'active'; }
    } else if (st === 'Done') {
      s1 = 'passed'; s2 = 'passed'; s3 = 'passed'; s4 = 'active';
    }

    // Fix: Ensure orderItems is an array of OrderItemStored
    const orderItems: OrderItemStored[] = Array.isArray(o.items)
      ? o.items
      : (o.items ? Object.values(o.items) : []);

    let itemsHtml = orderItems.map((item: OrderItemStored) => { // Explicitly type item here
      const itemPrice = parseFloat(item.price || '0'); // price is string, parse to number
      const itemQuantity = item.quantity || 0; // quantity is number
      const itemTotal = (itemPrice * itemQuantity).toFixed(2);
      const itemImage = item.img || 'https://picsum.photos/50';
      const isRemoved = item.status === 'CANCELLED_OUT_OF_STOCK';
      const itemStatusStyle = isRemoved ? 'opacity: 0.5; text-decoration: line-through;' : '';
      const itemStatusText = isRemoved ? `<span class="text-danger text-xs font-semibold">(Out of Stock)</span>` : '';

      return `
        <div style="${itemStatusStyle}" class="flex items-center mb-2.5 pb-2.5 border-b border-gray-100">
          <img src="${itemImage}" alt="${item.name}" class="w-12 h-12 rounded-lg object-cover mr-2.5">
          <div class="flex-1">
            <h5 class="m-0 text-sm">${item.name} ${itemStatusText}</h5>
            <p class="m-0 text-xs text-[#636e72]">Qty: ${item.quantity} | ₹${itemPrice.toFixed(2)}/each</p>
          </div>
          <span class="font-bold text-textColor flex-shrink-0">₹${itemTotal}</span>
        </div>
      `;
    }).join('');

    let actionButtonsHtml = '';
    let driverInfoHtml = '';
    let statusColor = st.startsWith('Cancelled') ? 'var(--danger)' : (st === 'Done' ? 'var(--success)' : 'var(--primary-color)');

    if (st === 'Placed') {
      actionButtonsHtml = `
        <div class="flex gap-2.5 mt-4">
            <button onclick="window.confirmCancelOrder('${o.k}')" class="flex-1 p-2.5 bg-danger text-white font-semibold rounded-lg shadow-none">
                <i class="fas fa-times-circle mr-1"></i> Order Cancel Karein
            </button>
        </div>
      `;
    } else if (st === 'Done' || st.startsWith('Cancelled')) {
      actionButtonsHtml = `
        <div class="flex gap-2.5 mt-4">
            <button onclick="window.confirmDeleteOrder('${o.k}')" class="flex-1 p-2.5 bg-gray-500 text-white font-semibold rounded-lg shadow-none text-sm">
                <i class="fas fa-trash-alt mr-1"></i> History Se Hatayein
            </button>
        </div>
      `;
    } else if (st === 'On Way' && o.driverDetails) {
      driverInfoHtml = `
        <div class="flex items-center gap-4 bg-purple-50 p-4 rounded-lg mb-4 border border-purple-200">
            <img src="${o.driverDetails.imageUrl}" alt="${o.driverDetails.name}" class="w-15 h-15 rounded-full object-cover border-2 border-primary">
            <div>
                <h4 class="m-0 text-base text-textColor">Delivery Partner: ${o.driverDetails.name}</h4>
                <p class="m-0 mt-0.5 text-sm text-lightText font-semibold">Mobile: ${o.driverDetails.mobile}</p>
                <p class="m-0 text-sm font-bold text-danger">**Aapka order nikal chuka hai!**</p>
            </div>
        </div>
      `;
      actionButtonsHtml = `
        <div class="flex gap-2.5 mt-4">
            <button onclick="window.open('tel:${o.driverDetails.mobile}', '_system')" class="flex-1 p-2.5 bg-primary text-white font-semibold rounded-lg">
                <i class="fas fa-phone mr-1"></i> Call Delivery Boy
            </button>
        </div>
      `;
    }

    let trackingBarHtml = `
      <div class="flex justify-between relative mt-6">
          <div class="absolute top-2 left-0 right-0 h-1 bg-gray-100 z-10 rounded-sm"></div>
          <div class="relative z-20 flex flex-col items-center w-1/4">
              <div class="w-4 h-4 rounded-full bg-gray-200 border-2 border-white shadow-sm transition-all duration-300 ${s1 === 'passed' ? 'bg-primary' : (s1 === 'active' ? 'bg-primary scale-125 border-white' : '')}"></div>
              <p class="text-xs mt-2 text-[#b2bec3] font-semibold uppercase ${s1 === 'passed' ? 'text-primary' : ''}">Placed</p>
          </div>
          <div class="relative z-20 flex flex-col items-center w-1/4">
              <div class="w-4 h-4 rounded-full bg-gray-200 border-2 border-white shadow-sm transition-all duration-300 ${s2 === 'passed' ? 'bg-primary' : (s2 === 'active' ? 'bg-primary scale-125 border-white' : '')}"></div>
              <p class="text-xs mt-2 text-[#b2bec3] font-semibold uppercase ${s2 === 'passed' ? 'text-primary' : ''}">Prep</p>
          </div>
          <div class="relative z-20 flex flex-col items-center w-1/4">
              <div class="w-4 h-4 rounded-full bg-gray-200 border-2 border-white shadow-sm transition-all duration-300 ${s3 === 'passed' ? 'bg-primary' : (s3 === 'active' ? 'bg-primary scale-125 border-white' : '')}"></div>
              <p class="text-xs mt-2 text-[#b2bec3] font-semibold uppercase ${s3 === 'passed' ? 'text-primary' : ''}">On Way</p>
          </div>
          <div class="relative z-20 flex flex-col items-center w-1/4">
              <div class="w-4 h-4 rounded-full bg-gray-200 border-2 border-white shadow-sm transition-all duration-300 ${s4 === 'passed' || s4 === 'active' ? 'bg-primary scale-125 border-white' : ''}" style="background: ${st.startsWith('Cancelled') ? 'var(--danger)' : ''};"></div>
              <p class="text-xs mt-2 font-semibold uppercase ${st.startsWith('Cancelled') ? 'text-danger' : (st === 'Done' ? 'text-primary' : 'text-[#b2bec3]')}">${st === 'Done' || st.startsWith('Cancelled') ? st : 'Done'}</p>
          </div>
      </div>
    `;

    return `
      <div class="bg-white rounded-xl p-5 mb-5 shadow-sm" id="order-${o.k}">
          <div class="flex justify-between font-semibold mb-2.5">
              <span>Order ID: #${o.k.substring(1, 6)}</span>
              <span style="color:${statusColor}">${st}</span>
          </div>
          
          ${driverInfoHtml}

          <div class="my-4 p-2.5 bg-gray-50 rounded-lg">
              ${itemsHtml}
              <div class="flex justify-between font-bold mt-2.5 pt-2.5 border-t border-dashed border-gray-200">
                  <span>Payment Method:</span>
                  <span class="text-success">${o.method}</span>
              </div>
              <div class="flex justify-between font-bold text-lg text-primary mt-1.5">
                  <span>Total Amount:</span>
                  <span>₹${o.total}</span>
              </div>
          </div>

          <p class="text-sm text-[#636e72] mt-2.5 mb-5">
              **Delivering to:** ${o.address}
          </p>
          
          ${o.cancellationReason && o.status.startsWith('CANCELLED') ? `<p class="text-danger text-sm font-semibold mt-[-10px]">Cancellation Reason: ${o.cancellationReason}</p>` : ''}

          ${trackingBarHtml}
          
          ${actionButtonsHtml}
      </div>
    `;
  }, []);

  useEffect(() => {
    if (currentUser?.uid) {
      setLoading(true);
      ordersUnsubscribeRef.current = FirebaseService.listenForOrders(currentUser.uid, (fetchedOrders) => {
        setOrders(fetchedOrders);
        setLoading(false);
      });
    } else {
      setOrders([]);
      setLoading(false);
    }

    return () => {
      if (ordersUnsubscribeRef.current) {
        ordersUnsubscribeRef.current();
      }
    };
  }, [currentUser]);

  // Expose global functions for onclick events (used in dangerouslySetInnerHTML)
  useEffect(() => {
    // Add these to window object to be accessible from `onClick` string in dangerouslySetInnerHTML
    (window as any).confirmCancelOrder = confirmCancelOrder;
    (window as any).confirmDeleteOrder = confirmDeleteOrder;
  }, [confirmCancelOrder, confirmDeleteOrder]);


  if (loading) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="My Orders" showBackButton={true} onBack={() => showPage('appContainer')} />
        <div className="flex-1 p-5 text-center text-gray-500">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header title="My Orders" showBackButton={true} onBack={() => showPage('appContainer')} />
      <div className="flex-1 p-5 overflow-y-auto" id="ordersListContainer">
        {orders.length === 0 ? (
          <p className="text-center text-gray-600 mt-12">Abhi koi order nahi hai. Naya order place karein!</p>
        ) : (
          orders.map((order) => (
            <div key={order.k} dangerouslySetInnerHTML={{ __html: updateOrderCardHTML(order) }} />
          ))
        )}
      </div>
    </div>
  );
};

export default OrdersPage;