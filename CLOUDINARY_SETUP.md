# Cloudinary Setup Guide for Review Photo Uploads

## Overview
Review photos are uploaded directly from the browser to Cloudinary using unsigned uploads. This guide will help you set up the necessary Cloudinary configuration.

## Steps to Configure Cloudinary

### 1. Create/Login to Cloudinary Account
- Go to [https://cloudinary.com](https://cloudinary.com)
- Sign up for a free account or login
- Free tier includes: 25 GB storage, 25 GB bandwidth/month

### 2. Get Your Cloud Name
- After logging in, go to your Dashboard
- Find your **Cloud Name** (e.g., `dxyz123abc`)
- Copy this value

### 3. Create an Unsigned Upload Preset
An unsigned upload preset allows direct browser uploads without exposing your API secret.

**Steps:**
1. Go to **Settings** → **Upload** tab
2. Scroll down to **Upload presets**
3. Click **Add upload preset**
4. Configure the preset:
   - **Preset name**: `reviews_unsigned` (or any name you prefer)
   - **Signing Mode**: Select **Unsigned**
   - **Folder**: `reviews` (optional, organizes uploads)
   - **Access mode**: `public`
   - **Allowed formats**: `jpg, png, jpeg, webp, gif`
   - **Max file size**: `5242880` (5MB in bytes)
   - **Transformation**: (optional)
     - Width: `1200`
     - Height: `1200`
     - Crop: `limit`
     - Quality: `auto`
5. Click **Save**

### 4. Configure Environment Variables

#### Client-side (.env file in `client/` folder):
Create a `.env` file in the `client` directory (copy from `.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
VITE_CLOUDINARY_UPLOAD_PRESET=reviews_unsigned
```

**Important:** Replace `your_cloud_name_here` with your actual Cloudinary cloud name.

#### Server-side (.env file in `server/` folder):
Your server already has Cloudinary configured for hostel photos. Make sure these are set:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 5. Restart Development Server
After updating `.env` files:
```bash
# Stop the server (Ctrl+C)
# Restart
npm run dev
```

## How It Works

### Upload Flow:
1. **User selects photos** → Preview shown in browser
2. **User clicks Submit** → Photos upload to Cloudinary (with progress indicator)
3. **Cloudinary returns URLs** → URLs saved to database with review
4. **Photos display** → Shown on hostel detail page

### File Structure:
```
Cloudinary Storage:
└── reviews/
    ├── review_photo_1.jpg
    ├── review_photo_2.jpg
    └── ...
```

## Security Notes

✅ **Safe:**
- Unsigned uploads are safe for user-generated content
- Upload preset limits file types, sizes, and transformations
- No API secrets exposed to browser

⚠️ **Limits:**
- Max 5 photos per review (enforced in UI)
- Max 5MB per photo (enforced in UI and Cloudinary preset)
- Only image formats allowed

## Testing

### Test the Upload:
1. Login as a student
2. Go to any hostel detail page
3. Click "Write Review"
4. Fill out the review form
5. Click "Upload photos" and select 1-5 images
6. Click "Submit Review"
7. Watch for:
   - Upload progress indicator
   - Success toast notification
   - Photos appearing in your review

### Verify in Cloudinary:
1. Go to Cloudinary Dashboard → Media Library
2. Navigate to `reviews` folder
3. You should see uploaded images

## Troubleshooting

### "Failed to upload photos"
- Check that `VITE_CLOUDINARY_CLOUD_NAME` is set correctly
- Verify upload preset name matches
- Check browser console for detailed error

### "Upload preset not found"
- Make sure the preset is set to **Unsigned** mode
- Verify the preset name in `.env` matches Cloudinary

### Photos not showing after upload
- Check browser Network tab for Cloudinary API response
- Verify the review was saved with photo URLs in database
- Check that `photos` array is populated in review document

## Cost Considerations

**Free Tier Limits:**
- 25 GB storage
- 25 GB bandwidth/month
- 25,000 transformations/month

**Estimated Usage:**
- Average photo: 2-3 MB
- ~8,000 photos before hitting storage limit
- More than enough for development and small-scale production

## Alternative: Backend Upload

If you prefer server-side uploads (more control, but slower):
1. Send photos to your API endpoint
2. Server uploads to Cloudinary using API secret
3. Return URLs to client

This is already set up for hostel photos in `server/utils/cloudinary.js`.

---

**Need Help?**
- Cloudinary Docs: https://cloudinary.com/documentation
- Upload Presets: https://cloudinary.com/documentation/upload_presets
