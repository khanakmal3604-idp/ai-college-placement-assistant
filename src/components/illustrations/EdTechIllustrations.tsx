import React from 'react';

interface IllustrationProps {
  className?: string;
  size?: number;
}

/**
 * Modern SVG Vector Illustrations crafted specifically for PlaceMentor AI PRO
 * Crisp, lightweight, dark-mode aware, responsive, zero external assets required.
 */

export const HeroPlacementIllustration: React.FC<IllustrationProps> = ({ className = 'w-full h-auto max-h-72' }) => (
  <svg viewBox="0 0 540 360" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="hero-grad-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#6366F1" stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id="hero-grad-primary" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
      <linearGradient id="hero-grad-accent" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#10B981" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="hero-grad-purple" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#6D28D9" />
      </linearGradient>
      <filter id="hero-shadow" x="-10%" y="-10%" width="120%" height="130%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#0F172A" floodOpacity="0.12" />
      </filter>
    </defs>

    {/* Ambient Glow / Background blobs */}
    <circle cx="270" cy="180" r="160" fill="url(#hero-grad-bg)" />
    <circle cx="440" cy="90" r="70" fill="#60A5FA" fillOpacity="0.1" />
    <circle cx="90" cy="280" r="60" fill="#34D399" fillOpacity="0.08" />

    {/* Main Platform Card: Code & Skill Terminal */}
    <g filter="url(#hero-shadow)">
      <rect x="70" y="80" width="290" height="190" rx="16" fill="white" className="dark:fill-slate-800" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Window Controls */}
      <circle cx="92" cy="100" r="4.5" fill="#EF4444" />
      <circle cx="106" cy="100" r="4.5" fill="#F59E0B" />
      <circle cx="120" cy="100" r="4.5" fill="#10B981" />
      <line x1="70" y1="116" x2="360" y2="116" stroke="#F1F5F9" strokeWidth="1.5" />

      {/* Terminal Lines / Code snippet */}
      <rect x="92" y="132" width="70" height="8" rx="4" fill="#3B82F6" fillOpacity="0.8" />
      <rect x="170" y="132" width="90" height="8" rx="4" fill="#94A3B8" fillOpacity="0.4" />
      <rect x="108" y="150" width="130" height="7" rx="3.5" fill="#94A3B8" fillOpacity="0.3" />
      <rect x="108" y="165" width="160" height="7" rx="3.5" fill="#10B981" fillOpacity="0.6" />
      <rect x="124" y="180" width="110" height="7" rx="3.5" fill="#94A3B8" fillOpacity="0.3" />
      <rect x="92" y="198" width="80" height="7" rx="3.5" fill="#8B5CF6" fillOpacity="0.6" />

      {/* Status chip */}
      <rect x="92" y="224" width="120" height="24" rx="12" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1" />
      <circle cx="106" cy="236" r="3.5" fill="#10B981" />
      <rect x="116" y="232" width="80" height="7" rx="3.5" fill="#065F46" />
    </g>

    {/* Placement Readiness Floating Widget */}
    <g filter="url(#hero-shadow)">
      <rect x="290" y="45" width="180" height="150" rx="16" fill="white" className="dark:fill-slate-800" stroke="#E2E8F0" strokeWidth="1.5" />
      
      {/* Radial Progress Graphic */}
      <circle cx="380" cy="105" r="38" stroke="#F1F5F9" strokeWidth="8" />
      <circle cx="380" cy="105" r="38" stroke="url(#hero-grad-primary)" strokeWidth="8" strokeDasharray="238.76" strokeDashoffset="42" strokeLinecap="round" transform="rotate(-90 380 105)" />
      
      <text x="380" y="103" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1E293B" className="font-sans dark:fill-white">92%</text>
      <text x="380" y="117" textAnchor="middle" fontSize="8" fontWeight="600" fill="#64748B" className="font-sans">READINESS</text>

      <rect x="312" y="162" width="136" height="18" rx="9" fill="#EFF6FF" />
      <text x="380" y="174" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2563EB" className="font-sans">TIER-1 PLACEMENT</text>
    </g>

    {/* Floating Skill Badge 1: DSA / Algorithms */}
    <g filter="url(#hero-shadow)">
      <rect x="320" y="220" width="170" height="64" rx="14" fill="white" className="dark:fill-slate-800" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="334" y="234" width="36" height="36" rx="10" fill="url(#hero-grad-purple)" />
      {/* Code icon in badge */}
      <path d="M347 248L343 252L347 256M357 248L361 252L357 256M353 246L351 258" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <text x="380" y="249" fontSize="12" fontWeight="700" fill="#1E293B" className="font-sans dark:fill-white">Data Structures</text>
      <text x="380" y="262" fontSize="10" fontWeight="500" fill="#10B981" className="font-sans">Level 4 · Mastered</text>
    </g>

    {/* Floating Skill Badge 2: Voice Interview Coach */}
    <g filter="url(#hero-shadow)">
      <rect x="40" y="225" width="140" height="52" rx="12" fill="white" className="dark:fill-slate-800" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="64" cy="251" r="14" fill="url(#hero-grad-accent)" />
      {/* Mic icon */}
      <path d="M64 245C62.5 245 61.5 246 61.5 247.5V252C61.5 253.5 62.5 254.5 64 254.5C65.5 254.5 66.5 253.5 66.5 252V247.5C66.5 246 65.5 245 64 245Z" fill="white" />
      <path d="M59.5 250.5C59.5 253 61.5 255 64 255C66.5 255 68.5 253 68.5 250.5M64 255.5V258" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <text x="86" y="247" fontSize="11" fontWeight="700" fill="#1E293B" className="font-sans dark:fill-white">Voice AI</text>
      <text x="86" y="259" fontSize="9" fontWeight="500" fill="#64748B" className="font-sans">Active Mock</text>
    </g>

    {/* Decorative connect dots & sparkles */}
    <circle cx="282" cy="74" r="3" fill="#3B82F6" />
    <circle cx="496" cy="180" r="4" fill="#F59E0B" />
    <circle cx="50" cy="140" r="3" fill="#10B981" />
  </svg>
);

