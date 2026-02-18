import React, { useState, useEffect, useCallback } from 'react';
import Header from '../common/Header';
import Slider from './Slider';
import CategoryCard from './CategoryCard';
import DishCard from './DishCard';
import { FirebaseService } from '../../services/firebaseService';
import { useAuth } from '../../context/AuthContext';
import type { PageId } from '../../App';
import type { Category, Dish, Banner } from '../../types';
import { placeholderCategories, placeholderDishes, placeholderSliderImages } from '../../constants'; // Import actual constants

interface HomePageProps {
  showPage: (id: PageId, dish?: Dish) => void;
  allDishesData: Dish[];
  setAllDishesData: React.Dispatch<React.SetStateAction<Dish[]>>;
}

const HomePage: React.FC<HomePageProps> = ({ showPage, allDishesData, setAllDishesData }) => {
  const { currentUser, userData, loading: authLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [displayedDishes, setDisplayedDishes] = useState<Dish[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [dataLoading, setDataLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setDataLoading(true);
    try {
      const { categories: fetchedCategories, dishes: fetchedDishes, banners: fetchedBanners } =
        await FirebaseService.fetchData(currentUser, userData?.pincode);

      setCategories(fetchedCategories);
      setAllDishesData(fetchedDishes);
      setDisplayedDishes(fetchedDishes); // Initially display all fetched dishes
      setBanners(fetchedBanners);
    } catch (error) {
      console.error("Error fetching app data:", error);
      // Fallback to placeholders on error
      const processedPlaceholderDishes = FirebaseService.processPlaceholderDishes(placeholderDishes);
      setCategories(placeholderCategories);
      setAllDishesData(processedPlaceholderDishes);
      setDisplayedDishes(processedPlaceholderDishes);
      setBanners(placeholderSliderImages);
    } finally {
      setDataLoading(false);
    }
  }, [currentUser, userData?.pincode, setAllDishesData]);

  useEffect(() => {
    if (!authLoading) {
      fetchData();
    }
  }, [authLoading, fetchData]);

  const filterDishesByCategory = useCallback((categoryId: string) => {
    const filtered = allDishesData.filter((d) => d.categoryId === categoryId);
    setDisplayedDishes(filtered);
    setActiveCategory(categoryId);
    setSearchTerm(''); // Clear search when filtering by category
  }, [allDishesData]);

  const showAllDishes = useCallback(() => {
    setDisplayedDishes(allDishesData);
    setActiveCategory('ALL');
    setSearchTerm(''); // Clear search when showing all dishes
  }, [allDishesData]);

  const handleSearchInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    setActiveCategory(''); // Clear active category when searching
    const filteredDishes = allDishesData.filter((dish) => dish.name.toLowerCase().includes(term));
    setDisplayedDishes(filteredDishes);
  }, [allDishesData]);


  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header
        title="Shuvidha Seva"
        showLogo={true}
        onSearchChange={handleSearchInputChange}
        searchTerm={searchTerm}
      />

      <main className="flex-1 overflow-y-auto px-5 pb-24"> {/* Adjusted padding-bottom for NavBar */}
        {dataLoading ? (
          <p className="text-center text-gray-500 mt-10">Loading awesome dishes...</p>
        ) : (
          <>
            <h2 className="text-lg font-bold mt-6 mb-4 text-[#2d3436]">Promotions & Offers</h2>
            <Slider images={banners} />

            <h2 className="text-lg font-bold mt-6 mb-4 text-[#2d3436]">Browse Categories</h2>
            <div className="flex overflow-x-auto pb-5 gap-4 scroll-smooth hide-scrollbar">
              <CategoryCard
                name="All"
                id="ALL"
                iconClass="fas fa-list"
                isActive={activeCategory === 'ALL'}
                onClick={showAllDishes}
              />
              {categories.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  id={cat.id}
                  imageUrl={cat.imageUrl}
                  isActive={activeCategory === cat.id}
                  onClick={() => filterDishesByCategory(cat.id)}
                />
              ))}
            </div>

            <h2 className="text-lg font-bold mt-6 mb-4 text-[#2d3436]" id="dishesSectionTitle">
              {searchTerm
                ? `Search Results for "${searchTerm}"`
                : activeCategory && activeCategory !== 'ALL'
                  ? 'Dishes in Category'
                  : 'Recommended Dishes'}
            </h2>
            <div className="grid grid-cols-2 gap-4 pb-5">
              {displayedDishes.length > 0 ? (
                displayedDishes.map((dish) => (
                  <DishCard key={dish.key} dish={dish} onClick={() => showPage('productDetailPage', dish)} />
                ))
              ) : (
                <p className="col-span-2 text-center text-gray-500 italic py-4">No dishes found for this selection or your Pincode.</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default HomePage;
