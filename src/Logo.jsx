const Logo = ({ size = 40 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: "#dc3545", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "#7a0000", stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="50" fill="url(#grad1)" />
      <rect x="35" y="60" width="170" height="120" rx="15" fill="none" stroke="#ffffff" strokeWidth="12" />
      <line x1="60" y1="60" x2="60" y2="180" stroke="#ffffff" strokeWidth="8" strokeDasharray="12 12" />
      <line x1="180" y1="60" x2="180" y2="180" stroke="#ffffff" strokeWidth="8" strokeDasharray="12 12" />
      <polygon points="95,95 95,145 135,120" fill="#ffffff" />
    </svg>
  );
};

export default Logo;