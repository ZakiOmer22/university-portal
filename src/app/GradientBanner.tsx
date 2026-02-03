"use client";

import { X, Rocket, Sparkles, Zap, Users, Code2, Shield, Lock, Award } from "lucide-react";
import { useState, useEffect } from "react";

interface PortalBannerProps {
  onClose: () => void;
}

export default function PortalBanner({ onClose }: PortalBannerProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const PARTICLE_COUNT = 10;

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return Math.min(prev + 0.3, 100);
      });
    }, 30);

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div
      className={`fixed top-0 left-0 right-0 px-4 py-4 md:px-8 md:py-5 text-white font-bold text-sm md:text-base relative overflow-hidden transition-all duration-500 ease-out transform z-50 shadow-2xl ${
        isVisible 
          ? 'translate-y-0 opacity-100' 
          : '-translate-y-full opacity-0'
      }`}
      role="banner"
      aria-label="Portal welcome announcement"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 backdrop-blur-xl border-b border-white/20" />
      
      {/* Dynamic Gradient Overlay */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-transparent to-purple-500/20 animate-gradient-shift" />
      </div>

      {/* Subtle Grid Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.15)_1px,transparent_1px)] bg-[size:40px_40px] animate-grid-move" />
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
          <div
            key={i}
            className={`absolute rounded-full animate-float ${
              i % 3 === 0 ? 'w-2 h-2 bg-cyan-300/40' : 
              i % 3 === 1 ? 'w-1 h-1 bg-white/30' : 
              'w-1.5 h-1.5 bg-purple-300/30'
            }`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.2}s`,
              animationDuration: `${4 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Content Container */}
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between w-full max-w-7xl mx-auto gap-4 md:gap-6">
        {/* Left Side - Main Info */}
        <div className="flex items-center gap-4">
          {/* Animated Icon Container */}
          <div className={`relative transition-all duration-500 ${isHovered ? 'scale-105 rotate-3' : 'scale-100'}`}>
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/30 to-purple-500/30 rounded-2xl blur-xl animate-pulse-slow" />
            <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-md border border-white/25 rounded-2xl p-3 shadow-2xl">
              <Rocket className="w-6 h-6 md:w-7 md:h-7 text-white" />
              <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-yellow-300 animate-spin-slow" />
            </div>
          </div>
          
          {/* Main Info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <span className="text-lg md:text-xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                Welcome to University Portal
              </span>
              
              {/* Status Badges */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-gradient-to-r from-green-500/25 to-emerald-500/20 border border-green-400/40 rounded-full px-3 py-1 backdrop-blur-sm">
                  <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-emerald-300 rounded-full animate-ping" />
                  <span className="text-xs font-bold text-green-100 tracking-wide">SECURE</span>
                  <Lock size={12} className="text-green-200" />
                </div>
                
                <div className="flex items-center gap-1.5 bg-gradient-to-r from-blue-500/25 to-cyan-500/20 border border-blue-400/40 rounded-full px-3 py-1 backdrop-blur-sm">
                  <Award size={12} className="text-cyan-200" />
                  <span className="text-xs font-bold text-cyan-100 tracking-wide">PREMIUM</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-1">
              <div className="flex items-center gap-1 text-xs md:text-sm text-white/80">
                <Users size={14} className="text-cyan-300" />
                <span>Developed by <span className="text-amber-300 font-semibold">Zaki</span> A. Omer</span>
              </div>
              
              <div className="hidden md:block w-1 h-1 bg-white/40 rounded-full" />
              
              <div className="flex items-center gap-1 text-xs md:text-sm text-white/80">
                <Code2 size={14} className="text-purple-300" />
                <span>Powered by <span className="text-cyan-300 font-semibold">eALIF Team</span></span>
              </div>
              
              <div className="hidden md:block w-1 h-1 bg-white/40 rounded-full" />
              
              <div className="flex items-center gap-1 text-xs md:text-sm text-white/80">
                <Zap size={14} className="text-yellow-300" />
                <span>v2.4.1 • <span className="text-green-300 font-semibold">All Systems Operational</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Quick Actions & Close */}
        <div className="flex items-center gap-3">
          {/* Quick Stats */}
          <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
            <div className="text-center">
              <div className="text-lg font-bold text-white">24/7</div>
              <div className="text-xs text-white/60">Uptime</div>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <div className="text-lg font-bold text-white">99.9%</div>
              <div className="text-xs text-white/60">Reliability</div>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            aria-label="Close welcome banner"
            className="flex-shrink-0 p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/30 transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50 group"
          >
            <X 
              size={18} 
              className="text-white transition-transform duration-300 group-hover:rotate-90" 
            />
          </button>
        </div>
      </div>

      {/* Enhanced Progress Indicator */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </div>
        <div 
          className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 transition-all duration-100 ease-linear relative overflow-hidden"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shine" />
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes grid-move {
          0% {
            transform: translate(0, 0);
          }
          100% {
            transform: translate(40px, 40px);
          }
        }
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          50% {
            transform: translateY(-40px) translateX(20px) scale(1.2);
          }
          90% {
            opacity: 0;
          }
        }
        @keyframes gradient-shift {
          0%, 100% {
            transform: translateX(0%) scale(1);
          }
          50% {
            transform: translateX(-20%) scale(1.1);
          }
        }
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.05);
          }
        }
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        @keyframes shine {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-grid-move {
          animation: grid-move 25s linear infinite;
        }
        .animate-float {
          animation: float var(--duration) ease-in-out infinite;
        }
        .animate-gradient-shift {
          animation: gradient-shift 8s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 4s linear infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
        .animate-shimmer {
          animation: shimmer 2s linear infinite;
        }
        .animate-shine {
          animation: shine 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}