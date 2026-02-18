import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  User,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  get,
  set,
  onValue,
  remove,
  push,
  update,
  DatabaseReference,
  Unsubscribe,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-database.js";
import { firebaseConfig, placeholderCategories, placeholderDishes, placeholderSliderImages, simulatedDriver } from '../constants';
import type { AdminSettings, Banner, Category, Dish, DriverDetails, Order, UserAddress, UserData, WishlistItem, CustomerOrderStatus } from '../types';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

export class FirebaseService {
  /**
   * Listens for Firebase Auth state changes.
   * @param callback Function to call with the current User object or null.
   * @returns Unsubscribe function.
   */
  static onAuthStateChanged(callback: (user: User | null) => void): Unsubscribe {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Registers a new user with email and password.
   */
  static async registerUser(
    email: string,
    password: string,
    name: string,
    mobile: string,
    pincode: string,
    address: UserAddress,
  ): Promise<User> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await set(ref(db, `users/${user.uid}`), {
      mobile: mobile,
      name: name,
      email: email,
      pincode: pincode,
      address: address,
      createdAt: new Date().toISOString(),
    });
    return user;
  }

  /**
   * Signs in a user with email and password.
   */
  static async signInUser(email: string, password: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  }

  /**
   * Signs in a user with Google.
   */
  static async signInWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const userRef = ref(db, `users/${user.uid}`);
    const snapshot = await get(userRef);

