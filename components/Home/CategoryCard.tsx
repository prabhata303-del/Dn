import React from 'react';

interface CategoryCardProps {
  id: string;
  name: string;
  imageUrl?: string;
  iconClass?: string; // For categories with icons instead of images
  isActive: boolean;
  onClick: (id: string) => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ id, name, imageUrl, iconClass, isActive, onClick }) => {
  return (
    <div
      className={`flex-shrink-0 w-24 h-24 bg-white rounded-xl shadow-sm cursor-pointer flex flex-col justify-center items-center p-1 text-center border-2 transition-all duration-200
        ${isActive ? 'border-primary shadow-lg bg-purple-50' : 'border-transparent'}`}
      onClick={() => onClick(id)}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={name} className="w-16 h-16 object-contain mb-0.5" />
      ) : (
        <i className={`${iconClass || 'fas fa-utensils'} text-primary text-3xl mb-0.5`}></i>
      )}
      <h4 className="text-xs font-semibold text-textColor m-0 w-full whitespace-nowrap overflow-hidden text-ellipsis">
        {name}
      </h4>
    </div>
  );
};

export default CategoryCard;
