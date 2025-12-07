import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { forumAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  ThumbsUp, 
  Eye,
  Plus,
  Search,
  Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const CATEGORIES = [
  { value: 'all', label: 'All Topics', icon: '📋' },
  { value: 'general', label: 'General Discussion', icon: '💬' },
  { value: 'hostel-recommendations', label: 'Hostel Recommendations', icon: '🏠' },
  { value: 'area-location', label: 'Area & Location', icon: '📍' },
  { value: 'transport-commute', label: 'Transport & Commute', icon: '🚌' },
  { value: 'food-restaurants', label: 'Food & Restaurants', icon: '🍕' },
  { value: 'warnings-scams', label: 'Warnings & Scams', icon: '⚠️' },
  { value: 'study-facilities', label: 'Study & Facilities', icon: '📚' },
  { value: 'roommate-search', label: 'Roommate Search', icon: '👥' },
];

export function Forum() {
  const { user, isAuthenticated } = useAuthStore();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(null);
  const [selectedUniversity, setSelectedUniversity] = useState('all');
  const [universities, setUniversities] = useState([]);

  useEffect(() => {
    fetchPosts();
    fetchStats();
  }, [selectedCategory, sortBy, selectedUniversity]);

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = {
        sortBy,
        ...(selectedCategory !== 'all' && { category: selectedCategory }),
        ...(selectedUniversity !== 'all' && { university: selectedUniversity })
      };
      
      const response = await forumAPI.getPosts(params);
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Fetch posts error:', error);
      toast.error('Failed to load forum posts');
    } finally {
      setLoading(false);
    }
  };

  const fetchUniversities = async () => {
    try {
      const response = await forumAPI.getPosts({ limit: 1000 });
      const uniqueUniversities = [...new Set(response.data.posts.map(p => p.university))].filter(Boolean);
      console.log('📚 Universities found:', uniqueUniversities);
      setUniversities(uniqueUniversities);
    } catch (error) {
      console.error('Fetch universities error:', error);
    }
  };

  const fetchStats = async () => {
    try {
      // Show stats for all universities
      const response = await forumAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  };

  const getUpvoteCount = (post) => {
    return (post.upvotes?.length || 0) - (post.downvotes?.length || 0);
  };

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-serif font-bold text-foreground">
                🎓 Student Forum
              </h1>
              <p className="text-muted-foreground mt-2">
                Connect with students from all universities
              </p>
            </div>
            {isAuthenticated && (
              <Link to="/forum/new">
                <Button size="lg" className="gap-2">
                  <Plus className="h-5 w-5" />
                  New Discussion
                </Button>
              </Link>
            )}
          </div>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <MessageSquare className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.totalPosts}</p>
                      <p className="text-sm text-muted-foreground">Total Posts</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <MessageSquare className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.totalReplies}</p>
                      <p className="text-sm text-muted-foreground">Total Replies</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {stats.categoryStats?.length || 0}
                      </p>
                      <p className="text-sm text-muted-foreground">Active Categories</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category.value}
                    onClick={() => setSelectedCategory(category.value)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                      selectedCategory === category.value
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <span>{category.icon}</span>
                    <span className="text-sm">{category.label}</span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Posts */}
          <div className="lg:col-span-3 space-y-4">
            {/* Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search discussions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* Sort */}
                    <div className="flex gap-2">
                      <Button
                        variant={sortBy === 'recent' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSortBy('recent')}
                        className="gap-2"
                      >
                        <Clock className="h-4 w-4" />
                        Recent
                      </Button>
                      <Button
                        variant={sortBy === 'popular' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSortBy('popular')}
                        className="gap-2"
                      >
                        <TrendingUp className="h-4 w-4" />
                        Popular
                      </Button>
                    </div>
                  </div>

                  {/* University Filter */}
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <select
                      value={selectedUniversity}
                      onChange={(e) => setSelectedUniversity(e.target.value)}
                      className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="all">All Universities</option>
                      {universities.map((uni) => (
                        <option key={uni} value={uni}>
                          {uni}
                        </option>
                      ))}
                    </select>
                    {selectedUniversity !== 'all' && (
                      <Badge variant="secondary">
                        Filtered by {selectedUniversity}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Posts List */}
            {loading ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">Loading discussions...</p>
                </CardContent>
              </Card>
            ) : filteredPosts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    No discussions found
                  </p>
                  {isAuthenticated && (
                    <Link to="/forum/new">
                      <Button>Start a Discussion</Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredPosts.map((post) => (
                <Link key={post._id} to={`/forum/${post._id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex gap-4">
                        {/* Vote Count */}
                        <div className="flex flex-col items-center gap-1 min-w-[60px]">
                          <ThumbsUp className="h-5 w-5 text-muted-foreground" />
                          <span className="text-lg font-semibold">
                            {getUpvoteCount(post)}
                          </span>
                          <span className="text-xs text-muted-foreground">votes</span>
                        </div>

                        {/* Post Content */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-lg font-semibold hover:text-primary transition-colors">
                              {post.title}
                            </h3>
                            <Badge variant="secondary" className="ml-2">
                              {CATEGORIES.find(c => c.value === post.category)?.icon}{' '}
                              {CATEGORIES.find(c => c.value === post.category)?.label}
                            </Badge>
                          </div>

                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {post.content}
                          </p>

                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MessageSquare className="h-4 w-4" />
                              <span>{post.replies?.length || 0} replies</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              <span>{post.views || 0} views</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span>by</span>
                              <span className="font-medium">
                                {post.isAnonymous ? 'Anonymous' : post.author?.name}
                              </span>
                              <span>•</span>
                              <span>
                                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
