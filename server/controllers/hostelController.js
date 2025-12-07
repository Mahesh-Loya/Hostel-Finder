import Hostel from '../models/Hostel.js';
import ContactReveal from '../models/ContactReveal.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinary.js';
import { geocodeAddress } from '../utils/geocoding.js';

// Create hostel listing
export const createHostel = async (req, res) => {
  try {
    const hostelData = JSON.parse(req.body.data);
    
    // Upload photos
    const photos = [];
    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        const result = await uploadToCloudinary(req.files[i].buffer, 'hostels');
        photos.push({
          url: result.url,
          publicId: result.publicId,
          isPrimary: i === 0
        });
      }
    }
    
    // Get coordinates from address
    const location = await geocodeAddress(hostelData.address);
    
    // Create hostel
    const hostel = new Hostel({
      ...hostelData,
      owner: req.userId,
      photos,
      location,
      status: 'pending'
    });
    
    await hostel.save();
    
    res.status(201).json({
      message: 'Hostel listing created successfully. Pending admin approval.',
      hostel
    });
  } catch (error) {
    console.error('Create hostel error:', error);
    res.status(500).json({ message: 'Failed to create hostel', error: error.message });
  }
};

// Get all hostels (with filters)
export const getHostels = async (req, res) => {
  try {
    const {
      university,
      search,
      minPrice,
      maxPrice,
      maxDistance,
      gender,
      includeCoed,
      roomType,
      amenities,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;
    
    // Build query
    const query = { status: 'approved', isActive: true };
    
    if (university) {
      query.university = { $regex: university, $options: 'i' };
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'address.city': { $regex: search, $options: 'i' } }
      ];
    }
    
    if (gender) {
      // Strict gender filter with optional co-ed inclusion
      if (includeCoed === 'true' && gender !== 'coed') {
        query.genderAccommodation = { $in: [gender, 'coed'] };
      } else {
        query.genderAccommodation = gender;
      }
    }
    
    if (maxDistance) {
      query['distanceFromUniversity.value'] = { $lte: parseFloat(maxDistance) };
    }
    
    if (amenities) {
      const amenitiesArray = Array.isArray(amenities) ? amenities : [amenities];
      query.amenities = { $all: amenitiesArray };
    }
    
    // Price filter (check all room types)
    if (minPrice || maxPrice) {
      const priceConditions = [];
      
      if (minPrice && maxPrice) {
        priceConditions.push(
          { 'pricing.single.rent': { $gte: parseFloat(minPrice), $lte: parseFloat(maxPrice) } },
          { 'pricing.double.rent': { $gte: parseFloat(minPrice), $lte: parseFloat(maxPrice) } },
          { 'pricing.shared.rent': { $gte: parseFloat(minPrice), $lte: parseFloat(maxPrice) } }
        );
      } else if (minPrice) {
        priceConditions.push(
          { 'pricing.single.rent': { $gte: parseFloat(minPrice) } },
          { 'pricing.double.rent': { $gte: parseFloat(minPrice) } },
          { 'pricing.shared.rent': { $gte: parseFloat(minPrice) } }
        );
      } else if (maxPrice) {
        priceConditions.push(
          { 'pricing.single.rent': { $lte: parseFloat(maxPrice) } },
          { 'pricing.double.rent': { $lte: parseFloat(maxPrice) } },
          { 'pricing.shared.rent': { $lte: parseFloat(maxPrice) } }
        );
      }
      
      if (priceConditions.length > 0) {
        query.$or = query.$or ? [...query.$or, ...priceConditions] : priceConditions;
      }
    }
    
    // Room type filter (support multiple types)
    if (roomType) {
      const roomTypes = Array.isArray(roomType) ? roomType : [roomType];
      if (roomTypes.length > 0) {
        const roomTypeConditions = roomTypes.map(type => ({
          [`pricing.${type}.available`]: true
        }));
        query.$or = query.$or ? [...query.$or, ...roomTypeConditions] : roomTypeConditions;
      }
    }
    
    // Sorting
    const sortOptions = {};
    if (sortBy === 'price') {
      sortOptions['pricing.single.rent'] = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'distance') {
      sortOptions['distanceFromUniversity.value'] = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'rating') {
      sortOptions.averageRating = order === 'asc' ? 1 : -1;
    } else {
      sortOptions[sortBy] = order === 'asc' ? 1 : -1;
    }
    
    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query
    const hostels = await Hostel.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('owner', 'name businessName phone email');
    
    const total = await Hostel.countDocuments(query);
    
    res.json({
      hostels,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get hostels error:', error);
    res.status(500).json({ message: 'Failed to fetch hostels', error: error.message });
  }
};

// Get single hostel
export const getHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id)
      .populate('owner', 'name businessName phone email');
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    // Increment view count without triggering validation
    await Hostel.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { runValidators: false }
    );
    
    res.json({ hostel });
  } catch (error) {
    console.error('Get hostel error:', error);
    res.status(500).json({ message: 'Failed to fetch hostel', error: error.message });
  }
};

