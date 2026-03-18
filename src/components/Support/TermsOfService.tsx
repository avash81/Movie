import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { FileText, Shield, AlertCircle, Info, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const TermsOfService = () => {
  const sections = [
    {
      title: "1. Acceptance of Terms",
      content: "By accessing and using MovieVerse, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our services."
    },
    {
      title: "2. Use of Service",
      content: "MovieVerse is an informational platform that provides movie details and links to third-party content. We do not host any copyright-protected content on our servers. You are responsible for complying with the laws of your jurisdiction regarding the use of third-party links."
    },
    {
      title: "3. User Accounts",
      content: "You are responsible for maintaining the confidentiality of your account credentials. Any activity that occurs under your account is your responsibility. We reserve the right to suspend or terminate accounts that violate our terms."
    },
    {
      title: "4. Intellectual Property",
      content: "All content on MovieVerse, including logos, text, and graphics, is the property of MovieVerse or its content suppliers and is protected by intellectual property laws. You may not use our content without our express written permission."
    },
    {
      title: "5. Disclaimer of Warranties",
      content: "MovieVerse is provided 'as is' without any warranties, express or implied. We do not guarantee the accuracy, completeness, or reliability of any information on our platform."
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
          <FileText className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4 tracking-tight">Terms of Service</h1>
          <p className="text-zinc-400 text-lg">Please read our terms carefully before using our platform.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <Shield className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Safe & Secure</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">We prioritize your security and privacy in everything we do.</p>
          </div>
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <AlertCircle className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Clear Rules</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">Our terms are designed to be clear and easy to understand.</p>
          </div>
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl hover:border-emerald-500/30 transition-all group">
            <Info className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Constant Updates</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">We update our terms regularly to reflect changes in our service.</p>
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

export default TermsOfService;
