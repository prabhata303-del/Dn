import React, { ReactNode } from 'react';
import type { PageId } from '../../App';

interface PageContainerProps {
  id: PageId;
  isActive: boolean;
  children: ReactNode;
}

const PageContainer: React.FC<PageContainerProps> = ({ id, isActive, children }) => {
  return (
    <div
      id={id}
      className={`absolute top-0 left-0 right-0 bottom-0 flex flex-col bg-secondary z-10 
                  transition-opacity duration-300 ease-in-out ${isActive ? 'opacity-100 visible z-50' : 'opacity-0 invisible z-10'}`}
      style={{
        // Additional styling to ensure full coverage and correct rendering within mobile-container
        height: '100%',
        width: '100%',
      }}
    >
      {children}
    </div>
  );
};

export default PageContainer;
