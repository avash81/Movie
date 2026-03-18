import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { HelpCircle, MessageSquare, Shield, FileText, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const HelpCenter = () => {
  const faqs = [
    {
      question: "How do I download movies?",
      answer: "To download a movie, navigate to the movie's detail page. Scroll down to the 'Download Links' section, choose your preferred quality (480p, 720p, or 1080p), and click the link. You will be redirected to the download server."
    },
    {
      question: "Are the movies free to watch?",
      answer: "MovieVerse is a platform that provides information and links to third-party services. We do not host any content ourselves. Access to third-party links is subject to their own terms."
    },
    {
      question: "How can I request a movie?",
      answer: "You can request a movie by contacting us through our 'Contact Us' page or by joining our Telegram channel for the latest updates and requests."
    },
    {
      question: "Is my data secure?",
      answer: "Yes, we take your privacy seriously. We use Firebase Authentication to secure your account and do not share your personal information with third parties."
    }
  ];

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
          <HelpCircle className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4 tracking-tight">Help Center</h1>
          <p className="text-zinc-400 text-lg">Everything you need to know about using MovieVerse.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <MessageSquare className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Community Support</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">Join our community on Telegram to get instant help from other users and our staff.</p>
          </div>
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <Shield className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Account Security</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">Learn how to keep your account safe and manage your privacy settings effectively.</p>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
            <FileText className="w-6 h-6 text-emerald-500" />
            Frequently Asked Questions
          </h2>
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-zinc-900/30 border border-white/5 p-6 rounded-2xl"
            >
              <h4 className="text-lg font-bold mb-2 text-emerald-400">{faq.question}</h4>
              <p className="text-zinc-400 leading-relaxed">{faq.answer}</p>
            </motion.div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HelpCenter;
