const CaravelIcon = ({ size = 24, color = "currentColor", className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Dolphin */}
      <path
        d="M3 16c0-1 .5-2 1.5-2.5 1-.5 2-0.5 2.5 0C7.5 14 8 15 8 16c0 .5-.2 1-.5 1.3-.3.3-.8.5-1.5.5s-1.2-.2-1.5-.5C4.2 17 3 16.5 3 16z"
        fill={color}
        opacity="0.6"
      />
      <path
        d="M4.5 15.5c.3-.2.7-.3 1-.2.3.1.5.3.5.7 0 .3-.2.5-.5.6-.3.1-.7 0-1-.2"
        stroke={color}
        strokeWidth="0.5"
        opacity="0.8"
      />
      
      {/* Ship hull */}
      <path
        d="M8 18c0-.5 1-1 3-1.5s4-1 6-1c2 0 3 .3 3.5 1 .5.7.5 1.5 0 2-.5.5-1.5.5-3.5.5s-4.5-.5-6.5-1C9 17.5 8 17.5 8 18z"
        fill={color}
        opacity="0.3"
      />
      
      {/* Main sail */}
      <path
        d="M14 6v11c0 .5.2.8.5.9M14 6c-2 0-3 2-3 5s1 6 1 6"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M14 6c1.5 0 2.5 1.5 3 3.5.5 2 .5 4.5 0 6.5-.5 2-1 3-2 3"
        fill={color}
        opacity="0.7"
      />
      
      {/* Rear sail */}
      <path
        d="M17 8v8c0 .3.2.5.5.6M17 8c1 0 1.8 1 2.2 2.5.4 1.5.3 3.5 0 5-.3 1.5-.8 2.3-1.7 2.5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M17 8c1 0 1.5 1 1.8 2.5.3 1.5.2 3.2 0 4.8-.2 1.6-.6 2.2-1.3 2.3"
        fill={color}
        opacity="0.5"
      />
      
      {/* Mast */}
      <path
        d="M14 4v14"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      
      {/* Flag */}
      <path
        d="M14 4h3l-1 1.5L17 7h-3V4z"
        fill={color}
        opacity="0.8"
      />
      
      {/* Water waves */}
      <path
        d="M2 20c1-.5 2-.5 3 0s2 .5 3 0 2-.5 3 0 2 .5 3 0 2-.5 3 0 2 .5 3 0"
        stroke={color}
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.4"
      />
    </svg>
  );
};

export default CaravelIcon;