export const ResumeScanIllustration: React.FC<IllustrationProps> = ({ className = 'w-full h-auto max-h-56' }) => (
  <svg viewBox="0 0 380 260" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="resume-scan-laser" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
        <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
      </linearGradient>
      <filter id="resume-glow" x="-10%" y="-10%" width="120%" height="130%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#3B82F6" floodOpacity="0.15" />
      </filter>
    </defs>

    {/* Background page stack */}
    <rect x="75" y="35" width="190" height="195" rx="10" fill="#E2E8F0" opacity="0.6" transform="rotate(-4 75 35)" />
    
    {/* Main Resume Sheet */}
    <rect x="90" y="28" width="190" height="205" rx="10" fill="white" className="dark:fill-slate-800" stroke="#CBD5E1" strokeWidth="1.5" />

    {/* Resume Header & Avatar placeholder */}
    <circle cx="118" cy="54" r="12" fill="#3B82F6" fillOpacity="0.15" />
    <rect x="136" y="46" width="80" height="8" rx="4" fill="#1E293B" className="dark:fill-white" />
    <rect x="136" y="58" width="50" height="6" rx="3" fill="#94A3B8" />

    {/* Resume Body Lines */}
    <line x1="106" y1="78" x2="264" y2="78" stroke="#E2E8F0" strokeWidth="1" />
    <rect x="106" y="90" width="40" height="6" rx="3" fill="#2563EB" />
    <rect x="106" y="102" width="145" height="5" rx="2.5" fill="#94A3B8" fillOpacity="0.5" />
    <rect x="106" y="112" width="130" height="5" rx="2.5" fill="#94A3B8" fillOpacity="0.5" />

    <rect x="106" y="130" width="50" height="6" rx="3" fill="#2563EB" />
    <rect x="106" y="142" width="150" height="5" rx="2.5" fill="#94A3B8" fillOpacity="0.5" />
    <rect x="106" y="152" width="138" height="5" rx="2.5" fill="#94A3B8" fillOpacity="0.5" />

    {/* Skills Chips on resume */}
    <rect x="106" y="172" width="34" height="12" rx="4" fill="#EFF6FF" />
    <rect x="146" y="172" width="38" height="12" rx="4" fill="#EFF6FF" />
    <rect x="190" y="172" width="34" height="12" rx="4" fill="#ECFDF5" />

    {/* Laser Scan line */}
    <rect x="70" y="120" width="230" height="3" fill="url(#resume-scan-laser)" />
    <circle cx="185" cy="121.5" r="4" fill="#3B82F6" />

    {/* Verification Badge */}
    <g filter="url(#resume-glow)">
      <rect x="235" y="160" width="125" height="68" rx="12" fill="white" className="dark:fill-slate-800" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="260" cy="186" r="14" fill="#10B981" fillOpacity="0.15" />
      <path d="M255 186L259 190L266 182" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="282" y="184" fontSize="12" fontWeight="800" fill="#1E293B" className="font-sans dark:fill-white">ATS 94%</text>
      <text x="282" y="197" fontSize="9" fontWeight="600" fill="#10B981" className="font-sans">Passes Screener</text>
      <rect x="245" y="212" width="105" height="4" rx="2" fill="#E2E8F0" />
      <rect x="245" y="212" width="98" height="4" rx="2" fill="#10B981" />
    </g>
  </svg>
);

