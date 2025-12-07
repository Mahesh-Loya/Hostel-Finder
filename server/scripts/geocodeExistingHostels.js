import dotenv from 'dotenv';
import connectDatabase from '../config/database.js';
import Hostel from '../models/Hostel.js';
import { geocodeAddress } from '../utils/geocoding.js';

dotenv.config();

const geocodeExistingHostels = async () => {
  try {
    console.log('🔄 Starting geocoding of existing hostels...\n');
    
    await connectDatabase();
    
    // Find all hostels without coordinates or with default coordinates
    const hostels = await Hostel.find({
      $or: [
        { 'location.coordinates': { $exists: false } },
        { 'location.coordinates.0': 0 },
        { 'location.coordinates.0': 78.9629 } // Default India center
      ]
    });
    
    console.log(`📍 Found ${hostels.length} hostels to geocode\n`);
    
    for (const hostel of hostels) {
      try {
        console.log(`Processing: ${hostel.name}`);
        console.log(`Address: ${hostel.address.street}, ${hostel.address.city}, ${hostel.address.state}`);
        
        // Get coordinates
        const location = await geocodeAddress(hostel.address);
        
        // Update hostel
        hostel.location = location;
        await hostel.save();
        
        console.log(`✅ Updated with coordinates: [${location.coordinates[0]}, ${location.coordinates[1]}]\n`);
        
        // Wait 1 second between requests to respect API rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`❌ Failed to geocode ${hostel.name}:`, error.message);
      }
    }
    
    console.log('\n✅ Geocoding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

geocodeExistingHostels();
