import React from 'react';

interface ThumbnailProps {
  className?: string;
}

/**
 * Course and learning category thumbnails inspired by LumiLearn / EduVista reference.
 * Crisp, modern SVG graphics representing DSA, Aptitude, AI/ML, and Interview Mastery.
 */

export const DsaThumbnail: React.FC<ThumbnailProps> = ({ className = 'w-full h-28' }) => (
  <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="280" height="140" rx="16" fill="#EAF1FF" />
    <circle cx="230" cy="40" r="60" fill="#4778F5" fillOpacity="0.12" />
    <circle cx="50" cy="110" r="40" fill="#4778F5" fillOpacity="0.08" />
    
    {/* Binary Tree Structure */}
    {/* Root */}
    <circle cx="140" cy="35" r="14" fill="#4778F5" />
    <text x="140" y="39" textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">10</text>
    
    {/* Left branch */}
    <line x1="130" y1="45" x2="95" y2="75" stroke="#4778F5" strokeWidth="2.5" />
    <circle cx="90" cy="80" r="12" fill="#60A5FA" />
    <text x="90" y="84" textAnchor="middle" fontSize="9" fontWeight="bold" fill="white">5</text>
    
    {/* Right branch */}
    <line x1="150" y1="45" x2="185" y2="75" stroke="#4778F5" strokeWidth="2.5" />
    <circle cx="190" cy="80" r="12" fill="#60A5FA" />
    <text x="190" y="84" textAnchor="middle" fontSize="9" fontWeight="bold" fill="white">15</text>
    
    {/* Leaves */}
    <line x1="82" y1="90" x2="65" y2="110" stroke="#93C5FD" strokeWidth="2" strokeDasharray="3 3" />
    <circle cx="60" cy="115" r="9" fill="#93C5FD" />
    
    <line x1="98" y1="90" x2="115" y2="110" stroke="#93C5FD" strokeWidth="2" strokeDasharray="3 3" />
    <circle cx="120" cy="115" r="9" fill="#93C5FD" />
    
    <line x1="198" y1="90" x2="215" y2="110" stroke="#93C5FD" strokeWidth="2" strokeDasharray="3 3" />
    <circle cx="220" cy="115" r="9" fill="#93C5FD" />
  </svg>
);

export const AptitudeThumbnail: React.FC<ThumbnailProps> = ({ className = 'w-full h-28' }) => (
  <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="280" height="140" rx="16" fill="#FEF3C7" />
    <circle cx="220" cy="100" r="50" fill="#F59E0B" fillOpacity="0.14" />
    <circle cx="60" cy="30" r="40" fill="#F59E0B" fillOpacity="0.08" />

    {/* Target & Compass Graphic */}
    <circle cx="140" cy="70" r="38" stroke="#F59E0B" strokeWidth="3" fill="white" />
    <circle cx="140" cy="70" r="26" stroke="#FDE68A" strokeWidth="3" />
    <circle cx="140" cy="70" r="14" fill="#F59E0B" />
    <circle cx="140" cy="70" r="4" fill="white" />

    {/* Metric arrow */}
    <path d="M140 70L165 45" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
    <polygon points="163,40 172,43 167,52" fill="#D97706" />

    {/* Formula tags */}
    <rect x="25" y="45" width="46" height="18" rx="6" fill="#FDE68A" />
    <text x="48" y="58" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">P = W/T</text>
    
    <rect x="205" y="65" width="50" height="18" rx="6" fill="#FDE68A" />
    <text x="230" y="78" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">S = D/T</text>
  </svg>
);