export const CodingArenaIllustration: React.FC<IllustrationProps> = ({ className = 'w-full h-auto max-h-56' }) => (
  <svg viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="code-grad-bar" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="code-emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#10B981" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
    </defs>

    {/* Background Code Editor Frame */}
    <rect x="30" y="30" width="340" height="200" rx="14" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
    
    {/* Editor Header */}
    <rect x="30" y="30" width="340" height="34" rx="14" fill="#1E293B" />
    <circle cx="50" cy="47" r="4.5" fill="#EF4444" />
    <circle cx="65" cy="47" r="4.5" fill="#F59E0B" />
    <circle cx="80" cy="47" r="4.5" fill="#10B981" />
    
    {/* Active Tab */}
    <rect x="105" y="37" width="96" height="22" rx="6" fill="#0F172A" />
    <text x="153" y="52" textAnchor="middle" fontSize="10" fontWeight="600" fill="#93C5FD" className="font-mono">solution.py</text>

    {/* Line Numbers & Code content */}
    <text x="48" y="90" fontSize="10" fill="#475569" className="font-mono">1</text>
    <text x="48" y="108" fontSize="10" fill="#475569" className="font-mono">2</text>
    <text x="48" y="126" fontSize="10" fill="#475569" className="font-mono">3</text>
    <text x="48" y="144" fontSize="10" fill="#475569" className="font-mono">4</text>
    <text x="48" y="162" fontSize="10" fill="#475569" className="font-mono">5</text>

    {/* Code syntax tokens */}
    <text x="70" y="90" fontSize="10" fontWeight="700" fill="#EC4899" className="font-mono">def</text>
    <text x="96" y="90" fontSize="10" fontWeight="600" fill="#60A5FA" className="font-mono">twoSum</text>
    <text x="138" y="90" fontSize="10" fill="#E2E8F0" className="font-mono">(nums, target):</text>

    <text x="86" y="108" fontSize="10" fill="#E2E8F0" className="font-mono">seen = &#123;&#125;</text>
    <text x="86" y="126" fontSize="10" fontWeight="700" fill="#EC4899" className="font-mono">for</text>
    <text x="108" y="126" fontSize="10" fill="#E2E8F0" className="font-mono">i, n</text>
    <text x="134" y="126" fontSize="10" fontWeight="700" fill="#EC4899" className="font-mono">in</text>
    <text x="150" y="126" fontSize="10" fill="#60A5FA" className="font-mono">enumerate</text>
    <text x="210" y="126" fontSize="10" fill="#E2E8F0" className="font-mono">(nums):</text>

    <text x="102" y="144" fontSize="10" fill="#E2E8F0" className="font-mono">diff = target - n</text>
    <text x="102" y="162" fontSize="10" fontWeight="700" fill="#EC4899" className="font-mono">if</text>
    <text x="116" y="162" fontSize="10" fill="#E2E8F0" className="font-mono">diff</text>
    <text x="140" y="162" fontSize="10" fontWeight="700" fill="#EC4899" className="font-mono">in</text>
    <text x="154" y="162" fontSize="10" fill="#E2E8F0" className="font-mono">seen:</text>

    {/* Passing Test Cases Overlay Banner */}
    <g filter="url(#code-grad-bar)">
      <rect x="180" y="145" width="180" height="75" rx="10" fill="white" className="dark:fill-slate-800" stroke="#10B981" strokeWidth="1.5" />
      <circle cx="204" cy="172" r="12" fill="url(#code-emerald-grad)" />
      <path d="M199 172L203 176L210 168" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="226" y="170" fontSize="12" fontWeight="800" fill="#1E293B" className="font-sans dark:fill-white">4/4 Passed</text>
      <text x="226" y="184" fontSize="9" fontWeight="600" fill="#10B981" className="font-sans">Runtime: 38ms · 0.0 MB</text>
      
      <rect x="194" y="196" width="152" height="14" rx="4" fill="#ECFDF5" />
      <text x="270" y="206" textAnchor="middle" fontSize="8" fontWeight="700" fill="#047857" className="font-sans tracking-wide">ACCEPTED BY CODE JUDGE</text>
    </g>
  </svg>
);

