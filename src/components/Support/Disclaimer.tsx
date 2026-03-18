import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { AlertTriangle, Info, Shield, Scale, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const Disclaimer = () => {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-32 pb-24">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <AlertTriangle className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4 tracking-tight">Disclaimer</h1>
          <p className="text-zinc-400 text-lg">Important information regarding the content and use of MovieVerse.</p>
        </motion.div>

        <div className="space-y-12">
          <div className="bg-zinc-900/30 border border-white/5 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Info className="w-6 h-6 text-emerald-500" />
              General Information
            </h2>
            <p className="text-zinc-400 leading-relaxed text-lg">
              The content provided on MovieVerse is for informational and educational purposes only. All movie details, posters, and trailers are sourced from third-party APIs like TMDB. We do not guarantee the accuracy or reliability of this information.
            </p>
          </div>

          <div className="bg-zinc-900/30 border border-white/5 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Shield className="w-6 h-6 text-emerald-500" />
              No Hosting of Content
            </h2>
            <p className="text-zinc-400 leading-relaxed text-lg">
              MovieVerse does not host, store, or upload any video files, movies, or media content on its servers. We only provide links to content that is already available on the internet. We have no control over the content hosted on third-party websites.
            </p>
          </div>

          <div className="bg-zinc-900/30 border border-white/5 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Scale className="w-6 h-6 text-emerald-500" />
              Legal Compliance
            </h2>
            <p className="text-zinc-400 leading-relaxed text-lg">
              Users are responsible for ensuring that their use of our platform and any third-party links complies with the laws of their respective countries. MovieVerse shall not be held liable for any legal consequences arising from the use of our platform.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Disclaimer;
