import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { hostelAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import toast from 'react-hot-toast';

const amenitiesList = [
  { value: 'wifi', label: 'WiFi' },
  { value: 'food', label: 'Food Available' },
  { value: 'laundry', label: 'Laundry' },
  { value: 'ac', label: 'Air Conditioning' },
  { value: 'attached_bathroom', label: 'Attached Bathroom' },
  { value: 'study_room', label: 'Study Room' },
  { value: 'recreation', label: 'Recreation Area' },
  { value: 'parking', label: 'Parking' },
  { value: 'security', label: 'Security/CCTV' },
  { value: 'gym', label: 'Gym' },
  { value: 'power_backup', label: 'Power Backup' },
  { value: 'water_24x7', label: '24x7 Water' },
  { value: 'cleaning_service', label: 'Cleaning Service' },
];

export function CreateHostel() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [photos, setPhotos] = useState([]);
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [photosToDelete, setPhotosToDelete] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    university: '',
    distanceFromUniversity: '',
    totalRooms: '',
    availableRooms: '',
    genderAccommodation: '',
    amenities: [],
    singleRent: '',
    singleAvailable: false,
    doubleRent: '',
    doubleAvailable: false,
    sharedRent: '',
    sharedAvailable: false,
    securityDeposit: '',
    additionalCharges: '',
    curfewTime: '',
    guestPolicy: '',
    otherRules: '',
    primaryContact: '',
    alternativeContact: '',
    email: '',
    whatsapp: '',
  });

  useEffect(() => {
    if (isEditMode) {
      fetchHostelData();
    }
  }, [id]);

  const fetchHostelData = async () => {
    try {
      const response = await hostelAPI.getById(id);
      const hostel = response.data.hostel;
      
      setFormData({
        name: hostel.name,
        description: hostel.description,
        street: hostel.address.street,
        city: hostel.address.city,
        state: hostel.address.state,
        pincode: hostel.address.pincode,
        university: hostel.university,
        distanceFromUniversity: hostel.distanceFromUniversity.value,
        totalRooms: hostel.totalRooms,
        availableRooms: hostel.availableRooms,
        genderAccommodation: hostel.genderAccommodation,
        amenities: hostel.amenities,
        singleRent: hostel.pricing.single?.rent || '',
        singleAvailable: hostel.pricing.single?.available || false,
        doubleRent: hostel.pricing.double?.rent || '',
        doubleAvailable: hostel.pricing.double?.available || false,
        sharedRent: hostel.pricing.shared?.rent || '',
        sharedAvailable: hostel.pricing.shared?.available || false,
        securityDeposit: hostel.pricing.securityDeposit,
        additionalCharges: hostel.pricing.additionalCharges || '',
        curfewTime: hostel.houseRules?.curfewTime || '',
        guestPolicy: hostel.houseRules?.guestPolicy || '',
        otherRules: hostel.houseRules?.otherRules || '',
        primaryContact: hostel.contact.primary,
        alternativeContact: hostel.contact.alternative || '',
        email: hostel.contact.email,
        whatsapp: hostel.contact.whatsapp || '',
      });
      
      setExistingPhotos(hostel.photos);
    } catch (error) {
      toast.error('Failed to fetch hostel data');
      navigate('/owner/dashboard');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAmenityToggle = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + photos.length > 15) {
      toast.error('Maximum 15 photos allowed');
      return;
    }
    setPhotos(prev => [...prev, ...files]);
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingPhoto = (photoId) => {
    // Mark photo for deletion instead of deleting immediately
    setPhotosToDelete(prev => [...prev, photoId]);
    toast.success('Photo marked for deletion. Will be removed when you save.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // For edit mode, photos are optional if existing photos exist
    const remainingExistingPhotos = existingPhotos.length - photosToDelete.length;
    const totalPhotos = remainingExistingPhotos + photos.length;
    if (totalPhotos < 3) {
      toast.error('Please have at least 3 photos total');
      return;
    }

    if (!formData.singleAvailable && !formData.doubleAvailable && !formData.sharedAvailable) {
      toast.error('Please select at least one room type');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      
      // Prepare hostel data
      const hostelData = {
        name: formData.name,
        description: formData.description,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        university: formData.university,
        distanceFromUniversity: {
          value: parseFloat(formData.distanceFromUniversity),
          unit: 'km'
        },
        totalRooms: parseInt(formData.totalRooms),
        availableRooms: parseInt(formData.availableRooms),
        genderAccommodation: formData.genderAccommodation,
        amenities: formData.amenities,
        pricing: {
          single: {
            rent: formData.singleAvailable ? parseFloat(formData.singleRent) : undefined,
            available: formData.singleAvailable
          },
          double: {
            rent: formData.doubleAvailable ? parseFloat(formData.doubleRent) : undefined,
            available: formData.doubleAvailable
          },
          shared: {
            rent: formData.sharedAvailable ? parseFloat(formData.sharedRent) : undefined,
            available: formData.sharedAvailable
          },
          securityDeposit: parseFloat(formData.securityDeposit),
          additionalCharges: formData.additionalCharges
        },
        houseRules: {
          curfewTime: formData.curfewTime,
          guestPolicy: formData.guestPolicy,
          otherRules: formData.otherRules
        },
        contact: {
          primary: formData.primaryContact,
          alternative: formData.alternativeContact,
          email: formData.email,
          whatsapp: formData.whatsapp
        }
      };

      formDataToSend.append('data', JSON.stringify(hostelData));
      
      // Append new photos
      photos.forEach(photo => {
        formDataToSend.append('photos', photo);
      });

      if (isEditMode) {
        // Delete marked photos first
        for (const photoId of photosToDelete) {
          try {
            await hostelAPI.deletePhoto(id, photoId);
          } catch (error) {
            console.error('Failed to delete photo:', photoId);
          }
        }
        
        // Then update the hostel
        await hostelAPI.update(id, formDataToSend);
        toast.success('Hostel updated successfully! Pending admin re-approval.');
      } else {
        await hostelAPI.create(formDataToSend);
        toast.success('Hostel created successfully! Pending admin approval.');
      }
      navigate('/owner/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create hostel');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="container py-8 max-w-4xl">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading hostel data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          {isEditMode ? 'Edit Hostel Listing' : 'Create New Hostel Listing'}
        </h1>
        <p className="text-muted-foreground">
          {isEditMode ? 'Update your hostel details' : 'Fill in the details to list your hostel'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Hostel Name *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="university">University *</Label>
                <Input
                  id="university"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="distanceFromUniversity">Distance from University (km) *</Label>
                <Input
                  id="distanceFromUniversity"
                  name="distanceFromUniversity"
                  type="number"
                  step="0.1"
                  value={formData.distanceFromUniversity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card>
          <CardHeader>
            <CardTitle>Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="street">Street Address *</Label>
              <Input
                id="street"
                name="street"
                value={formData.street}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="state">State *</Label>
                <Input
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="pincode">Pincode *</Label>
                <Input
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Photos */}
        <Card>
          <CardHeader>
            <CardTitle>Photos (Min 3, Max 15) *</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing Photos (Edit Mode) */}
            {isEditMode && existingPhotos.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Current Photos ({existingPhotos.length - photosToDelete.length}/{existingPhotos.length})</p>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  {existingPhotos.map((photo) => {
                    const isMarkedForDeletion = photosToDelete.includes(photo._id);
                    return (
                      <div key={photo._id} className="relative">
                        <img
                          src={photo.url}
                          alt="Existing"
                          className={`w-full h-24 object-cover rounded ${
                            isMarkedForDeletion ? 'opacity-50 grayscale' : ''
                          }`}
                        />
                        {isMarkedForDeletion ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded">
                            <span className="text-white text-xs font-medium">Will be deleted</span>
                          </div>
                        ) : null}
                        <Button
                          type="button"
                          variant={isMarkedForDeletion ? "secondary" : "destructive"}
                          size="sm"
                          className="absolute top-1 right-1"
                          onClick={() => {
                            if (isMarkedForDeletion) {
                              // Undo deletion
                              setPhotosToDelete(prev => prev.filter(id => id !== photo._id));
                              toast.success('Photo restored');
                            } else {
                              removeExistingPhoto(photo._id);
                            }
                          }}
                        >
                          {isMarkedForDeletion ? '↺' : '×'}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* New Photos Upload */}
            <div>
              <p className="text-sm font-medium mb-2">
                {isEditMode ? 'Add More Photos' : 'Upload Photos'}
              </p>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Total photos: {existingPhotos.length - photosToDelete.length + photos.length} (Min: 3, Max: 15)
              </p>
            </div>

            {photos.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">New Photos ({photos.length})</p>
                <div className="grid grid-cols-4 gap-4">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1"
                        onClick={() => removePhoto(index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Room Details */}
        <Card>
          <CardHeader>
            <CardTitle>Room Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="totalRooms">Total Rooms *</Label>
                <Input
                  id="totalRooms"
                  name="totalRooms"
                  type="number"
                  value={formData.totalRooms}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="availableRooms">Available Rooms *</Label>
                <Input
                  id="availableRooms"
                  name="availableRooms"
                  type="number"
                  min="0"
                  max={formData.totalRooms || undefined}
                  value={formData.availableRooms}
                  onChange={handleChange}
                  required
                />
                {formData.totalRooms && parseInt(formData.availableRooms) > parseInt(formData.totalRooms) && (
                  <p className="text-xs text-destructive mt-1">
                    Available rooms cannot exceed total rooms ({formData.totalRooms})
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="genderAccommodation">Gender Accommodation *</Label>
              <Select
                id="genderAccommodation"
                name="genderAccommodation"
                value={formData.genderAccommodation}
                onChange={handleChange}
                required
              >
                <option value="">Select</option>
                <option value="boys">Boys Only</option>
                <option value="girls">Girls Only</option>
                <option value="coed">Co-ed</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Pricing */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  id="singleAvailable"
                  name="singleAvailable"
                  checked={formData.singleAvailable}
                  onChange={handleChange}
                  className="h-4 w-4"
                />
                <Label htmlFor="singleAvailable">Single Occupancy</Label>
                {formData.singleAvailable && (
                  <Input
                    name="singleRent"
                    type="number"
                    placeholder="Monthly rent"
                    value={formData.singleRent}
                    onChange={handleChange}
                    className="w-40"
                    required={formData.singleAvailable}
                  />
                )}
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  id="doubleAvailable"
                  name="doubleAvailable"
                  checked={formData.doubleAvailable}
                  onChange={handleChange}
                  className="h-4 w-4"
                />
                <Label htmlFor="doubleAvailable">Double Occupancy</Label>
                {formData.doubleAvailable && (
                  <Input
                    name="doubleRent"
                    type="number"
                    placeholder="Monthly rent"
                    value={formData.doubleRent}
                    onChange={handleChange}
                    className="w-40"
                    required={formData.doubleAvailable}
                  />
                )}
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  id="sharedAvailable"
                  name="sharedAvailable"
                  checked={formData.sharedAvailable}
                  onChange={handleChange}
                  className="h-4 w-4"
                />
                <Label htmlFor="sharedAvailable">Shared/Triple</Label>
                {formData.sharedAvailable && (
                  <Input
                    name="sharedRent"
                    type="number"
                    placeholder="Monthly rent"
                    value={formData.sharedRent}
                    onChange={handleChange}
                    className="w-40"
                    required={formData.sharedAvailable}
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="securityDeposit">Security Deposit *</Label>
                <Input
                  id="securityDeposit"
                  name="securityDeposit"
                  type="number"
                  value={formData.securityDeposit}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="additionalCharges">Additional Charges (Optional)</Label>
                <Input
                  id="additionalCharges"
                  name="additionalCharges"
                  value={formData.additionalCharges}
                  onChange={handleChange}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Amenities */}
        <Card>
          <CardHeader>
            <CardTitle>Amenities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {amenitiesList.map(amenity => (
                <div key={amenity.value} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={amenity.value}
                    checked={formData.amenities.includes(amenity.value)}
                    onChange={() => handleAmenityToggle(amenity.value)}
                    className="h-4 w-4"
                  />
                  <Label htmlFor={amenity.value}>{amenity.label}</Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* House Rules */}
        <Card>
          <CardHeader>
            <CardTitle>House Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="curfewTime">Curfew Time</Label>
              <Input
                id="curfewTime"
                name="curfewTime"
                placeholder="e.g., 10:00 PM"
                value={formData.curfewTime}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="guestPolicy">Guest Policy</Label>
              <Input
                id="guestPolicy"
                name="guestPolicy"
                placeholder="e.g., Guests allowed with prior notice"
                value={formData.guestPolicy}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="otherRules">Other Rules</Label>
              <textarea
                id="otherRules"
                name="otherRules"
                value={formData.otherRules}
                onChange={handleChange}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="primaryContact">Primary Contact *</Label>
                <Input
                  id="primaryContact"
                  name="primaryContact"
                  type="tel"
                  value={formData.primaryContact}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="alternativeContact">Alternative Contact</Label>
                <Input
                  id="alternativeContact"
                  name="alternativeContact"
                  type="tel"
                  value={formData.alternativeContact}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="whatsapp">WhatsApp Number</Label>
                <Input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  value={formData.whatsapp}
                  onChange={handleChange}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading 
              ? (isEditMode ? 'Updating...' : 'Creating...') 
              : (isEditMode ? 'Update Hostel Listing' : 'Create Hostel Listing')
            }
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/owner/dashboard')}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
