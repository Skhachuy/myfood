import { useState, useEffect } from 'react';
import { Location } from '@/types';
import { getLocation } from 'zmp-sdk/apis';

export const useLocation = () => {
  const [location, setLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getLocation({});
      
      if (result.latitude && result.longitude) {
        const userLocation: Location = {
          lat: result.latitude,
          lng: result.longitude,
        };
        setLocation(userLocation);
      } else {
        setError('Không thể lấy vị trí');
      }
    } catch (err) {
      console.error('Location error:', err);
      setError('Vui lòng cấp quyền truy cập vị trí');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    requestLocation();
  }, []);

  return {
    location,
    loading,
    error,
    refetch: requestLocation,
  };
};