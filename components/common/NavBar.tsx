import React from 'react';
import type { PageId } from '../../App';

interface NavBarProps {
  currentPage: PageId;
  showPage: (id: PageId) => void;
}

const NavBar: React.FC<NavBarProps> = ({ currentPage, showPage }) => {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 z-50 h-[70px] w-full max-w-[414px] flex items-center justify-around rounded-t-3xl bg-primary-gradient shadow-2xl px-7">
      <div
        className={`flex flex-col items-center cursor-pointer text-white/60 transition-all duration-300 hover:text-white ${currentPage === 'appContainer' ? 'text-white drop-shadow' : ''}`}
        onClick={() => showPage('appContainer')}
      >
        <i className="fas fa-home text-xl mb-0.5"></i>
        <p className="m-0 text-xs font-medium">Home</p>
      </div>
      <div
        className={`flex flex-col items-center cursor-pointer text-white/60 transition-all duration-300 hover:text-white ${currentPage === 'ordersPage' ? 'text-white drop-shadow' : ''}`}
        onClick={() => showPage('ordersPage')}
      >
        <i className="fas fa-receipt text-xl mb-0.5"></i>
        <p className="m-0 text-xs font-medium">Orders</p>
      </div>
      <div
        className={`flex flex-col items-center cursor-pointer text-white/60 transition-all duration-300 hover:text-white ${currentPage === 'wishlistPage' ? 'text-white drop-shadow' : ''}`}
        onClick={() => showPage('wishlistPage')}
      >
        <i className="fas fa-heart text-xl mb-0.5"></i>
        <p className="m-0 text-xs font-medium">Wishlist</p>
      </div>
      <div
        className={`flex flex-col items-center cursor-pointer text-white/60 transition-all duration-300 hover:text-white ${currentPage === 'profilePage' ? 'text-white drop-shadow' : ''}`}
        onClick={() => showPage('profilePage')}
      >
        <i className="fas fa-user text-xl mb-0.5"></i>
        <p className="m-0 text-xs font-medium">Profile</p>
      </div>
    </nav>
  );
};

export default NavBar;
