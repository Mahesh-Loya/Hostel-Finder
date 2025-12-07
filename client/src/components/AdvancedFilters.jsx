import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';
import { SlidersHorizontal, X } from 'lucide-react';

const AMENITIES = [
  { value: 'wifi', label: 'WiFi' },
  { value: 'ac', label: 'AC' },
  { value: 'mess', label: 'Mess' },
  { value: 'laundry', label: 'Laundry' },
  { value: 'parking', label: 'Parking' },
  { value: 'gym', label: 'Gym' },
  { value: 'security', label: '24/7 Security' },
  { value: 'powerBackup', label: 'Power Backup' }
];

const ROOM_TYPES = [
  { value: 'single', label: 'Single' },
  { value: 'double', label: 'Double' },
  { value: 'shared', label: 'Shared (3+)' }
];

const GENDER_OPTIONS = [
  { value: 'boys', label: 'Boys' },
  { value: 'girls', label: 'Girls' },
  { value: 'coed', label: 'Co-ed' }
];

export function AdvancedFilters({ filters, onFilterChange, onClear }) {
  const [isOpen, setIsOpen] = useState(false);

  const handlePriceChange = (field, value) => {
    onFilterChange({
      ...filters,
      [field]: value ? parseInt(value) : ''
    });
  };

  const handleIncludeCoedToggle = () => {
    onFilterChange({
      ...filters,
      includeCoed: !filters.includeCoed
    });
  };

  const handleAmenityToggle = (amenity) => {
    const currentAmenities = filters.amenities || [];
    const newAmenities = currentAmenities.includes(amenity)
      ? currentAmenities.filter(a => a !== amenity)
      : [...currentAmenities, amenity];
    
    onFilterChange({
      ...filters,
      amenities: newAmenities
    });
  };

  const handleRoomTypeToggle = (roomType) => {
    const currentTypes = filters.roomTypes || [];
    const newTypes = currentTypes.includes(roomType)
      ? currentTypes.filter(t => t !== roomType)
      : [...currentTypes, roomType];
    
    onFilterChange({
      ...filters,
      roomTypes: newTypes
    });
  };

  const handleGenderToggle = (gender) => {
    onFilterChange({
      ...filters,
      gender: filters.gender === gender ? '' : gender
    });
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.minPrice) count++;
    if (filters.maxPrice) count++;
    if (filters.maxDistance) count++;
    if (filters.amenities?.length) count += filters.amenities.length;
    if (filters.roomTypes?.length) count += filters.roomTypes.length;
    if (filters.gender) count++;
    return count;
  };

  const activeCount = getActiveFilterCount();

  return (
    <div className="relative">
      {/* Toggle Button */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <SlidersHorizontal className="h-4 w-4 mr-2" />
        Advanced Filters
        {activeCount > 0 && (
          <Badge variant="default" className="ml-2 px-1.5 py-0.5 text-xs">
            {activeCount}
          </Badge>
        )}
      </Button>

      {/* Filters Panel */}
      {isOpen && (
        <Card className="absolute top-full mt-2 right-0 w-96 z-50 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg">Filters</CardTitle>
            <div className="flex gap-2">
              {activeCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onClear();
                    setIsOpen(false);
                  }}
                >
                  Clear All
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Price Range */}
            <div>
              <Label className="text-sm font-semibold mb-3 block">Price Range (Monthly)</Label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="minPrice" className="text-xs text-muted-foreground">Min Price</Label>
                  <Input
                    id="minPrice"
                    type="number"
                    placeholder="₹0"
                    value={filters.minPrice || ''}
                    onChange={(e) => handlePriceChange('minPrice', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="maxPrice" className="text-xs text-muted-foreground">Max Price</Label>
                  <Input
                    id="maxPrice"
                    type="number"
                    placeholder="₹50,000"
                    value={filters.maxPrice || ''}
                    onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              {(filters.minPrice || filters.maxPrice) && (
                <p className="text-xs text-muted-foreground mt-2">
                  {filters.minPrice ? formatCurrency(filters.minPrice) : '₹0'} - {filters.maxPrice ? formatCurrency(filters.maxPrice) : '∞'}
                </p>
              )}
            </div>

            {/* Distance from University */}
            <div>
              <Label htmlFor="maxDistance" className="text-sm font-semibold mb-2 block">
                Max Distance from University
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="maxDistance"
                  type="number"
                  placeholder="10"
                  value={filters.maxDistance || ''}
                  onChange={(e) => onFilterChange({ ...filters, maxDistance: e.target.value })}
                  className="flex-1"
                />
                <span className="text-sm text-muted-foreground">km</span>
              </div>
            </div>

            {/* Room Types */}
            <div>
              <Label className="text-sm font-semibold mb-3 block">Room Type</Label>
              <div className="flex flex-wrap gap-2">
                {ROOM_TYPES.map((type) => (
                  <Badge
                    key={type.value}
                    variant={filters.roomTypes?.includes(type.value) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => handleRoomTypeToggle(type.value)}
                  >
                    {type.label}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Gender Accommodation */}
            <div>
              <Label className="text-sm font-semibold mb-3 block">Gender Accommodation</Label>
              <div className="flex flex-wrap gap-2 mb-3">
                {GENDER_OPTIONS.map((option) => (
                  <Badge
                    key={option.value}
                    variant={filters.gender === option.value ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => handleGenderToggle(option.value)}
                  >
                    {option.label}
                  </Badge>
                ))}
              </div>
              {/* Include Co-ed Checkbox */}
              {filters.gender && filters.gender !== 'coed' && (
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.includeCoed || false}
                    onChange={handleIncludeCoedToggle}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="text-muted-foreground">
                    Also include Co-ed hostels
                  </span>
                </label>
              )}
            </div>

            {/* Amenities */}
            <div>
              <Label className="text-sm font-semibold mb-3 block">Amenities</Label>
              <div className="flex flex-wrap gap-2">
                {AMENITIES.map((amenity) => (
                  <Badge
                    key={amenity.value}
                    variant={filters.amenities?.includes(amenity.value) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => handleAmenityToggle(amenity.value)}
                  >
                    {amenity.label}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Apply Button */}
            <Button
              className="w-full"
              onClick={() => setIsOpen(false)}
            >
              Apply Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
