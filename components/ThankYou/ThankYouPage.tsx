import React from 'react';
import type { PageId } from '../../App';

interface ThankYouPageProps {
  showPage: (id: PageId) => void;
}

const ThankYouPage: React.FC<ThankYouPageProps> = ({ showPage }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-10 text-center">
      <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-5">
        <i className="fas fa-check text-5xl text-primary"></i>
      </div>
      <h2 className="text-2xl text-[#2d3436]">Order Placed!</h2>
      <p className="text-[#636e72]">Your food is being prepared by Shuvidha Seva. Check your email for confirmation! (Simulated)</p>
      <button
        onClick={() => showPage('ordersPage')}
        className="w-full p-4 bg-primary-gradient text-white font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center mt-7 max-w-xs"
      >
        Track Order
      </button>
      <a href="#" onClick={() => showPage('appContainer')} className="mt-5 block text-lightText no-underline">
        Back to Home
      </a>
    </div>
  );
};

export default ThankYouPage;
