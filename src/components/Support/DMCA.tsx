import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { ShieldAlert, FileText, Scale, Info, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const DMCA = () => {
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
          <ShieldAlert className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4 tracking-tight">DMCA Policy</h1>
          <p className="text-zinc-400 text-lg">We respect intellectual property rights and respond to clear notices of alleged copyright infringement.</p>
        </motion.div>

        <div className="space-y-12">
          <div className="bg-zinc-900/30 border border-white/5 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Scale className="w-6 h-6 text-emerald-500" />
              Digital Millennium Copyright Act
            </h2>
            <p className="text-zinc-400 leading-relaxed text-lg mb-6">
              MovieVerse is an online service provider as defined in the Digital Millennium Copyright Act. We provide legal copyright owners with the ability to self-publish on the internet by uploading, storing and displaying various media utilizing our services.
            </p>
            <p className="text-zinc-400 leading-relaxed text-lg mb-6">
              We do not monitor, screen or otherwise review the media which is uploaded to our servers by users of the service. We take copyright violation very seriously and will vigorously protect the rights of legal copyright owners.
            </p>
          </div>

          <div className="bg-zinc-900/30 border border-white/5 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <FileText className="w-6 h-6 text-emerald-500" />
              Notice of Infringement
            </h2>
            <p className="text-zinc-400 leading-relaxed text-lg mb-6">
              If you are the copyright owner of content which appears on the MovieVerse website and you did not authorize the use of the content, you must notify us in writing in order for us to identify the allegedly infringing content and take action.
            </p>
            <p className="text-zinc-400 leading-relaxed text-lg mb-6">
              Your notice must include the following information:
            </p>
            <ul className="list-disc list-inside text-zinc-500 space-y-4 mb-6">
              <li>A physical or electronic signature of the copyright owner or a person authorized to act on their behalf.</li>
              <li>Identification of the copyrighted work claimed to have been infringed.</li>
              <li>Identification of the material that is claimed to be infringing or to be the subject of infringing activity.</li>
              <li>Information reasonably sufficient to permit us to contact you, such as an address, telephone number, and email address.</li>
              <li>A statement that you have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.</li>
            </ul>
          </div>

          <div className="bg-zinc-900/30 border border-white/5 p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Info className="w-6 h-6 text-emerald-500" />
              Contact for DMCA Notices
            </h2>
            <p className="text-zinc-400 leading-relaxed text-lg">
              Please send DMCA notices to: <span className="text-emerald-400 font-bold">dmca@movieverse.com</span>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default DMCA;
