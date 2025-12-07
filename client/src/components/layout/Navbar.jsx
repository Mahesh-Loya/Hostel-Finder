import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { NotificationBell } from '@/components/NotificationBell';
import { Home, User, LogOut, LayoutDashboard, Building2, Heart, Calendar, BookOpen, Settings, MessageSquare } from 'lucide-react';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-primary/20 bg-primary text-primary-foreground shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center space-x-2 group">
          <Building2 className="h-6 w-6 text-accent" />
          <span className="text-xl font-semibold">Hostel Finder</span>
        </Link>

        <div className="flex items-center gap-4">
          {/* Primary nav links */}
          <Link to="/">
            <Button variant="ghost" size="sm" className="text-primary-foreground hover:text-accent hover:bg-primary-foreground/10">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Button>
          </Link>
          <Link to="/forum">
            <Button variant="ghost" size="sm" className="text-primary-foreground hover:text-accent hover:bg-primary-foreground/10">
              <MessageSquare className="mr-2 h-4 w-4" />
              Forum
            </Button>
          </Link>
          <Link to="/contact">
            <Button variant="ghost" size="sm" className="text-primary-foreground hover:text-accent hover:bg-primary-foreground/10">
              Contact Us
            </Button>
          </Link>

          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3">
                <NotificationBell />

                {/* Profile dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2 text-primary-foreground hover:bg-primary-foreground/10"
                    onClick={() => setProfileOpen((open) => !open)}
                  >
                    <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center border border-accent/30">
                      <User className="h-4 w-4 text-accent" />
                    </div>
                    <div className="text-left text-sm hidden sm:block">
                      <p className="font-medium leading-tight line-clamp-1">{user?.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                    </div>
                  </Button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-lg border border-border/50 bg-card shadow-xl z-50 overflow-hidden">
                      <div className="px-4 py-3 bg-primary/5 border-b">
                        <p className="font-semibold line-clamp-1 text-base">{user?.name}</p>
                        <p className="text-xs text-muted-foreground capitalize mt-0.5">{user?.role} Account</p>
                      </div>

                      <div className="py-2">
                        {user?.role === 'student' && (
                          <>
                            <button
                              className="w-full px-4 py-2.5 text-left hover:bg-primary/10 flex items-center gap-3 transition-colors text-foreground"
                              onClick={() => {
                                navigate('/student/dashboard');
                                setProfileOpen(false);
                              }}
                            >
                              <LayoutDashboard className="h-4 w-4 text-primary" />
                              <span className="font-medium">Dashboard</span>
                            </button>
                            <button
                              className="w-full px-4 py-2.5 text-left hover:bg-primary/10 flex items-center gap-3 transition-colors text-foreground"
                              onClick={() => {
                                navigate('/student/bookings');
                                setProfileOpen(false);
                              }}
                            >
                              <BookOpen className="h-4 w-4 text-primary" />
                              <span className="font-medium">My Bookings</span>
                            </button>
                            <button
                              className="w-full px-4 py-2.5 text-left hover:bg-primary/10 flex items-center gap-3 transition-colors text-foreground"
                              onClick={() => {
                                navigate('/favorites');
                                setProfileOpen(false);
                              }}
                            >
                              <Heart className="h-4 w-4 text-primary" />
                              <span className="font-medium">Favorites</span>
                            </button>
                          </>
                        )}

                        {user?.role === 'owner' && (
                          <>
                            <button
                              className="w-full px-4 py-2.5 text-left hover:bg-primary/10 flex items-center gap-3 transition-colors text-foreground"
                              onClick={() => {
                                navigate('/owner/dashboard');
                                setProfileOpen(false);
                              }}
                            >
                              <LayoutDashboard className="h-4 w-4 text-primary" />
                              <span className="font-medium">Dashboard</span>
                            </button>
                            <button
                              className="w-full px-4 py-2.5 text-left hover:bg-primary/10 flex items-center gap-3 transition-colors text-foreground"
                              onClick={() => {
                                navigate('/owner/bookings');
                                setProfileOpen(false);
                              }}
                            >
                              <Calendar className="h-4 w-4 text-primary" />
                              <span className="font-medium">Booking Requests</span>
                            </button>
                          </>
                        )}

                        {user?.role === 'admin' && (
                          <button
                            className="w-full px-4 py-2.5 text-left hover:bg-primary/10 flex items-center gap-3 transition-colors text-foreground"
                            onClick={() => {
                              navigate('/admin/dashboard');
                              setProfileOpen(false);
                            }}
                          >
                            <Settings className="h-4 w-4 text-primary" />
                            <span className="font-medium">Admin Dashboard</span>
                          </button>
                        )}
                      </div>

                      <div className="border-t mt-2">
                        <button
                          className="w-full px-4 py-3 text-left text-destructive hover:bg-destructive/10 flex items-center gap-3 transition-colors font-medium"
                          onClick={() => {
                            setProfileOpen(false);
                            handleLogout();
                          }}
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" className="text-primary-foreground hover:text-accent hover:bg-primary-foreground/10">Login</Button>
              </Link>
              <Link to="/register">
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90 font-medium">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