export const MachineLearningThumbnail: React.FC<ThumbnailProps> = ({ className = 'w-full h-28' }) => (
  <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="280" height="140" rx="16" fill="#EDE9FE" />
    <circle cx="50" cy="40" r="45" fill="#8B5CF6" fillOpacity="0.12" />
    <circle cx="230" cy="110" r="50" fill="#8B5CF6" fillOpacity="0.12" />

    {/* Neural Network layers */}
    {/* Layer 1 */}
    <circle cx="85" cy="45" r="9" fill="#8B5CF6" />
    <circle cx="85" cy="70" r="9" fill="#8B5CF6" />
    <circle cx="85" cy="95" r="9" fill="#8B5CF6" />

    {/* Layer 2 */}
    <circle cx="140" cy="35" r="10" fill="#A78BFA" />
    <circle cx="140" cy="60" r="10" fill="#A78BFA" />
    <circle cx="140" cy="85" r="10" fill="#A78BFA" />
    <circle cx="140" cy="110" r="10" fill="#A78BFA" />

    {/* Layer 3 */}
    <circle cx="195" cy="55" r="11" fill="#7C3AED" />
    <circle cx="195" cy="85" r="11" fill="#7C3AED" />

    {/* Synapse Lines */}
    <g stroke="#C4B5FD" strokeWidth="1.2" opacity="0.7">
      <line x1="85" y1="45" x2="140" y2="35" />
      <line x1="85" y1="45" x2="140" y2="60" />
      <line x1="85" y1="70" x2="140" y2="60" />
      <line x1="85" y1="70" x2="140" y2="85" />
      <line x1="85" y1="95" x2="140" y2="85" />
      <line x1="85" y1="95" x2="140" y2="110" />

      <line x1="140" y1="35" x2="195" y2="55" />
      <line x1="140" y1="60" x2="195" y2="55" />
      <line x1="140" y1="85" x2="195" y2="85" />
      <line x1="140" y1="110" x2="195" y2="85" />
    </g>
  </svg>
);

export const InterviewMasteryThumbnail: React.FC<ThumbnailProps> = ({ className = 'w-full h-28' }) => (
  <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="280" height="140" rx="16" fill="#ECFDF5" />
    <circle cx="60" cy="100" r="45" fill="#10B981" fillOpacity="0.12" />
    <circle cx="220" cy="40" r="50" fill="#10B981" fillOpacity="0.12" />

    {/* Spoken Dialog & Star Badges */}
    {/* Left Person Avatar */}
    <circle cx="95" cy="65" r="20" fill="white" stroke="#10B981" strokeWidth="2.5" />
    <circle cx="95" cy="58" r="8" fill="#10B981" />
    <path d="M83 77C83 72 88 69 95 69C102 69 107 72 107 77" fill="#10B981" />

    {/* Right AI Avatar */}
    <circle cx="185" cy="65" r="20" fill="#10B981" stroke="#059669" strokeWidth="2.5" />
    {/* Robot eye / smile */}
    <rect x="175" y="58" width="6" height="5" rx="2" fill="white" />
    <rect x="189" y="58" width="6" height="5" rx="2" fill="white" />
    <path d="M178 69C181 72 189 72 192 69" stroke="white" strokeWidth="2" strokeLinecap="round" />

    {/* Connecting Speech Wave */}
    <path d="M122 65C130 55 150 75 158 65" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />
    <circle cx="140" cy="65" r="4" fill="#059669" />

    {/* Star badge at top */}
    <polygon points="140,25 143,33 151,33 145,38 147,46 140,41 133,46 135,38 129,33 137,33" fill="#F59E0B" />
  </svg>
);

export const RobotAssistantAvatar: React.FC<{ size?: number; className?: string }> = ({ size = 64, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="40" cy="40" r="38" fill="#EAF1FF" stroke="#BFDBFE" strokeWidth="2" />
    {/* Robot Head */}
    <rect x="22" y="24" width="36" height="30" rx="10" fill="#4778F5" />
    {/* Antenna */}
    <line x1="40" y1="24" x2="40" y2="15" stroke="#4778F5" strokeWidth="3" strokeLinecap="round" />
    <circle cx="40" cy="13" r="3.5" fill="#60A5FA" />
    {/* Screen Face */}
    <rect x="27" y="30" width="26" height="18" rx="6" fill="#17233B" />
    {/* Eyes */}
    <circle cx="34" cy="38" r="3.5" fill="#60A5FA" />
    <circle cx="46" cy="38" r="3.5" fill="#60A5FA" />
    <circle cx="35" cy="37" r="1.2" fill="white" />
    <circle cx="47" cy="37" r="1.2" fill="white" />
    {/* Cute smile */}
    <path d="M37 43C38.5 44.5 41.5 44.5 43 43" stroke="#60A5FA" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
