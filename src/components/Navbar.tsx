import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, User as UserIcon, Shield, MessageSquare } from 'lucide-react';
import { auth, onAuthStateChanged } from '../firebase';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm border-b border-white/5">
      <div className="max-w-[1440px] mx-auto px-4 h-16 flex items-center justify-between">
        <Link 
          to="/" 
          className="text-2xl font-bold tracking-tighter text-emerald-500 hover:text-emerald-400 transition-colors"
          onClick={() => window.scrollTo(0, 0)}
        >
          MOVIEVERSE
        </Link>
        
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md mx-4 md:mx-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full bg-zinc-900/50 border border-white/10 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm text-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
 
        <div className="flex items-center gap-4 md:gap-6 text-sm font-medium">
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              className="hover:text-emerald-400 transition-colors"
              onClick={(e) => {
                if (window.location.pathname === '/') {
                  e.preventDefault();
                  document.getElementById('movie-grid')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  window.scrollTo(0, 0);
                }
              }}
            >
              Movies
            </Link>
            <Link to="/contact" className="hover:text-emerald-400 transition-colors">Request Movie</Link>
            <a 
              href="https://t.me/movieverse" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-sky-400 hover:text-sky-300 transition-colors flex items-center gap-1"
            >
              <MessageSquare className="w-4 h-4" />
              Telegram
            </a>
            <Link to="/watchlist" className="hover:text-emerald-400 transition-colors">Watchlist</Link>
            <Link to="/reviews" className="hover:text-emerald-400 transition-colors">My Reviews</Link>
            
            {user?.email === 'avash.work.np@gmail.com' && (
              <Link to="/admin" className="text-emerald-500 hover:text-emerald-400 transition-colors flex items-center gap-1">
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            )}
          </div>

          {user ? (
            <Link to="/profile" className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white px-3 py-1.5 md:px-4 rounded-full transition-all border border-white/5 overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName} className="w-5 h-5 rounded-full object-cover" />
              ) : (
                <UserIcon className="w-4 h-4" />
              )}
              <span className="hidden md:inline max-w-[100px] truncate">{user.displayName || 'Profile'}</span>
            </Link>
          ) : (
            <Link to="/auth" className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 md:px-4 rounded-full transition-all">
              <UserIcon className="w-4 h-4" />
              <span className="hidden md:inline">Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
