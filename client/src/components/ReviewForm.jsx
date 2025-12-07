import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { Star, Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { uploadMultipleImages } from '@/lib/cloudinary';
import toast from 'react-hot-toast';

export function ReviewForm({ onSubmit, onCancel }) {
  const [reviewData, setReviewData] = useState({
    ratings: {
      overall: 5,
      cleanliness: 5,
      facilities: 5,
      valueForMoney: 5,
      ownerResponsiveness: 5
    },
    comment: '',
    photos: []
  });
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoPreview, setPhotoPreview] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  const ratingCategories = [
    { key: 'overall', label: 'Overall Experience' },
    { key: 'cleanliness', label: 'Cleanliness' },
    { key: 'facilities', label: 'Facilities' },
    { key: 'valueForMoney', label: 'Value for Money' },
    { key: 'ownerResponsiveness', label: 'Owner Responsiveness' }
  ];

  const handleRatingChange = (category, value) => {
    setReviewData(prev => ({
      ...prev,
      ratings: {
        ...prev.ratings,
        [category]: value
      }
    }));
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (photoFiles.length + files.length > 5) {
      toast.error('You can upload maximum 5 photos');
      return;
    }

    // Validate file size (max 5MB per file)
    const invalidFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (invalidFiles.length > 0) {
      toast.error('Each photo must be less than 5MB');
      return;
    }

    // Create preview URLs
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPhotoPreview(prev => [...prev, ...newPreviews]);
    setPhotoFiles(prev => [...prev, ...files]);
  };

  const removePhoto = (index) => {
    URL.revokeObjectURL(photoPreview[index]);
    setPhotoPreview(prev => prev.filter((_, i) => i !== index));
    setPhotoFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!reviewData.comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    setIsUploading(true);
    
    try {
      let uploadedPhotos = [];
      
      // Upload photos to Cloudinary if any
      if (photoFiles.length > 0) {
        toast.loading(`Uploading ${photoFiles.length} photo(s)...`, { id: 'upload' });
        
        uploadedPhotos = await uploadMultipleImages(
          photoFiles,
          'reviews',
          (current, total) => {
            setUploadProgress({ current, total });
          }
        );
        
        toast.success('Photos uploaded successfully!', { id: 'upload' });
      }

      // Submit review with uploaded photo URLs
      const dataToSubmit = {
        ...reviewData,
        photos: uploadedPhotos
      };

      await onSubmit(dataToSubmit);
      
      // Clean up preview URLs
      photoPreview.forEach(url => URL.revokeObjectURL(url));
      
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload photos. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">Write a Review</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Rating Categories */}
        <div className="space-y-4">
          {ratingCategories.map(({ key, label }) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">{label}</label>
                <span className="text-sm text-muted-foreground">{reviewData.ratings[key]}/5</span>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingChange(key, star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= reviewData.ratings[key]
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Comment */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your Review</label>
          <Textarea
            rows={5}
            placeholder="Share your experience with this hostel..."
            value={reviewData.comment}
            onChange={(e) => setReviewData(prev => ({ ...prev, comment: e.target.value }))}
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground text-right">
            {reviewData.comment.length}/500 characters
          </p>
        </div>

        {/* Photo Upload */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Add Photos (Optional)
          </label>
          
          {/* Photo Previews */}
          {photoPreview.length > 0 && (
            <div className="grid grid-cols-5 gap-2">
              {photoPreview.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-20 object-cover rounded border"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(index)}
                    className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Button */}
          {photoFiles.length < 5 && (
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors">
              <Upload className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Upload photos ({photoFiles.length}/5)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </label>
          )}
          <p className="text-xs text-muted-foreground">
            Max 5 photos, each up to 5MB
          </p>
        </div>

        {/* Upload Progress */}
        {isUploading && uploadProgress.total > 0 && (
          <div className="text-sm text-muted-foreground text-center">
            Uploading photos: {uploadProgress.current} / {uploadProgress.total}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            onClick={handleSubmit} 
            className="flex-1"
            disabled={isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              'Submit Review'
            )}
          </Button>
          <Button 
            variant="outline" 
            onClick={onCancel}
            disabled={isUploading}
          >
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
