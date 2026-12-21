import { useState, useEffect } from 'react';

/**
 * Hook to detect user's country based on IP geolocation
 * Returns country code and loading state
 * 
 * NOTE: Australia-only IP filtering is toggled by VITE_RESTRICT_TO_AUSTRALIA.
 * Set it to "false" to disable the lookup and the restriction.
 */
export function useGeolocation(enabled = true) {
  const [country, setCountry] = useState(null);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) return;

    const detectCountry = async () => {
      try {
        setIsLoading(true);
        
        // Try ipapi.co first (free, no API key required)
        const response = await fetch('https://ipapi.co/json/', {
          method: 'GET',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch location');
        }

        const data = await response.json();
        
        // ipapi.co returns country_code (e.g., "AU" for Australia)
        setCountry(data.country_code || null);
        setError(null);
      } catch (err) {
        console.error('Geolocation detection error:', err);
        setError(err.message);
        // Default to null if detection fails (you can change this behavior)
        setCountry(null);
      } finally {
        setIsLoading(false);
      }
    };

    detectCountry();
  }, [enabled]);

  return { country, isLoading, error };
}

