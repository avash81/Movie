import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Bell, Lock, Eye, Trash2, Shield, User, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, updateProfile } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';

import { Link } from 'react-router-dom';

const Settings = () => {
  const [displayName, setDisplayName] = useState(auth.currentUser?.displayName || '');
  const [email, setEmail] = useState(auth.currentUser?.email || '');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (auth.currentUser) {
      setDisplayName(auth.currentUser.displayName || '');
      setEmail(auth.currentUser.email || '');
    }
  }, []);

  const handleUpdateProfile = async () => {
    if (!auth.currentUser) return;
    
    setUpdating(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: displayName
      });
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile.');
    } finally {
      setUpdating(false);
    }
  };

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
          <h1 className="text-4xl font-bold mb-8">Settings</h1>
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12">
            <p className="text-zinc-500 text-lg mb-6">Please sign in to manage your settings.</p>
            <Link to="/auth" className="bg-emerald-600 text-white px-8 py-3 rounded-full font-bold hover:bg-emerald-500 transition-all inline-block">
              Sign In
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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
        <h1 className="text-4xl font-bold mb-8 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-emerald-500" />
          Settings
        </h1>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8"
          >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-500" />
              Profile Settings
            </h2>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-zinc-950/50 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-zinc-950/50 border border-white/10 rounded-2xl py-3 px-4 opacity-50 cursor-not-allowed text-white"
                  />
                </div>
              </div>
              <button 
                onClick={handleUpdateProfile}
                disabled={updating}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-full font-bold transition-all disabled:opacity-50"
              >
                {updating ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8"
          >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-500" />
              Notifications
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/50 border border-white/5">
                <div>
                  <div className="font-bold text-sm">New Movie Releases</div>
                  <div className="text-xs text-zinc-500">Get notified when movies on your watchlist are released</div>
                </div>
                <div className="w-10 h-5 bg-emerald-600 rounded-full relative cursor-pointer">
                  <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/50 border border-white/5">
                <div>
                  <div className="font-bold text-sm">Newsletter</div>
                  <div className="text-xs text-zinc-500">Weekly digest of trending movies and reviews</div>
                </div>
                <div className="w-10 h-5 bg-zinc-700 rounded-full relative cursor-pointer">
                  <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8"
          >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" />
              Security & Privacy
            </h2>
            <div className="space-y-4">
              <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-zinc-950/50 hover:bg-zinc-950 transition-all border border-white/5">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-zinc-500" />
                  <span className="font-bold text-sm">Change Password</span>
                </div>
                <div className="text-zinc-600">••••••••</div>
              </button>
              <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-zinc-950/50 hover:bg-zinc-950 transition-all border border-white/5">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-zinc-500" />
                  <span className="font-bold text-sm">Public Profile</span>
                </div>
                <div className="w-10 h-5 bg-emerald-600 rounded-full relative cursor-pointer">
                  <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                </div>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-red-500/5 border border-red-500/10 rounded-3xl p-8"
          >
            <h2 className="text-xl font-bold text-red-500 mb-6 flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              Danger Zone
            </h2>
            <p className="text-zinc-500 text-sm mb-6">Once you delete your account, there is no going back. Please be certain.</p>
            <button className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-full font-bold transition-all">
              Delete Account
            </button>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Settings;
