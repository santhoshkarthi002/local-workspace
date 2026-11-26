import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  FileDown,
  Layers,
  Mail,
  MapPin
} from 'lucide-react';
import React from 'react';
import { personalInfo } from '../data/portfolio';

interface HeroProps {
  onOpenResumeModal: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenResumeModal }) => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const topOffset = 80;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - topOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section id="hero" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Background radial gradients for subtle tech atmosphere */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-gradient-to-tr from-sky-600/15 via-cyan-600/10 to-blue-600/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-10 right-10 w-96 h-96 bg-cyan-500/5 blur-[100px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Personal Brand & Elevator Pitch */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/60 border border-white/[0.1] text-xs font-semibold backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
              <span className="text-transparent bg-clip-text text-theme-gradient uppercase tracking-wider text-[11px] font-bold">
                {personalInfo.eyebrow}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-bold text-white tracking-tight leading-[1.12]">
              Building scalable web experiences with{' '}
              <span className="text-transparent bg-clip-text text-theme-gradient">
                clean, thoughtful code.
              </span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl">
              {personalInfo.description}
            </p>

            {/* Location & Experience Note */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400 pt-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/40 border border-white/[0.06] backdrop-blur-sm">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>{personalInfo.location}</span>
              </div>
              <div className="hidden sm:block text-slate-700">•</div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/40 border border-white/[0.06] backdrop-blur-sm">
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                <span>{personalInfo.experienceYears} Experience</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button
                onClick={() => scrollToSection('projects')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl btn-theme-gradient text-white font-medium text-sm transition-all duration-200 active:scale-98 cursor-pointer"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => scrollToSection('contact')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 text-slate-200 hover:text-white border border-white/[0.1] hover:border-cyan-400/40 backdrop-blur-md font-medium text-sm transition-all duration-200 active:scale-98 cursor-pointer shadow-md"
              >
                <Mail className="w-4 h-4 text-cyan-400" />
                <span>Get In Touch</span>
              </button>

              <button
                onClick={onOpenResumeModal}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900/40 hover:bg-slate-800/70 text-slate-300 hover:text-white border border-white/[0.08] hover:border-blue-400/40 backdrop-blur-md font-medium text-sm transition-all duration-200 cursor-pointer shadow-sm"
              >
                <FileDown className="w-4 h-4 text-blue-400" />
                <span>Download Resume</span>
              </button>
            </div>

            {/* Compact Tech Stack Bar */}
            <div className="pt-6 border-t border-white/[0.08]">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Core Engineering Stack</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {personalInfo.heroTechStack.map((tech) => (
                  <span
                    key={tech.name}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/50 backdrop-blur-md border border-white/[0.08] text-slate-300 text-xs font-medium hover:border-cyan-400/50 hover:text-white hover:bg-white/[0.05] transition-all shadow-sm"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        tech.category === 'frontend'
                          ? 'bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.8)]'
                          : tech.category === 'backend'
                          ? 'bg-blue-400 shadow-[0_0_6px_rgba(59,130,246,0.8)]'
                          : 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
                      }`}
                    />
                    {tech.name}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive Profile Portrait Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-md lg:max-w-none group">
              {/* Subtle ambient multi-color glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-cyan-500/30 via-blue-600/30 to-sky-500/30 rounded-3xl blur-2xl opacity-60 group-hover:opacity-85 transition duration-700 pointer-events-none" />

              {/* Decorative Frame */}
              <div>
                {/* Image Container with rounded corners */}
                <div className="">
                  {/* Subtle ambient light halo behind portrait */}
                  <div className="absolute top-10 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-cyan-500/15 blur-[60px] pointer-events-none" />
                  <img
                    src={personalInfo.photo || '/profile-transparent.png'}
                    alt={personalInfo.name}
                    className="w-full h-full object-cover object-[center_12%] group-hover:scale-105 transition-transform duration-700 ease-out relative z-10"
                  />
                </div>
              </div>
              {/* Subtle Architecture Footnote */}
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 font-mono px-2">
                <div className="absolute bottom-3.5 left-3.5 right-3.5 p-3.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/10 shadow-lg flex items-center justify-between z-20">
                    <div>
                      <div className="text-white font-bold text-base tracking-tight leading-snug">
                        {personalInfo.name}
                      </div>
                      <div className="text-xs text-cyan-400 font-medium">
                        {personalInfo.role}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-[11px] font-mono px-2.5 py-1 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-medium">
                        Full Stack
                      </span>
                    </div>
                  </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
