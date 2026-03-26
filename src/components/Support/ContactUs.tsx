import React, { useState } from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { Mail, MessageSquare, Send, MapPin, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const ContactUs = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate form submission
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
    setFormState({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pt-32 pb-24">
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
          <Mail className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4 tracking-tight">Contact Us</h1>
          <p className="text-zinc-400 text-lg">Have a question or feedback? We'd love to hear from you.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Info */}
          <div className="space-y-12">
            <div>
              <h2 className="text-3xl font-bold mb-8">Get in Touch</h2>
              <div className="space-y-8">
                <div className="flex items-start gap-6 group">
                  <div className="bg-zinc-900 p-4 rounded-2xl border border-white/5 group-hover:border-emerald-500/30 transition-all">
                    <Mail className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-1">Email Us</h4>
                    <p className="text-zinc-500">support@movieverse.com</p>
                    <p className="text-zinc-500">admin@movieverse.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-6 group">
                  <div className="bg-zinc-900 p-4 rounded-2xl border border-white/5 group-hover:border-emerald-500/30 transition-all">
                    <MessageSquare className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-1">Telegram Support</h4>
                    <p className="text-zinc-500">@MovieVerseSupport</p>
                    <p className="text-zinc-500">Join our channel for updates.</p>
                  </div>
                </div>
                <div className="flex items-start gap-6 group">
                  <div className="bg-zinc-900 p-4 rounded-2xl border border-white/5 group-hover:border-emerald-500/30 transition-all">
                    <MapPin className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-1">Our Location</h4>
                    <p className="text-zinc-500">Digital Nomad Street, Cloud City</p>
                    <p className="text-zinc-500">Web World</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-emerald-600/10 border border-emerald-500/20 p-8 rounded-3xl">
              <h4 className="text-xl font-bold mb-4 text-emerald-400">Movie Requests</h4>
              <p className="text-zinc-400 leading-relaxed">
                Looking for a specific movie? Use our Telegram channel to request movies. Our team updates the database daily based on user requests.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-zinc-900/30 border border-white/5 p-8 md:p-12 rounded-[2.5rem]">
            <h3 className="text-2xl font-bold mb-8">Send us a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Name</label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white"
                    placeholder="Your Name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Email</label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white"
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Subject</label>
                <input
                  type="text"
                  required
                  value={formState.subject}
                  onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white"
                  placeholder="What is this about?"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Message</label>
                <textarea
                  required
                  rows={6}
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none text-white"
                  placeholder="Your message here..."
                />
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-5 rounded-2xl font-bold transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 group"
              >
                <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                {submitted ? 'Message Sent!' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactUs;
