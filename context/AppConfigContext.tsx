import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { AdminSettings } from '../types';
import { FirebaseService } from '../services/firebaseService';

interface AppConfigContextType {
  appConfig: AdminSettings;
  fetchThemeAndDeliverySettings: () => Promise<void>;
  loading: boolean;
}

const AppConfigContext = createContext<AppConfigContextType | undefined>(undefined);

interface AppConfigProviderProps {
  children: ReactNode;
}

export const AppConfigProvider: React.FC<AppConfigProviderProps> = ({ children }) => {
  const [appConfig, setAppConfig] = useState<AdminSettings>({});
  const [loading, setLoading] = useState(true);

  const fetchThemeAndDeliverySettings = useCallback(async () => {
    setLoading(true);
    try {
      const settings = await FirebaseService.fetchAdminSettings();
      setAppConfig(settings);

      // Apply theme color
      const customerThemeColor = settings.theme?.customerThemeColor;
      if (customerThemeColor && /^#[0-9A-F]{6}$/i.test(customerThemeColor)) {
        document.documentElement.style.setProperty('--primary-color', customerThemeColor);
        // Create a slightly darker version for the gradient end if needed, or use the same
        const fallbackGradientEnd = customerThemeColor;
        document.documentElement.style.setProperty('--primary-gradient', `linear-gradient(135deg, ${customerThemeColor} 0%, ${fallbackGradientEnd} 100%)`);
      }
    } catch (e) {
      console.error("Failed to fetch admin settings:", e);
      // Fallback to default if fetch fails
      setAppConfig({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchThemeAndDeliverySettings();
  }, [fetchThemeAndDeliverySettings]);

  const value = { appConfig, fetchThemeAndDeliverySettings, loading };

  return <AppConfigContext.Provider value={value}>{children}</AppConfigContext.Provider>;
};

export const useAppConfig = (): AppConfigContextType => {
  const context = useContext(AppConfigContext);
  if (context === undefined) {
    throw new Error('useAppConfig must be used within an AppConfigProvider');
  }
  return context;
};