    if (!snapshot.exists()) {
      // User is new, save their Google data to our DB
      await set(userRef, {
        name: user.displayName || 'Google User',
        email: user.email,
        mobile: '', // User needs to update this
        pincode: '', // User needs to update this
        address: {
          state: '',
          district: '',
          line: ''
        },
        createdAt: new Date().toISOString()
      });
    }
    return user;
  }

  /**
   * Signs out the current user.
   */
  static async signOutUser(): Promise<void> {
    await signOut(auth);
  }

  /**
   * Fetches user data from the database.
   * Checks if the user is a customer or a delivery partner.
   */
  static async fetchUserData(uid: string): Promise<UserData | null> {
    const userRef = ref(db, `users/${uid}`);
    const snapshot = await get(userRef);

    if (snapshot.exists()) {
      return { uid, ...snapshot.val() };
    } else {
      // Check if user exists as a delivery partner
      const dpCheck = await get(ref(db, `delivery_partners/${uid}`));
      if (dpCheck.exists()) {
        throw new Error("You are logged in as a Delivery Partner. Please use the Partner App.");
      }
      return null;
    }
  }

  /**
   * Fetches app-wide data (categories, dishes, banners).
   * Applies pincode filtering for dishes.
   */
  static async fetchData(
    currentUser: User | null,
    userPincode: string | null = null,
  ): Promise<{ categories: Category[]; dishes: Dish[]; banners: Banner[] }> {
    try {
      // 1. Fetch Categories
      const categoriesSnapshot = await get(ref(db, 'categories'));
      const categoriesData: Category[] = [];
      categoriesSnapshot.forEach((c) => {
        categoriesData.push({ id: c.key || '', ...c.val() });
      });

      // 2. Fetch Dishes
      const dishesSnapshot = await get(ref(db, 'dishes'));
      const allDishesData: Dish[] = [];
      dishesSnapshot.forEach((d) => {
        const dish = { key: d.key || '', ...d.val() };
        dish.categoryId = dish.categoryId || 'uncategorized';
        dish.pincode = dish.pincode || 'ALL';
        dish.discount = dish.discount || 0;
        dish.unit = dish.unit || 'Unit N/A';
        dish.description = dish.description || 'No description available.';
        dish.isInStock = dish.isInStock === undefined ? true : dish.isInStock;

        // Fix: Ensure dish.price is handled correctly whether it's an object or a legacy primitive
        if (dish.price && typeof dish.price === 'object' && 'final' in dish.price) {
          // Already in the correct object format, no change needed for price structure
        } else {
          // Legacy format where dish.price might be a number or string directly
          const priceValue = typeof dish.price === 'number'
                             ? dish.price
                             : (typeof dish.price === 'string' ? parseFloat(dish.price) : 0);
          dish.price = { final: priceValue, restaurantPrice: priceValue, adminFee: 0 };
        }

        const finalPriceBeforeDiscount = parseFloat(dish.price.final || 0);
        dish.customerPrice = finalPriceBeforeDiscount * (1 - (dish.discount || 0) / 100);

        dish.images = Array.isArray(dish.images) && dish.images.length > 0
          ? dish.images
          : [dish.imageUrl || 'https://picsum.photos/150/110'];

        if (userPincode && dish.pincode !== 'ALL' && dish.pincode !== userPincode) {
          return;
        }
        allDishesData.push(dish);
      });

      // 3. Fetch Banners
      const bannersSnapshot = await get(ref(db, 'banners'));
      const bannerImages: Banner[] = [];
      bannersSnapshot.forEach((s) => {
        const banner = s.val();
        if (banner.imageUrl) {
          bannerImages.push({ downloadURL: banner.imageUrl, title: banner.title });
        }
      });

      return {
        categories: categoriesData.length > 0 ? categoriesData : placeholderCategories,
        dishes: allDishesData.length > 0 ? allDishesData : FirebaseService.processPlaceholderDishes(placeholderDishes),
        banners: bannerImages.length > 0 ? bannerImages : placeholderSliderImages,
      };
    } catch (error) {
      console.error("Error fetching app data from Firebase:", error);
      // Fallback to placeholder data on error
      return {
        categories: placeholderCategories,
        dishes: FirebaseService.processPlaceholderDishes(placeholderDishes),
        banners: placeholderSliderImages,
      };
    }
  }

  /**
   * Helper to process placeholder dishes to ensure customerPrice is set.
   */
  static processPlaceholderDishes(dishes: Dish[]): Dish[] {
    return dishes.map(d => {
      if (!d.customerPrice) {
        // Ensure price is in DishPrice object format before accessing .final
        const priceObj = d.price && typeof d.price === 'object' && 'final' in d.price
          ? d.price
          : { final: (typeof d.price === 'number' ? d.price : (typeof d.price === 'string' ? parseFloat(d.price) : 0)), restaurantPrice: (typeof d.price === 'number' ? d.price : (typeof d.price === 'string' ? parseFloat(d.price) : 0)), adminFee: 0 };
        const finalPriceBeforeDiscount = parseFloat(priceObj.final.toString() || '0'); // Convert number to string for parseFloat if necessary
        return {
          ...d,
          price: priceObj,
          customerPrice: finalPriceBeforeDiscount * (1 - (d.discount || 0) / 100),
        };
      }
      return d;
    });
  }


  /**
   * Fetches admin settings for theme and delivery.
   */
  static async fetchAdminSettings(): Promise<AdminSettings> {
    try {
      const settingsRef = ref(db, 'settings');
      const snapshot = await get(settingsRef);
      const settings = snapshot.val() || {};
      return settings;
    } catch (e) {
      console.error("Failed to fetch settings:", e);
      return {}; // Return empty object on error
    }
  }

  /**
   * Toggles a dish in the user's wishlist.
   */
  static async toggleWishlist(userId: string, dish: Dish, isWished: boolean): Promise<void> {
    const wishlistProductRef = ref(db, `users/${userId}/wishlist/${dish.key}`);
    if (isWished) {
      await remove(wishlistProductRef);
    } else {
      await set(wishlistProductRef, {
        key: dish.key,
        name: dish.name,
        price: parseFloat(dish.customerPrice.toFixed(2)),
        imageUrl: dish.images?.[0] || dish.imageUrl,
        discount: dish.discount || 0,
        unit: dish.unit || 'Unit N/A',
      } as WishlistItem);
    }
  }

  /**
   * Listens for real-time updates to the user's wishlist.
   */
  static listenForWishlistUpdates(userId: string, callback: (wishlistKeys: string[]) => void): Unsubscribe | undefined {
    if (!userId) {
      callback([]); // Clear wishlist if no user
      return undefined;
    }
    const wishlistRef = ref(db, `users/${userId}/wishlist`);
    return onValue(wishlistRef, (snapshot) => {
      const wishlistKeys: string[] = [];
      if (snapshot.exists()) {
        snapshot.forEach(childSnap => {
          wishlistKeys.push(childSnap.key || '');
        });
      }
      callback(wishlistKeys);
    });
  }

  /**
   * Fetches all items in the user's wishlist.
   */
  static async fetchWishlistItems(userId: string): Promise<WishlistItem[]> {
    const snapshot = await get(ref(db, `users/${userId}/wishlist`));
    const items: WishlistItem[] = [];
    if (snapshot.exists()) {
      snapshot.forEach(childSnap => {
        items.push(childSnap.val() as WishlistItem);
      });
    }
    return items;
  }

  /**
   * Places a new order.
   */
  static async placeOrder(order: Omit<Order, 'k' | 'customerStatus'>): Promise<void> {
    const newOrderRef = push(ref(db, 'orders'));
    await set(newOrderRef, order);
  }

  /**
   * Listens for real-time updates to the user's orders.
   */
  static listenForOrders(userId: string, callback: (orders: Order[]) => void): Unsubscribe | undefined {
    if (!userId) {
      callback([]);
      return undefined;
    }
    const ordersRef = ref(db, 'orders');
    return onValue(ordersRef, async (snapshot) => {
      const orders: Order[] = [];
      const dpPromises: Promise<void>[] = [];
      const dpCache: { [key: string]: DriverDetails } = {};

      snapshot.forEach((childSnap) => {
        const val = childSnap.val();
        if (val.userId === userId) {
          const customerStatusMap: { [key: string]: CustomerOrderStatus } = {
            'PLACED': 'Placed',
            'ACCEPTED': 'Preparing',
            'PREPARING': 'Preparing',
            'READY_FOR_PICKUP': 'Preparing',
            'PICKED_UP': 'On Way',
            'OUT_FOR_DELIVERY': 'On Way',
            'DELIVERED': 'Done',
            'CANCELLED': 'Cancelled',
            'CANCELLED_BY_DP': 'Cancelled (DP)',
            'CANCELLED_NO_ITEMS': 'Cancelled (No Items)',
            'CANCELLED_BY_ADMIN': 'Cancelled (Admin)',
          };

          val.customerStatus = customerStatusMap[val.status] || 'Processing';
          val.k = childSnap.key || '';

          if (val.customerStatus === 'On Way' && val.dboyId) {
            if (!dpCache[val.dboyId]) {
              dpPromises.push(
                get(ref(db, `delivery_partners/${val.dboyId}`))
                  .then(dpSnap => {
                    const dpData = dpSnap.val();
                    dpCache[val.dboyId] = dpData ? {
                      name: dpData.name,
                      mobile: dpData.mobile,
                      imageUrl: dpData.profileImageUrl || 'https://cdn-icons-png.flaticon.com/512/4140/4140037.png'
                    } : simulatedDriver;
                  })
                  .catch(e => {
                    console.error("Error fetching DP data:", e);
                    dpCache[val.dboyId] = simulatedDriver;
                  })
              );
            }
          }
          orders.push(val);
        }
      });

      if (dpPromises.length > 0) {
        await Promise.all(dpPromises);
      }

      orders.forEach(order => {
        if (order.customerStatus === 'On Way' && order.dboyId) {
          order.driverDetails = dpCache[order.dboyId];
        } else {
          order.driverDetails = null;
        }
      });

      orders.sort((a, b) => b.timestamp - a.timestamp); // Sort by newest first
      callback(orders);
    });
  }

  /**
   * Cancels an order.
   */
  static async cancelOrder(orderKey: string): Promise<void> {
    await update(ref(db, `orders/${orderKey}`), { status: 'CANCELLED', cancellationReason: 'Cancelled by customer via app.' });
  }

  /**
   * Deletes an order from history.
   */
  static async deleteOrder(orderKey: string): Promise<void> {
    await remove(ref(db, `orders/${orderKey}`));
  }

  /**
   * Updates user profile data.
   */
  static async updateProfile(userId: string, data: Partial<UserData>): Promise<void> {
    await update(ref(db, `users/${userId}`), data);
  }
}