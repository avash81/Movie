import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { Shield, Lock, Eye, Database, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const PrivacyPolicy = () => {
  const sections = [
    {
      title: "1. Information We Collect",
      content: "We collect information you provide directly to us, such as when you create an account, update your profile, or contact us. This may include your name, email address, and profile picture."
    },
    {
      title: "2. How We Use Your Information",
      content: "We use your information to provide, maintain, and improve our services, communicate with you, and personalize your experience. We do not sell your personal information to third parties."
    },
    {
      title: "3. Data Security",
      content: "We take reasonable measures to protect your personal information from loss, theft, misuse, and unauthorized access. We use Firebase Authentication to secure your account data."
    },
    {
      title: "4. Cookies and Tracking",
      content: "We use cookies and similar tracking technologies to analyze trends, administer the website, and track users' movements around the site. You can control the use of cookies at the individual browser level."
    },
    {
      title: "5. Third-Party Links",
      content: "Our platform contains links to third-party websites. We are not responsible for the privacy practices or content of these third-party sites. We encourage you to read their privacy policies."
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
          <Shield className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4 tracking-tight">Privacy Policy</h1>
          <p className="text-zinc-400 text-lg">Your privacy is our top priority. Learn how we handle your data.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <Lock className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Secure Data</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">We use industry-standard encryption to protect your data.</p>
          </div>
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <Eye className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Transparent</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">We are clear about what data we collect and how we use it.</p>
          </div>
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <Database className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Minimal Data</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">We only collect the data necessary to provide our service.</p>
          </div>
        </div>

        <div className="space-y-12">
          {sections.map((section, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-zinc-900/30 border border-white/5 p-8 rounded-3xl"
            >
              <h4 className="text-2xl font-bold mb-4 text-emerald-400">{section.title}</h4>
              <p className="text-zinc-400 leading-relaxed text-lg">{section.content}</p>
            </motion.div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
