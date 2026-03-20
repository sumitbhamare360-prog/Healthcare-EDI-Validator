"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, UploadCloud, ShieldCheck, Bot } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden py-32 lg:py-40">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{ 
          backgroundImage: `radial-gradient(circle at 25% 25%, hsl(var(--primary)/0.1) 0%, transparent 50%), 
                            radial-gradient(circle at 75% 75%, hsl(var(--success)/0.1) 0%, transparent 50%)` 
        }} />
        <div className="absolute inset-0 animate-pulse [background:repeating-linear-gradient(-45deg,#1F2937,#1F2937_5px,transparent_5px,transparent_10px)] opacity-50" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 text-center lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-12"
        >
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black bg-gradient-to-r from-text via-primary to-success bg-clip-text text-transparent mb-6 drop-shadow-2xl">
            Parse & Validate
            <br />
            <span className="text-6xl md:text-8xl lg:text-9xl">Healthcare EDI</span>
          </h1>
          <p className="mx-auto max-w-3xl text-xl md:text-2xl text-muted font-light leading-relaxed">
            AI-powered X12 EDI parser for 837 Claims, 835 Remittance, 834 Enrollment transactions. Instant validation with intelligent error explanations.
          </p>
        </motion.div>

        <motion.div 
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <Link
            href="/upload"
            className="group inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-primary to-blue-500 px-8 py-6 text-lg font-bold text-surface shadow-2xl hover:shadow-3xl hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-primary/30 backdrop-blur-sm"
          >
            <UploadCloud className="h-6 w-6 group-hover:-translate-y-1 transition-transform duration-300" />
            Try Sample File
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
          <Link
            href="#features"
            className="inline-flex items-center gap-3 rounded-2xl border-2 border-border/50 bg-surface/50 px-8 py-6 text-lg font-semibold text-text backdrop-blur hover:bg-surface hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
          >
            Get Started Free
          </Link>
        </motion.div>

        {/* Feature Cards */}
        <motion.div 
          id="features"
          className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto pt-20"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.2, delay: 0.6 }}
        >
          <FeatureCard 
            icon={UploadCloud}
            title="Upload & Parse"
            description="Drag-drop .edi files or ZIP batches. Instant X12 parsing with HL7 loop tree visualization."
          />
          <FeatureCard 
            icon={ShieldCheck}
            title="Validate & Fix"
            description="Comprehensive HIPAA rules validation. AI-powered error detection and one-click fixes."
          />
          <FeatureCard 
            icon={Bot}
            title="AI Explanations"
            description="Context-aware AI explains every error with suggested fixes and regulatory references."
          />
        </motion.div>
      </div>
    </section>
  );
}

interface FeatureCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      className="group rounded-3xl glass p-8 cursor-pointer hover:border-primary/50 transition-all duration-300 shadow-xl border border-border/30 hover:shadow-2xl"
    >
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-blue-400/20 group-hover:from-primary/30 shadow-lg">
        <Icon className="h-10 w-10 text-primary drop-shadow-lg" />
      </div>
      <h3 className="text-2xl font-bold text-text mb-4 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-muted leading-relaxed">{description}</p>
    </motion.div>
  );
}