// Update hostel
export const updateHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id);
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    // Check ownership
    if (hostel.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this hostel' });
    }
    
    const updateData = JSON.parse(req.body.data);
    
    // Handle photo updates
    if (req.files && req.files.length > 0) {
      const newPhotos = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'hostels');
        newPhotos.push({
          url: result.url,
          publicId: result.publicId,
          isPrimary: false
        });
      }
      updateData.photos = [...hostel.photos, ...newPhotos];
    }
    
    // Update location if address changed
    if (updateData.address) {
      updateData.location = await geocodeAddress(updateData.address);
    }
    
    // Update hostel
    Object.assign(hostel, updateData);
    hostel.status = 'pending'; // Re-submit for approval after edit
    await hostel.save();
    
    res.json({
      message: 'Hostel updated successfully. Pending admin approval.',
      hostel
    });
  } catch (error) {
    console.error('Update hostel error:', error);
    res.status(500).json({ message: 'Failed to update hostel', error: error.message });
  }
};

// Delete hostel
export const deleteHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id);
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    // Check ownership or admin
    if (hostel.owner.toString() !== req.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this hostel' });
    }
    
    // Delete photos from Cloudinary
    for (const photo of hostel.photos) {
      if (photo.publicId) {
        await deleteFromCloudinary(photo.publicId);
      }
    }
    
    await Hostel.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Hostel deleted successfully' });
  } catch (error) {
    console.error('Delete hostel error:', error);
    res.status(500).json({ message: 'Failed to delete hostel', error: error.message });
  }
};

// Get owner's hostels
export const getOwnerHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find({ owner: req.userId })
      .sort({ createdAt: -1 });
    
    res.json({ hostels });
  } catch (error) {
    console.error('Get owner hostels error:', error);
    res.status(500).json({ message: 'Failed to fetch hostels', error: error.message });
  }
};

// Get contacted hostels for student
export const getContactedHostels = async (req, res) => {
  try {
    const contactReveals = await ContactReveal.find({ student: req.userId })
      .populate({
        path: 'hostel',
        populate: {
          path: 'owner',
          select: 'name businessName'
        }
      })
      .sort({ createdAt: -1 });
    
    const hostels = contactReveals
      .filter(reveal => reveal.hostel !== null)
      .map(reveal => reveal.hostel);
    
    res.json({ hostels });
  } catch (error) {
    console.error('Get contacted hostels error:', error);
    res.status(500).json({ message: 'Failed to fetch contacted hostels', error: error.message });
  }
};

// Reveal contact information
export const revealContact = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id)
      .populate('owner', 'name businessName phone email');
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    // Check if already revealed
    let contactReveal = await ContactReveal.findOne({
      hostel: hostel._id,
      student: req.userId
    });
    
    if (!contactReveal) {
      // Create new contact reveal record
      contactReveal = new ContactReveal({
        hostel: hostel._id,
        student: req.userId
      });
      await contactReveal.save();
      
      // Increment contact reveals count
      hostel.contactReveals += 1;
      await hostel.save();
    }
    
    res.json({
      contact: hostel.contact,
      owner: {
        name: hostel.owner.name,
        businessName: hostel.owner.businessName
      }
    });
  } catch (error) {
    console.error('Reveal contact error:', error);
    res.status(500).json({ message: 'Failed to reveal contact', error: error.message });
  }
};

// Delete photo
export const deletePhoto = async (req, res) => {
  try {
    const { hostelId, photoId } = req.params;
    
    const hostel = await Hostel.findById(hostelId);
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    // Check ownership
    if (hostel.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    // Find and delete photo
    const photo = hostel.photos.id(photoId);
    if (photo && photo.publicId) {
      await deleteFromCloudinary(photo.publicId);
    }
    
    hostel.photos.pull(photoId);
    await hostel.save();
    
    res.json({ message: 'Photo deleted successfully' });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({ message: 'Failed to delete photo', error: error.message });
  }
};
