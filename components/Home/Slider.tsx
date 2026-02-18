import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Banner } from '../../types';
import { placeholderSliderImages } from '../../constants';

interface SliderProps {
  images: Banner[];
}

const Slider: React.FC<SliderProps> = ({ images }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slideIntervalRef = useRef<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const slidesToDisplay = images.length > 0 ? images : placeholderSliderImages;

  const goToSlide = useCallback((index: number) => {
    if (sliderRef.current) {
      sliderRef.current.style.transform = `translateX(-${index * 100}%)`;
    }
    setCurrentSlide(index);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prevSlide) => {
      const nextIndex = prevSlide + 1;
      return nextIndex >= slidesToDisplay.length ? 0 : nextIndex;
    });
  }, [slidesToDisplay.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prevSlide) => {
      const prevIndex = prevSlide - 1;
      return prevIndex < 0 ? slidesToDisplay.length - 1 : prevIndex;
    });
  }, [slidesToDisplay.length]);

  const resetInterval = useCallback(() => {
    if (slideIntervalRef.current) {
      clearInterval(slideIntervalRef.current);
    }
    if (slidesToDisplay.length > 1) {
      slideIntervalRef.current = window.setInterval(nextSlide, 5000);
    }
  }, [nextSlide, slidesToDisplay.length]);

  useEffect(() => {
    goToSlide(currentSlide);
    resetInterval();
    return () => {
      if (slideIntervalRef.current) {
        clearInterval(slideIntervalRef.current);
      }
    };
  }, [currentSlide, goToSlide, resetInterval]);

  if (slidesToDisplay.length === 0) {
    return (
      <div className="w-full h-52 relative overflow-hidden bg-primary-gradient mb-5 rounded-md flex justify-center items-center text-white text-2xl font-semibold">
        Welcome to Shuvidha Seva
      </div>
    );
  }

  return (
    <div className="w-full h-52 relative overflow-hidden bg-primary-gradient mb-5 rounded-md">
      <div className="flex transition-transform duration-500 ease-in-out" ref={sliderRef}>
        {slidesToDisplay.map((img, index) => (
          <div key={index} className="min-w-full h-52">
            <img src={img.downloadURL} alt={img.title} className="w-full h-full object-contain" />
          </div>
        ))}
      </div>
      {slidesToDisplay.length > 1 && (
        <>
          <button
            className="absolute top-1/2 -translate-y-1/2 left-2.5 bg-black/50 text-white border-none p-2.5 cursor-pointer z-10 rounded-full"
            onClick={prevSlide}
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <button
            className="absolute top-1/2 -translate-y-1/2 right-2.5 bg-black/50 text-white border-none p-2.5 cursor-pointer z-10 rounded-full"
            onClick={nextSlide}
          >
            <i className="fas fa-chevron-right"></i>
          </button>
        </>
      )}
    </div>
  );
};

export default Slider;
