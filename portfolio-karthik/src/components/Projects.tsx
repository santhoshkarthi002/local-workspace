import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollReveal } from './ScrollReveal';
import {
  ExternalLink,
  Layers,
  ArrowRight,
  Server,
  Database,
} from 'lucide-react';
import { projectPlaceholders } from '../data/portfolio';
import type { ProjectItem } from '../types/portfolio';
import { ProjectDetailModal } from './ProjectDetailModal';

export const Projects: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  return (
    <section id="projects" className="py-24 relative border-t border-slate-800/80 bg-[#070b13]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal direction="up" distance={20} className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-cyan-400 text-xs font-semibold tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>FEATURED PROJECTS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
            Work &amp; Case Studies
          </h2>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            A selection of projects reflecting practical experience across IoT telemetry platforms, enterprise web applications, and backend API engineering.
          </p>
        </ScrollReveal>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {projectPlaceholders.map((project, idx) => (
            <ScrollReveal
              key={project.id}
              delay={idx * 0.12}
              direction="up"
              distance={26}
              className="h-full"
            >
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl glass-card glass-card-hover flex flex-col justify-between overflow-hidden group shadow-2xl h-full"
              >
              <div>
                {/* Visual Preview Graphic - Styled as macOS Window */}
                <div className="bg-gradient-to-b from-slate-950/95 via-slate-900/90 to-slate-950/90 border-b border-white/[0.08] relative flex flex-col justify-between overflow-hidden">
                  {/* Subtle Grid Background */}
                  <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />

                  {/* Window Title Bar */}
                  <div className="relative z-10 flex items-center justify-between px-3.5 py-2.5 bg-slate-950/80 border-b border-white/[0.06]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/90 shadow-[0_0_6px_rgba(244,63,94,0.6)]" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/90 shadow-[0_0_6px_rgba(245,158,11,0.6)]" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/90 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
                      <span className="text-xs font-mono text-slate-300 ml-2 tracking-tight">
                        {project.hostname || (project.previewType === 'iot' ? 'iot.fleet-telemetry.io' : project.previewType === 'fullstack' ? 'portal.enterprise-core.net' : 'api.gateway-monitor.dev')}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 uppercase shadow-sm">
                      {project.badge}
                    </span>
                  </div>

                  {/* Window Content */}
                  <div className="p-4 relative z-10 space-y-3 min-h-[145px] flex flex-col justify-between">
                    {project.previewType === 'iot' && (
                      <>
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                            Live Telemetry Feed
                          </span>
                          <span className="text-slate-400">24 Gateways Connected</span>
                        </div>

                        {/* Smooth Wave Chart */}
                        <div className="relative w-full h-11 my-0.5 overflow-hidden">
                          <svg viewBox="0 0 320 60" preserveAspectRatio="none" className="w-full h-full">
                            <defs>
                              <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.38" />
                                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M 0 36 C 40 38, 70 12, 130 14 C 190 16, 230 50, 280 18 C 298 9, 310 14, 320 22 L 320 60 L 0 60 Z"
                              fill="url(#waveGradient)"
                            />
                            <path
                              d="M 0 36 C 40 38, 70 12, 130 14 C 190 16, 230 50, 280 18 C 298 9, 310 14, 320 22"
                              fill="none"
                              stroke="#22d3ee"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1 border-t border-slate-800/40">
                          <span>Rate: <strong className="text-slate-200 font-semibold">10k pts/sec</strong></span>
                          <span>Stream: <strong className="text-cyan-400 font-semibold">WebSocket</strong></span>
                          <span>Latency: <strong className="text-emerald-400 font-semibold">14ms</strong></span>
                        </div>
                      </>
                    )}

                    {project.previewType === 'fullstack' && (
                      <>
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="flex items-center gap-1.5 text-cyan-300 font-semibold">
                            <Database className="w-3.5 h-3.5 text-cyan-400" />
                            Operations Console
                          </span>
                          <span className="text-slate-400">PostgreSQL</span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 font-mono text-xs space-y-1.5 shadow-inner">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">user.role</span>
                            <span className="px-2 py-0.5 rounded bg-blue-950/80 text-blue-300 border border-blue-800/60 text-[11px] font-semibold">
                              admin:write
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">query.exec</span>
                            <span className="text-emerald-400 font-semibold">18.4ms (Indexed)</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">records</span>
                            <span className="text-slate-200 font-semibold">1,420 Active Rows</span>
                          </div>
                        </div>
                      </>
                    )}

                    {project.previewType === 'api' && (
                      <>
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="flex items-center gap-1.5 text-cyan-300 font-semibold">
                            <Server className="w-3.5 h-3.5 text-cyan-400" />
                            API Gateway
                          </span>
                          <span className="text-slate-400">REST / JWT</span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 font-mono text-xs space-y-1.5 shadow-inner">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-300">GET /api/v1/health</span>
                            <span className="text-emerald-400 font-semibold">200 OK · 12ms</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-300">POST /api/v1/auth</span>
                            <span className="text-emerald-400 font-semibold">200 OK · 24ms</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Rate Limiter</span>
                            <span className="text-emerald-400 font-semibold">1,200 req/min</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-4">
                  <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                    {project.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed min-h-[44px]">
                    {project.summary || project.solutionOverview}
                  </p>

                  {/* Tech stack badges */}
                  <div className="pt-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Technologies</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.04] text-slate-200 border border-white/[0.08] hover:border-white/20 transition-colors"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 4 && (
                        <span className="px-2 py-1 rounded-lg text-xs font-medium bg-white/[0.02] text-slate-400 border border-white/[0.06]">
                          +{project.technologies.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-6 pt-0 border-t border-white/[0.08] mt-4 flex items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedProject(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-white transition-colors cursor-pointer group-hover:translate-x-0.5"
                >
                  <span>View Details &amp; Architecture</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-2">
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                      title="GitHub Repository"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : project.liveDemoUrl ? (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl text-cyan-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                      title="Live Demo"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.08]">
                      Client Project
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </ScrollReveal>
        ))}
        </div>
      </div>

      {/* Deep-Dive Project Modal */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};
