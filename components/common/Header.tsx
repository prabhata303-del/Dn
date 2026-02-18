import React from 'react';
import { PageId } from '../../App';

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  onBack?: () => void;
  showLogo?: boolean;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  searchTerm?: string;
  customHeaderClass?: string; // For pages like Profile to override styles
}

const Header: React.FC<HeaderProps> = ({
  title,
  showBackButton = false,
  onBack,
  showLogo = false,
  onSearchChange,
  searchTerm,
  customHeaderClass = '',
}) => {
  return (
    <header className={`px-5 py-5 text-white rounded-b-3xl ${customHeaderClass || 'bg-primary-gradient shadow-lg pb-5 pt-12'}`}>
      <div className="flex justify-between items-center">
        {showBackButton && (
          <button onClick={onBack} className={`text-2xl cursor-pointer p-1.5 ${customHeaderClass ? 'text-white' : 'text-white'}`}>
            <i className="fas fa-arrow-left"></i>
          </button>
        )}
        <h1 className={`text-2xl font-bold m-0 ${showBackButton ? 'flex-1 text-center' : ''} ${showLogo ? 'flex items-center' : ''}`}>
          {showLogo && (
            <div className="w-12 h-12 mr-2.5 rounded-full overflow-hidden flex-shrink-0 bg-white">
              <img src="https://i.ibb.co/kgVKVjz0/IMG-20260117-112546.jpg" alt="Shuvidha Seva Logo" className="w-full h-full object-contain" />
            </div>
          )}
          {title}
        </h1>
        {showBackButton && <div className="w-8"></div>} {/* Spacer for back button alignment */}
      </div>
      {onSearchChange && (
        <div className="mt-4 relative">
          <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-lightText"></i>
          <input
            type="text"
            className="w-full px-5 pl-11 py-3.5 border-none rounded-full text-base box-border shadow-md outline-none text-textColor"
            placeholder="What are you craving?"
            value={searchTerm}
            onChange={onSearchChange}
          />
        </div>
      )}
    </header>
  );
};

export default Header;
