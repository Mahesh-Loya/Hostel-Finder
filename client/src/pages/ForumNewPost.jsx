import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { forumAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'general', label: 'General Discussion', icon: '💬' },
  { value: 'hostel-recommendations', label: 'Hostel Recommendations', icon: '🏠' },
  { value: 'area-location', label: 'Area & Location', icon: '📍' },
  { value: 'transport-commute', label: 'Transport & Commute', icon: '🚌' },
  { value: 'food-restaurants', label: 'Food & Restaurants', icon: '🍕' },
  { value: 'warnings-scams', label: 'Warnings & Scams', icon: '⚠️' },
  { value: 'study-facilities', label: 'Study & Facilities', icon: '📚' },
  { value: 'roommate-search', label: 'Roommate Search', icon: '👥' },
];

export function ForumNewPost() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general',
    tags: '',
    isAnonymous: false
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    if (!formData.content.trim()) {
      toast.error('Please enter content');
      return;
    }

    setSubmitting(true);

    try {
      const postData = {
        ...formData,
        university: user.university || 'General',
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t)
      };

      const response = await forumAPI.createPost(postData);
      toast.success('Discussion created successfully!');
      navigate(`/forum/${response.data.post._id}`);
    } catch (error) {
      console.error('Create post error:', error);
      toast.error(error.response?.data?.message || 'Failed to create discussion');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/forum')}
            className="mb-4 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Forum
          </Button>
          <h1 className="text-3xl font-serif font-bold">Start a New Discussion</h1>
          <p className="text-muted-foreground mt-2">
            Share your questions, experiences, or help fellow students
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Discussion Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Category <span className="text-destructive">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Title <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Best hostels near main campus gate?"
                  maxLength={200}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.title.length}/200 characters
                </p>
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Description <span className="text-destructive">*</span>
                </label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Provide details about your question or topic..."
                  rows={10}
                  maxLength={5000}
                  className="w-full"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.content.length}/5000 characters
                </p>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Tags (Optional)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="budget, location, safety (comma-separated)"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Add relevant tags separated by commas
                </p>
              </div>

              {/* Anonymous */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={formData.isAnonymous}
                  onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="anonymous" className="text-sm cursor-pointer">
                  Post anonymously (your name will be hidden)
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1"
                >
                  {submitting ? 'Creating...' : 'Create Discussion'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/forum')}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>

        {/* Guidelines */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Community Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✅ Be respectful and helpful to fellow students</li>
              <li>✅ Provide accurate information and experiences</li>
              <li>✅ Use appropriate categories for your posts</li>
              <li>❌ No spam, advertisements, or promotional content</li>
              <li>❌ No offensive language or personal attacks</li>
              <li>❌ No sharing of personal contact information publicly</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
