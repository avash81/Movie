import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="border-t border-white/5 py-12 mt-12 bg-black/40">
      <div className="max-w-[1440px] mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-2">
          <h3 className="text-xl font-bold text-emerald-500 mb-4 tracking-tighter">MOVIEVERSE</h3>
          <p className="text-zinc-500 max-w-md leading-relaxed">
            The ultimate destination for movie enthusiasts. Discover, track, and review your favorite films from around the world.
          </p>
        </div>
        <div>
          <h4 className="font-bold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li><Link to="/" className="hover:text-emerald-400 transition-colors">Browse Movies</Link></li>
            <li><Link to="/contact" className="hover:text-emerald-400 transition-colors">Request Movie</Link></li>
            <li><Link to="/" className="hover:text-emerald-400 transition-colors">TV Shows</Link></li>
            <li><Link to="/" className="hover:text-emerald-400 transition-colors">Top Rated</Link></li>
            <li><Link to="/" className="hover:text-emerald-400 transition-colors">Coming Soon</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Support</h4>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li><Link to="/help" className="hover:text-emerald-400 transition-colors">Help Center</Link></li>
            <li><Link to="/terms" className="hover:text-emerald-400 transition-colors">Terms of Service</Link></li>
            <li><Link to="/privacy" className="hover:text-emerald-400 transition-colors">Privacy Policy</Link></li>
            <li><Link to="/contact" className="hover:text-emerald-400 transition-colors">Contact Us</Link></li>
            <li><Link to="/dmca" className="hover:text-emerald-400 transition-colors">DMCA Policy</Link></li>
            <li><Link to="/disclaimer" className="hover:text-emerald-400 transition-colors">Disclaimer</Link></li>
            <li><a href="https://github.com/avash-work/movieverse" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1">GitHub Repo</a></li>
            <li><a href="https://t.me/movieverse" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:text-sky-300 transition-colors">Join Telegram</a></li>
          </ul>
        </div>
      </div>
      <div className="max-w-[1440px] mx-auto px-4 mt-12 pt-8 border-t border-white/5 text-center text-xs text-zinc-600">
        © 2026 MovieVerse. Powered by TMDB API.
      </div>
    </footer>
  );
};

export default Footer;
