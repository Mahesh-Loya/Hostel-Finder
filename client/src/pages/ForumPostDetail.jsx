import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { forumAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Textarea';
import { 
  ArrowLeft, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Eye,
  Send,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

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

export function ForumPostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await forumAPI.getPostById(id);
      setPost(response.data.post);
    } catch (error) {
      console.error('Fetch post error:', error);
      toast.error('Failed to load discussion');
      navigate('/forum');
    } finally {
      setLoading(false);
    }
  };

  const handleVotePost = async (voteType) => {
    if (!isAuthenticated) {
      toast.error('Please login to vote');
      return;
    }

    try {
      await forumAPI.votePost(id, voteType);
      fetchPost(); // Refresh to get updated votes
    } catch (error) {
      console.error('Vote error:', error);
      toast.error('Failed to vote');
    }
  };

  const handleVoteReply = async (replyId, voteType) => {
    if (!isAuthenticated) {
      toast.error('Please login to vote');
      return;
    }

    try {
      await forumAPI.voteReply(id, replyId, voteType);
      fetchPost();
    } catch (error) {
      console.error('Vote reply error:', error);
      toast.error('Failed to vote');
    }
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to reply');
      navigate('/login');
      return;
    }

    if (!replyContent.trim()) {
      toast.error('Please enter a reply');
      return;
    }

    setSubmitting(true);

    try {
      await forumAPI.addReply(id, replyContent);
      toast.success('Reply added!');
      setReplyContent('');
      fetchPost();
    } catch (error) {
      console.error('Reply error:', error);
      toast.error(error.response?.data?.message || 'Failed to add reply');
    } finally {
      setSubmitting(false);
    }
  };

  const getUpvoteCount = (item) => {
    return (item.upvotes?.length || 0) - (item.downvotes?.length || 0);
  };

  const hasUserVoted = (item, voteType) => {
    if (!user) return false;
    const votes = voteType === 'upvote' ? item.upvotes : item.downvotes;
    return votes?.some(id => id === user._id || id.toString() === user._id);
  };

  const canDeletePost = () => {
    if (!user || !post) return false;
    const isAuthor = post.author?._id === user._id;
    const isAdmin = user.role === 'admin';
    return isAuthor || isAdmin;
  };

  const canDeleteReply = (reply) => {
    if (!user) return false;
    const isAuthor = reply.author?._id === user._id;
    const isAdmin = user.role === 'admin';
    return isAuthor || isAdmin;
  };

  const handleDeletePost = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await forumAPI.deletePost(id);
      toast.success('Post deleted successfully');
      navigate('/forum');
    } catch (error) {
      console.error('Delete post error:', error);
      toast.error('Failed to delete post');
    }
  };

  const handleDeleteReply = async (replyId) => {
    if (!confirm('Are you sure you want to delete this reply?')) return;

    try {
      await forumAPI.deleteReply(id, replyId);
      toast.success('Reply deleted successfully');
      fetchPost();
    } catch (error) {
      console.error('Delete reply error:', error);
      toast.error('Failed to delete reply');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading discussion...</p>
      </div>
    );
  }

  if (!post) return null;

  const category = CATEGORIES.find(c => c.value === post.category);

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8 max-w-5xl">
        {/* Header */}
        <Button
          variant="ghost"
          onClick={() => navigate('/forum')}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Forum
        </Button>

        {/* Main Post */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <Badge variant="secondary" className="mb-3">
                  {category?.icon} {category?.label}
                </Badge>
                <CardTitle className="text-2xl font-serif mb-2">
                  {post.title}
                </CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>
                    by <span className="font-medium">
                      {post.isAnonymous ? 'Anonymous Student' : post.author?.name}
                    </span>
                  </span>
                  <span>•</span>
                  <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    <span>{post.views} views</span>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-foreground whitespace-pre-wrap mb-6">
              {post.content}
            </p>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {post.tags.map((tag, index) => (
                  <Badge key={index} variant="outline">
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Vote Buttons */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant={hasUserVoted(post, 'upvote') ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleVotePost('upvote')}
                    className="gap-1"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    {post.upvotes?.length || 0}
                  </Button>
                  <Button
                    variant={hasUserVoted(post, 'downvote') ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleVotePost('downvote')}
                    className="gap-1"
                  >
                    <ThumbsDown className="h-4 w-4" />
                    {post.downvotes?.length || 0}
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MessageSquare className="h-4 w-4" />
                  <span>{post.replies?.length || 0} replies</span>
                </div>
              </div>
              
              {/* Delete button for author/admin */}
              {canDeletePost() && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeletePost}
                  className="gap-1"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Post
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Reply Form */}
        {isAuthenticated && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Add Your Reply</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReply}>
                <Textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Share your thoughts, experiences, or advice..."
                  rows={4}
                  maxLength={2000}
                  className="mb-3"
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    {replyContent.length}/2000 characters
                  </p>
                  <Button type="submit" disabled={submitting} className="gap-2">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Posting...' : 'Post Reply'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Replies */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">
            {post.replies?.length || 0} {post.replies?.length === 1 ? 'Reply' : 'Replies'}
          </h2>

          {post.replies && post.replies.length > 0 ? (
            post.replies.map((reply) => (
              <Card key={reply._id}>
                <CardContent className="pt-6">
                  <div className="flex gap-4">
                    {/* Vote buttons */}
                    <div className="flex flex-col items-center gap-1">
                      <Button
                        variant={hasUserVoted(reply, 'upvote') ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => handleVoteReply(reply._id, 'upvote')}
                      >
                        <ThumbsUp className="h-4 w-4" />
                      </Button>
                      <span className="font-semibold">{getUpvoteCount(reply)}</span>
                      <Button
                        variant={hasUserVoted(reply, 'downvote') ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => handleVoteReply(reply._id, 'downvote')}
                      >
                        <ThumbsDown className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Reply content */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{reply.author?.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        
                        {/* Delete button for reply author/admin */}
                        {canDeleteReply(reply) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteReply(reply._id)}
                            className="gap-1 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <p className="text-foreground whitespace-pre-wrap">
                        {reply.content}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No replies yet. Be the first to share your thoughts!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
