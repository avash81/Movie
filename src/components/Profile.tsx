import React, { useState, useEffect } from 'react';
import { User as UserIcon, Settings as SettingsIcon, LogOut, Heart, MessageSquare, Shield, Star, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db, collection, query, where, getDocs, logout } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';

const Profile = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    watchlist: 0,
    reviews: 0,
    favorites: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      try {
        // Fetch watchlist count
        const watchlistRef = collection(db, 'users', auth.currentUser.uid, 'watchlist');
        const watchlistSnap = await getDocs(watchlistRef);
        
        // Fetch reviews count
        const reviewsRef = collection(db, 'reviews');
        const reviewsQuery = query(reviewsRef, where('userId', '==', auth.currentUser.uid));
        const reviewsSnap = await getDocs(reviewsQuery);

        setStats({
          watchlist: watchlistSnap.size,
          reviews: reviewsSnap.size,
          favorites: 0 // Placeholder for now
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!auth.currentUser) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 pt-24 pb-12 text-center">
          <div className="mb-8 text-left">
            <Link to="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Home
            </Link>
          </div>
          <h1 className="text-4xl font-bold mb-8">User Profile</h1>
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12">
            <p className="text-zinc-500 text-lg mb-6">Please sign in to view your profile.</p>
            <Link to="/auth" className="bg-emerald-600 text-white px-8 py-3 rounded-full font-bold hover:bg-emerald-500 transition-all inline-block">
              Sign In
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const user = {
    name: auth.currentUser.displayName || 'Anonymous User',
    email: auth.currentUser.email,
    avatar: auth.currentUser.photoURL || `https://ui-avatars.com/api/?name=${auth.currentUser.displayName || 'U'}&background=10b981&color=fff`,
    joinDate: auth.currentUser.metadata.creationTime ? new Date(auth.currentUser.metadata.creationTime).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently',
    stats
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-emerald-500/20 group-hover:border-emerald-500 transition-all duration-500">
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              </div>
              <button className="absolute bottom-0 right-0 bg-emerald-600 p-2 rounded-full border-4 border-zinc-900 hover:bg-emerald-500 transition-all">
                <SettingsIcon className="w-4 h-4" />
              </button>
            </div>
 
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
                <Shield className="w-5 h-5 text-emerald-500" />
              </div>
              <p className="text-zinc-500 mb-4">{user.email}</p>
              <p className="text-xs text-zinc-600 uppercase tracking-widest font-bold">Member since {user.joinDate}</p>
            </div>
 
            <div className="flex gap-4">
              {auth.currentUser?.email === 'avash.work.np@gmail.com' && (
                <Link to="/admin" className="flex items-center gap-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 px-6 py-2 rounded-full font-bold transition-all border border-emerald-500/20">
                  <Shield className="w-4 h-4" />
                  Admin
                </Link>
              )}
              <Link to="/settings" className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 px-6 py-2 rounded-full font-bold transition-all">
                <SettingsIcon className="w-4 h-4" />
                Edit Profile
              </Link>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 px-6 py-2 rounded-full font-bold transition-all"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
 
          <div className="grid grid-cols-3 gap-4 mt-12">
            <Link to="/watchlist" className="bg-zinc-950/50 border border-white/5 p-6 rounded-2xl text-center hover:border-emerald-500/50 transition-all group">
              <Heart className="w-6 h-6 text-emerald-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-2xl font-bold mb-1">{user.stats.watchlist}</div>
              <div className="text-xs text-zinc-500 uppercase tracking-widest">Watchlist</div>
            </Link>
            <Link to="/reviews" className="bg-zinc-950/50 border border-white/5 p-6 rounded-2xl text-center hover:border-emerald-500/50 transition-all group">
              <MessageSquare className="w-6 h-6 text-emerald-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-2xl font-bold mb-1">{user.stats.reviews}</div>
              <div className="text-xs text-zinc-500 uppercase tracking-widest">Reviews</div>
            </Link>
            <div className="bg-zinc-950/50 border border-white/5 p-6 rounded-2xl text-center hover:border-emerald-500/50 transition-all group">
              <Star className="w-6 h-6 text-emerald-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-2xl font-bold mb-1">{user.stats.favorites}</div>
              <div className="text-xs text-zinc-500 uppercase tracking-widest">Favorites</div>
            </div>
          </div>
        </motion.div>
 
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-emerald-500" />
              Account Settings
            </h2>
            <div className="space-y-4">
              <button className="w-full text-left p-4 rounded-2xl bg-zinc-950/50 hover:bg-zinc-950 transition-all border border-transparent hover:border-white/5">
                <div className="font-bold text-sm">Change Password</div>
                <div className="text-xs text-zinc-500">Update your security credentials</div>
              </button>
              <button className="w-full text-left p-4 rounded-2xl bg-zinc-950/50 hover:bg-zinc-950 transition-all border border-transparent hover:border-white/5">
                <div className="font-bold text-sm">Email Notifications</div>
                <div className="text-xs text-zinc-500">Manage how we contact you</div>
              </button>
              <button className="w-full text-left p-4 rounded-2xl bg-zinc-950/50 hover:bg-zinc-950 transition-all border border-transparent hover:border-white/5">
                <div className="font-bold text-sm">Privacy Settings</div>
                <div className="text-xs text-zinc-500">Control your data visibility</div>
              </button>
            </div>
          </div>
 
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" />
              Security Status
            </h2>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                <div>
                  <div className="font-bold text-sm text-emerald-500">Two-Factor Auth</div>
                  <div className="text-xs text-emerald-500/60">Enabled for extra security</div>
                </div>
                <div className="w-10 h-5 bg-emerald-600 rounded-full relative">
                  <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-950/50 border border-white/5">
                <div className="text-xs text-zinc-500 mb-1 uppercase tracking-widest font-bold">Last Login</div>
                <div className="font-mono text-sm">March 18, 2026 • 16:52 UTC</div>
                <div className="text-xs text-zinc-600 mt-1">IP: 192.168.1.1 (San Francisco, CA)</div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Profile;
