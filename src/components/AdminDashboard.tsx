import React, { useState, useEffect } from 'react';
import { Shield, Plus, Trash2, Edit2, Save, X, ExternalLink, ArrowLeft, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db, collection, addDoc, getDocs, query, where, serverTimestamp, doc, updateDoc, deleteDoc, getDoc } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import ConfirmModal from './ConfirmModal';

const AdminDashboard = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [movies, setMovies] = useState<any[]>([]);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [newAdminId, setNewAdminId] = useState('');
  const [admins, setAdmins] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [movieToDelete, setMovieToDelete] = useState<string | null>(null);
  const [editingMovie, setEditingMovie] = useState<any>(null);
  const [passwordPrompt, setPasswordPrompt] = useState(true);
  const [adminPassword, setAdminPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'admin123') { // Simple password for demonstration
      sessionStorage.setItem('adminAuth', 'true');
      setPasswordPrompt(false);
    } else {
      setPasswordError('Incorrect password');
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem('adminAuth') === 'true') {
      setPasswordPrompt(false);
    }
  }, []);

  const fetchAdmins = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'admins'));
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAdmins(items);
    } catch (error) {
      console.error('Error fetching admins:', error);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminId) return;
    try {
      await updateDoc(doc(db, 'admins', newAdminId), {
        role: 'admin',
        addedAt: serverTimestamp(),
        addedBy: auth.currentUser?.uid
      });
      setNewAdminId('');
      fetchAdmins();
    } catch (error) {
      // If doc doesn't exist, updateDoc fails. Use setDoc (via addDoc logic or direct doc ref)
      try {
        const { setDoc } = await import('firebase/firestore');
        await setDoc(doc(db, 'admins', newAdminId), {
          role: 'admin',
          addedAt: serverTimestamp(),
          addedBy: auth.currentUser?.uid
        });
        setNewAdminId('');
        fetchAdmins();
      } catch (err) {
        console.error('Error adding admin:', err);
      }
    }
  };

  const handleRemoveAdmin = async (id: string) => {
    if (id === auth.currentUser?.uid) {
      alert("You cannot remove yourself.");
      return;
    }
    try {
      await deleteDoc(doc(db, 'admins', id));
      fetchAdmins();
    } catch (error) {
      console.error('Error removing admin:', error);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAdmins();
    }
  }, [isAdmin]);
  const [newMovie, setNewMovie] = useState({
    title: '',
    tmdbId: '',
    quality: 'HD',
    downloadLinks: {
      '480p': '',
      '720p': '',
      '1080p': ''
    },
    screenshots: ['', '', '']
  });

  useEffect(() => {
    const checkAdmin = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      try {
        // Check if user is in admins collection
        const adminDoc = await getDoc(doc(db, 'admins', auth.currentUser.uid));
        if (adminDoc.exists() || auth.currentUser.email === 'avash.work.np@gmail.com') {
          setIsAdmin(true);
          fetchMovies();
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, []);

  const fetchMovies = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'custom_movies'));
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMovies(items);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  };

  const handleAddMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMovie) {
        await updateDoc(doc(db, 'custom_movies', editingMovie.id), {
          ...newMovie,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'custom_movies'), {
          ...newMovie,
          createdAt: serverTimestamp(),
          createdBy: auth.currentUser?.uid
        });
      }
      setShowAddModal(false);
      setEditingMovie(null);
      fetchMovies();
      setNewMovie({
        title: '',
        tmdbId: '',
        quality: 'HD',
        downloadLinks: { '480p': '', '720p': '', '1080p': '' },
        screenshots: ['', '', '']
      });
    } catch (error) {
      console.error('Error saving movie:', error);
    }
  };

  const handleDeleteMovie = async () => {
    if (!movieToDelete) return;
    try {
      await deleteDoc(doc(db, 'custom_movies', movieToDelete));
      fetchMovies();
      setMovieToDelete(null);
    } catch (error) {
      console.error('Error deleting movie:', error);
    }
  };

  const handleEditClick = (movie: any) => {
    setEditingMovie(movie);
    setNewMovie({
      title: movie.title,
      tmdbId: movie.tmdbId,
      quality: movie.quality || 'HD',
      downloadLinks: movie.downloadLinks || { '480p': '', '720p': '', '1080p': '' },
      screenshots: movie.screenshots || ['', '', '']
    });
    setShowAddModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (passwordPrompt) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="min-h-[80vh] flex flex-col items-center justify-center p-4">
          <Shield className="w-16 h-16 text-emerald-500 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-6">Admin Access</h2>
          <form onSubmit={handlePasswordSubmit} className="w-full max-w-sm">
            <input
              type="password"
              placeholder="Enter Admin Password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-2xl py-3 px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-white"
            />
            {passwordError && <p className="text-red-500 text-sm mb-4">{passwordError}</p>}
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-2xl font-bold transition-all mb-4">
              Unlock Dashboard
            </button>
            <Link to="/" className="block text-center text-zinc-500 hover:text-emerald-500 transition-colors">
              Back to Home
            </Link>
          </form>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="min-h-[80vh] flex flex-col items-center justify-center p-4">
          <Shield className="w-16 h-16 text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-zinc-500 mb-6">You do not have administrative privileges.</p>
          <Link to="/" className="bg-zinc-800 hover:bg-zinc-700 transition-colors text-white px-8 py-2 rounded-full font-bold">
            Back to Home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
              <Shield className="w-8 h-8 text-emerald-500" />
              Admin Dashboard
            </h1>
            <p className="text-zinc-500 mt-2">Manage custom movie entries and download links.</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setShowAdminModal(true)}
              className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-3 rounded-full font-bold transition-all border border-white/5"
            >
              <UserPlus className="w-5 h-5" />
              Manage Admins
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full font-bold transition-all shadow-lg shadow-emerald-600/20"
            >
              <Plus className="w-5 h-5" />
              Add New Movie
            </button>
          </div>
        </div>

        <div className="grid gap-6">
          {movies.length === 0 ? (
            <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12 text-center">
              <p className="text-zinc-500">No custom movies added yet.</p>
            </div>
          ) : (
            movies.map((movie) => (
              <div key={movie.id} className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-24 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-600">
                    <ExternalLink className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{movie.title}</h3>
                    <p className="text-xs text-zinc-500">TMDB ID: {movie.tmdbId} • Quality: {movie.quality}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => handleEditClick(movie)}
                    className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-all"
                  >
                    <Edit2 className="w-4 h-4 text-zinc-400" />
                  </button>
                  <button 
                    onClick={() => {
                      setMovieToDelete(movie.id);
                      setShowConfirmDelete(true);
                    }}
                    className="p-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Add Movie Modal */}
      <Modal 
        isOpen={showAddModal} 
        onClose={() => {
          setShowAddModal(false);
          setEditingMovie(null);
        }}
        title={editingMovie ? 'Edit Custom Movie' : 'Add Custom Movie'}
      >
        <form onSubmit={handleAddMovie} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Movie Title</label>
              <input
                type="text"
                required
                value={newMovie.title}
                onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">TMDB ID</label>
              <input
                type="text"
                required
                value={newMovie.tmdbId}
                onChange={(e) => setNewMovie({ ...newMovie, tmdbId: e.target.value })}
                className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Quality Badge</label>
            <select
              value={newMovie.quality}
              onChange={(e) => setNewMovie({ ...newMovie, quality: e.target.value })}
              className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              <option value="HD">HD</option>
              <option value="4K UHD">4K UHD</option>
              <option value="1080p">1080p</option>
              <option value="720p">720p</option>
              <option value="CAM">CAM</option>
            </select>
          </div>

          <div>
            <h3 className="text-sm font-bold text-zinc-400 mb-4 uppercase tracking-widest">Download Links</h3>
            <div className="space-y-4">
              {['480p', '720p', '1080p'].map((q) => (
                <div key={q}>
                  <label className="block text-xs font-bold text-zinc-500 mb-2">{q} Link</label>
                  <input
                    type="url"
                    value={(newMovie.downloadLinks as any)[q]}
                    onChange={(e) => setNewMovie({
                      ...newMovie,
                      downloadLinks: { ...newMovie.downloadLinks, [q]: e.target.value }
                    })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    placeholder={`https://example.com/download/${q}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-zinc-400 mb-4 uppercase tracking-widest">Screenshots (Image URLs)</h3>
            <div className="space-y-4">
              {newMovie.screenshots.map((url, index) => (
                <div key={index}>
                  <label className="block text-xs font-bold text-zinc-500 mb-2">Screenshot {index + 1}</label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => {
                      const newScreenshots = [...newMovie.screenshots];
                      newScreenshots[index] = e.target.value;
                      setNewMovie({ ...newMovie, screenshots: newScreenshots });
                    }}
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    placeholder="https://example.com/screenshot.jpg"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-emerald-600/20"
          >
            {editingMovie ? 'Update Movie Entry' : 'Save Movie Entry'}
          </button>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showConfirmDelete}
        onClose={() => {
          setShowConfirmDelete(false);
          setMovieToDelete(null);
        }}
        onConfirm={handleDeleteMovie}
        title="Delete Movie Entry"
        message="Are you sure you want to delete this movie entry? This action cannot be undone."
      />

      <Modal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        title="Manage Administrators"
      >
        <div className="space-y-8">
          <form onSubmit={handleAddAdmin} className="flex gap-4">
            <input
              type="text"
              required
              placeholder="Enter User UID"
              value={newAdminId}
              onChange={(e) => setNewAdminId(e.target.value)}
              className="flex-1 bg-zinc-950 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold transition-all"
            >
              Add Admin
            </button>
          </form>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Current Admins</h3>
            <div className="grid gap-3">
              {admins.map((admin) => (
                <div key={admin.id} className="bg-zinc-950 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-sm text-zinc-300">{admin.id}</p>
                    <p className="text-xs text-zinc-600">Added: {admin.addedAt?.toDate ? admin.addedAt.toDate().toLocaleDateString() : 'N/A'}</p>
                  </div>
                  {admin.id !== auth.currentUser?.uid && (
                    <button
                      onClick={() => handleRemoveAdmin(admin.id)}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-all group"
                    >
                      <Trash2 className="w-4 h-4 text-zinc-600 group-hover:text-red-500" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Footer />
    </div>
  );
};

export default AdminDashboard;
