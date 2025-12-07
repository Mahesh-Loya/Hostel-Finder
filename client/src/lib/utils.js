import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function getAmenityLabel(amenity) {
  const labels = {
    wifi: 'WiFi',
    food: 'Food Available',
    laundry: 'Laundry',
    ac: 'Air Conditioning',
    attached_bathroom: 'Attached Bathroom',
    study_room: 'Study Room',
    recreation: 'Recreation Area',
    parking: 'Parking',
    security: 'Security/CCTV',
    gym: 'Gym',
    power_backup: 'Power Backup',
    water_24x7: '24x7 Water',
    cleaning_service: 'Cleaning Service',
  }
  return labels[amenity] || amenity
}

export function getRoomTypeLabel(roomType) {
  const labels = {
    single: 'Single Occupancy',
    double: 'Double Occupancy',
    shared: 'Shared/Triple',
  }
  return labels[roomType] || roomType
}

export function getGenderLabel(gender) {
  const labels = {
    boys: 'Boys Only',
    girls: 'Girls Only',
    coed: 'Co-ed',
    male: 'Male',
    female: 'Female',
    other: 'Other',
  }
  return labels[gender] || gender
}