export const VoiceInterviewIllustration: React.FC<IllustrationProps> = ({ className = 'w-full h-auto max-h-56' }) => (
  <svg viewBox="0 0 380 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="voice-soundwave" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="50%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#EC4899" />
      </linearGradient>
    </defs>

    {/* Center AI Avatar & Sound Ring */}
    <circle cx="190" cy="95" r="54" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
    <circle cx="190" cy="95" r="42" fill="#3B82F6" fillOpacity="0.12" />
    <circle cx="190" cy="95" r="30" fill="#3B82F6" />
    
    {/* Headset / Mic Icon on Avatar */}
    <path d="M182 94C182 89.5 185.5 86 190 86C194.5 86 198 89.5 198 94V99C198 100.5 197 101.5 195.5 101.5H184.5C183 101.5 182 100.5 182 99V94Z" fill="white" />
    <path d="M180 94C180 88.5 184.5 84 190 84C195.5 84 200 88.5 200 94V99" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="180" cy="97" r="2.5" fill="white" />
    <circle cx="200" cy="97" r="2.5" fill="white" />

    {/* Sound Wave Bars */}
    <g transform="translate(110, 165)">
      <rect x="0" y="8" width="5" height="16" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="10" y="4" width="5" height="24" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="20" y="0" width="5" height="32" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="30" y="6" width="5" height="20" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="40" y="10" width="5" height="12" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="50" y="2" width="5" height="28" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="60" y="0" width="5" height="32" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="70" y="5" width="5" height="22" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="80" y="1" width="5" height="30" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="90" y="6" width="5" height="20" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="100" y="10" width="5" height="12" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="110" y="2" width="5" height="28" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="120" y="7" width="5" height="18" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="130" y="3" width="5" height="26" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="140" y="8" width="5" height="16" rx="2.5" fill="url(#voice-soundwave)" />
      <rect x="150" y="12" width="5" height="8" rx="2.5" fill="url(#voice-soundwave)" />
    </g>

    {/* Speech Bubble Left: AI Interviewer */}
    <rect x="25" y="40" width="100" height="42" rx="10" fill="white" className="dark:fill-slate-800" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="35" y="58" fontSize="10" fontWeight="700" fill="#1E293B" className="font-sans dark:fill-white">AI Interviewer</text>
    <text x="35" y="72" fontSize="8" fill="#64748B" className="font-sans">"Explain indexing..."</text>

    {/* Speech Bubble Right: Candidate */}
    <rect x="255" y="100" width="105" height="42" rx="10" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
    <text x="265" y="118" fontSize="10" fontWeight="700" fill="#1D4ED8" className="font-sans">Candidate Audio</text>
    <text x="265" y="132" fontSize="8" fill="#2563EB" className="font-sans">"B-Tree index reduces..."</text>
  </svg>
);

