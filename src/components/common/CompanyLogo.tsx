import React from 'react';

interface CompanyLogoProps {
  slug: string;
  name?: string;
  size?: number;
  className?: string;
}

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  slug,
  name,
  size = 36,
  className = ''
}) => {
  const normalized = slug.toLowerCase();

  switch (normalized) {
    case 'google':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          <svg viewBox="0 0 24 24" width={size * 0.8} height={size * 0.8}>
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
        </div>
      );

    case 'microsoft':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          <svg viewBox="0 0 24 24" width={size * 0.8} height={size * 0.8}>
            <rect x="1" y="1" width="10" height="10" fill="#F25022" />
            <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
            <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
            <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
          </svg>
        </div>
      );

    case 'amazon':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          <svg viewBox="0 0 24 24" width={size * 0.85} height={size * 0.85}>
            <path
              fill="#17233B"
              className="dark:fill-white"
              d="M13.8 11.2c-.1-.7-.4-1.3-1-1.8-.7-.5-1.6-.7-2.7-.7-1.1 0-2.1.2-3 .7s-1.5 1.2-1.7 2l2.3.4c.1-.4.4-.8.7-1.1.4-.3.9-.4 1.6-.4.7 0 1.2.2 1.6.5.3.3.5.7.5 1.2v.5c-.8 0-1.8.1-2.9.3-1.1.2-2 .5-2.6 1-.6.5-.9 1.2-.9 2 0 .9.3 1.6 1 2.2.7.5 1.5.8 2.5.8 1.1 0 2-.4 2.8-1.1v.9h2.3v-7.3h-.6zm-2.4 4.8c-.3.4-.8.7-1.4.9-.6.2-1.2.3-1.7.3-.6 0-1.1-.2-1.5-.5-.4-.3-.6-.8-.6-1.4 0-.6.3-1.1.8-1.4.5-.3 1.3-.5 2.4-.6.7 0 1.4.1 2 .2v2.5z"
            />
            {/* Amazon Smile Curve */}
            <path
              fill="#FF9900"
              d="M21.5 18.5c-4.3 3.2-10.4 4.2-15.6 2.3-.6-.2-.1-.9.4-.8 4.8 1.7 10.4.8 14.3-2.1.5-.4 1.3.2.9.6z"
            />
            <path
              fill="#FF9900"
              d="M22.8 16.8c-.3-.5-2.2-.2-3.3.1-.3.1-.4-.2-.1-.4 1.5-1.1 3.9-.8 4.2-.3.4.5-.1 2.9-1.6 4-.3.2-.5.1-.3-.2.5-.9 1.4-2.7 1.1-3.2z"
            />
          </svg>
        </div>
      );

    case 'tcs':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          {/* Official Tata Brand Hexagonal Shield / Logo Mark */}
          <svg viewBox="0 0 32 32" width={size * 0.9} height={size * 0.9}>
            <rect width="32" height="32" rx="8" fill="#004B87" />
            <path
              d="M8 11H24M16 11V23"
              stroke="white"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M11 17H21"
              stroke="#60A5FA"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'infosys':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          {/* Official Infosys Blue Block Mark */}
          <svg viewBox="0 0 32 32" width={size * 0.9} height={size * 0.9}>
            <rect width="32" height="32" rx="8" fill="#007CC3" />
            <path
              d="M8 12C8 9.8 9.8 8 12 8H20C22.2 8 24 9.8 24 12V20C24 22.2 22.2 24 20 24H12C9.8 24 8 22.2 8 20V12Z"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
            />
            <text
              x="16"
              y="20"
              textAnchor="middle"
              fill="white"
              fontSize="11"
              fontWeight="900"
              fontFamily="sans-serif"
              letterSpacing="0.5"
            >
              infy
            </text>
          </svg>
        </div>
      );

    case 'accenture':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          <svg viewBox="0 0 32 32" width={size * 0.85} height={size * 0.85}>
            <rect width="32" height="32" rx="8" fill="#A100FF" />
            {/* Greater-than accenture mark */}
            <path
              d="M12 9L21 16L12 23"
              stroke="white"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    case 'deloitte':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          <svg viewBox="0 0 32 32" width={size * 0.85} height={size * 0.85}>
            <rect width="32" height="32" rx="8" fill="#17233B" />
            <text
              x="13"
              y="21"
              textAnchor="middle"
              fill="white"
              fontSize="15"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              D
            </text>
            <circle cx="21" cy="20" r="2.5" fill="#86BC25" />
          </svg>
        </div>
      );

    case 'zoho':
      return (
        <div style={{ width: size, height: size }} className={`flex items-center justify-center shrink-0 ${className}`}>
          <svg viewBox="0 0 32 32" width={size * 0.9} height={size * 0.9}>
            {/* Zoho 4-color blocks */}
            <rect x="6" y="6" width="9" height="9" rx="2.5" fill="#E42528" />
            <rect x="17" y="6" width="9" height="9" rx="2.5" fill="#2266AA" />
            <rect x="6" y="17" width="9" height="9" rx="2.5" fill="#2E9944" />
            <rect x="17" y="17" width="9" height="9" rx="2.5" fill="#F8B124" />
          </svg>
        </div>
      );

    default:
      return (
        <div
          style={{ width: size, height: size }}
          className={`rounded-xl bg-[#EAF1FF] text-[#4778F5] flex items-center justify-center font-bold text-xs ${className}`}
        >
          {name ? name.slice(0, 2).toUpperCase() : slug.slice(0, 2).toUpperCase()}
        </div>
      );
  }
};
