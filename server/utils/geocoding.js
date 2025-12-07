import axios from 'axios';

/**
 * Get coordinates from address using Nominatim (OpenStreetMap) API
 * Free, no API key required
 */
export const geocodeAddress = async (address) => {
  try {
    const query = `${address.street}, ${address.city}, ${address.state}, ${address.pincode}, India`;
    
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: query,
        format: 'json',
        limit: 1
      },
      headers: {
        'User-Agent': 'HostelFinderApp/1.0'
      }
    });

    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      return {
        coordinates: [parseFloat(result.lon), parseFloat(result.lat)], // [longitude, latitude]
        type: 'Point'
      };
    }

    // Fallback to city-level coordinates if exact address not found
    const cityQuery = `${address.city}, ${address.state}, India`;
    const cityResponse = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: cityQuery,
        format: 'json',
        limit: 1
      },
      headers: {
        'User-Agent': 'HostelFinderApp/1.0'
      }
    });

    if (cityResponse.data && cityResponse.data.length > 0) {
      const result = cityResponse.data[0];
      return {
        coordinates: [parseFloat(result.lon), parseFloat(result.lat)],
        type: 'Point'
      };
    }

    // Default coordinates (center of India) if geocoding fails
    return {
      coordinates: [78.9629, 20.5937],
      type: 'Point'
    };
  } catch (error) {
    console.error('Geocoding error:', error.message);
    // Return default coordinates on error
    return {
      coordinates: [78.9629, 20.5937],
      type: 'Point'
    };
  }
};