export const CompanyPrepIllustration: React.FC<IllustrationProps> = ({ className = 'w-full h-auto max-h-56' }) => (
  <svg viewBox="0 0 380 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Office Buildings Skyline */}
    <rect x="40" y="90" width="50" height="130" rx="6" fill="#3B82F6" fillOpacity="0.12" stroke="#93C5FD" strokeWidth="1.2" />
    <rect x="100" y="60" width="65" height="160" rx="8" fill="#6366F1" fillOpacity="0.15" stroke="#A5B4FC" strokeWidth="1.2" />
    <rect x="175" y="40" width="80" height="180" rx="8" fill="#3B82F6" fillOpacity="0.2" stroke="#60A5FA" strokeWidth="1.5" />
    <rect x="265" y="75" width="60" height="145" rx="6" fill="#10B981" fillOpacity="0.12" stroke="#6EE7B7" strokeWidth="1.2" />

    {/* Building Windows */}
    <g fill="#94A3B8" opacity="0.4">
      <rect x="190" y="60" width="10" height="8" rx="2" />
      <rect x="210" y="60" width="10" height="8" rx="2" />
      <rect x="230" y="60" width="10" height="8" rx="2" />
      <rect x="190" y="78" width="10" height="8" rx="2" />
      <rect x="210" y="78" width="10" height="8" rx="2" />
      <rect x="230" y="78" width="10" height="8" rx="2" />
      <rect x="190" y="96" width="10" height="8" rx="2" />
      <rect x="210" y="96" width="10" height="8" rx="2" />
      <rect x="230" y="96" width="10" height="8" rx="2" />
    </g>

    {/* Recruitment Pipeline Floating Card */}
    <rect x="70" y="150" width="240" height="66" rx="12" fill="white" className="dark:fill-slate-800" stroke="#CBD5E1" strokeWidth="1.5" />
    <text x="85" y="170" fontSize="11" fontWeight="800" fill="#1E293B" className="font-sans dark:fill-white">Target Recruitment Track</text>

    {/* Stage Dots */}
    <circle cx="95" cy="192" r="7" fill="#10B981" />
    <text x="95" y="195" textAnchor="middle" fontSize="8" fontWeight="800" fill="white" className="font-sans">✓</text>
    <line x1="102" y1="192" x2="148" y2="192" stroke="#10B981" strokeWidth="2" />

    <circle cx="155" cy="192" r="7" fill="#3B82F6" />
    <text x="155" y="195" textAnchor="middle" fontSize="8" fontWeight="800" fill="white" className="font-sans">2</text>
    <line x1="162" y1="192" x2="208" y2="192" stroke="#E2E8F0" strokeWidth="2" />

    <circle cx="215" cy="192" r="7" fill="#E2E8F0" />
    <text x="215" y="195" textAnchor="middle" fontSize="8" fontWeight="800" fill="#64748B" className="font-sans">3</text>
    <line x1="222" y1="192" x2="268" y2="192" stroke="#E2E8F0" strokeWidth="2" />

    <circle cx="275" cy="192" r="7" fill="#E2E8F0" />
    <text x="275" y="195" textAnchor="middle" fontSize="8" fontWeight="800" fill="#64748B" className="font-sans">4</text>
  </svg>
);

export const ProjectBuilderIllustration: React.FC<IllustrationProps> = ({ className = 'w-full h-auto max-h-56' }) => (
  <svg viewBox="0 0 380 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Blueprint grid background */}
    <rect x="30" y="30" width="320" height="180" rx="14" fill="#0284C7" fillOpacity="0.06" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 4" />

    {/* Architecture Node 1: Client Frontend */}
    <rect x="50" y="70" width="80" height="48" rx="8" fill="white" className="dark:fill-slate-800" stroke="#0284C7" strokeWidth="1.5" />
    <text x="90" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284C7" className="font-sans">React 19 SPA</text>
    <text x="90" y="104" textAnchor="middle" fontSize="8" fill="#64748B" className="font-sans">Vite + Tailwind</text>

    {/* Connection Arrow */}
    <line x1="130" y1="94" x2="160" y2="94" stroke="#0284C7" strokeWidth="2" />

    {/* Architecture Node 2: Backend API */}
    <rect x="160" y="70" width="80" height="48" rx="8" fill="white" className="dark:fill-slate-800" stroke="#6366F1" strokeWidth="1.5" />
    <text x="200" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6366F1" className="font-sans">Express API</text>
    <text x="200" y="104" textAnchor="middle" fontSize="8" fill="#64748B" className="font-sans">Node / TS Engine</text>

    {/* Connection Arrow */}
    <line x1="240" y1="94" x2="270" y2="94" stroke="#6366F1" strokeWidth="2" />

    {/* Architecture Node 3: Database / AI */}
    <rect x="270" y="70" width="70" height="48" rx="8" fill="white" className="dark:fill-slate-800" stroke="#10B981" strokeWidth="1.5" />
    <text x="305" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#10B981" className="font-sans">PostgreSQL</text>
    <text x="305" y="104" textAnchor="middle" fontSize="8" fill="#64748B" className="font-sans">& Vector DB</text>

    {/* Bottom Phase Roadmap Mini Bar */}
    <rect x="50" y="145" width="290" height="42" rx="10" fill="white" className="dark:fill-slate-800" stroke="#CBD5E1" strokeWidth="1.2" />
    <text x="65" y="163" fontSize="10" fontWeight="800" fill="#1E293B" className="font-sans dark:fill-white">10-Phase Production Roadmap</text>
    <rect x="65" y="172" width="260" height="6" rx="3" fill="#E2E8F0" />
    <rect x="65" y="172" width="180" height="6" rx="3" fill="#0284C7" />
  </svg>
);
