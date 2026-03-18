import React, { useState, useEffect } from 'react';
import { Shield, Plus, Trash2, Edit2, Save, X, ExternalLink, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db, collection, addDoc, getDocs, query, where, serverTimestamp, doc, updateDoc, deleteDoc } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [movies, setMovies] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState<any>(null);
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
        // For this demo, we'll use the email from runtime context
        if (auth.currentUser.email === 'avash.work.np@gmail.com') {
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

  const handleDeleteMovie = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this movie entry?')) return;
    try {
      await deleteDoc(doc(db, 'custom_movies', id));
      fetchMovies();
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

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
        <Shield className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-zinc-500 mb-6">You do not have administrative privileges.</p>
        <button onClick={() => window.history.back()} className="bg-zinc-800 text-white px-8 py-2 rounded-full font-bold">
          Go Back
        </button>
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
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full font-bold transition-all shadow-lg shadow-emerald-600/20"
          >
            <Plus className="w-5 h-5" />
            Add New Movie
          </button>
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
                    onClick={() => handleDeleteMovie(movie.id)}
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
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-white/10 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">{editingMovie ? 'Edit Custom Movie' : 'Add Custom Movie'}</h2>
              <button 
                onClick={() => {
                  setShowAddModal(false);
                  setEditingMovie(null);
                }} 
                className="p-2 hover:bg-white/5 rounded-full transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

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
          </motion.div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default AdminDashboard;
