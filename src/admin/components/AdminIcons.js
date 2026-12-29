import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

const STROKE_PROPS = {
  fill: 'none',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function ZapIcon({ size = 20, color = '#FFFFFF', filled = false }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"
        stroke={color}
        fill={filled ? color : 'none'}
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LockIcon({ size = 16, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke={color} {...STROKE_PROPS} />
      <Path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function MailIcon({ size = 18, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="2" y="4" width="20" height="16" rx="2" stroke={color} {...STROKE_PROPS} />
      <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function EyeIcon({ size = 18, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" stroke={color} {...STROKE_PROPS} />
      <Circle cx="12" cy="12" r="3" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function EyeOffIcon({ size = 18, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" stroke={color} {...STROKE_PROPS} />
      <Path
        d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"
        stroke={color}
        {...STROKE_PROPS}
      />
      <Path
        d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"
        stroke={color}
        {...STROKE_PROPS}
      />
      <Line x1="2" y1="2" x2="22" y2="22" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function CheckIcon({ size = 12, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polyline points="20 6 9 17 4 12" stroke={color} fill="none" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function AlertTriangleIcon({ size = 18, color = '#D97706' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"
        stroke={color}
        {...STROKE_PROPS}
      />
      <Line x1="12" y1="9" x2="12" y2="13" stroke={color} {...STROKE_PROPS} />
      <Line x1="12" y1="17" x2="12.01" y2="17" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function LayoutGridIcon({ size = 19, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="3" y="3" width="7" height="7" rx="1.2" stroke={color} {...STROKE_PROPS} />
      <Rect x="14" y="3" width="7" height="7" rx="1.2" stroke={color} {...STROKE_PROPS} />
      <Rect x="14" y="14" width="7" height="7" rx="1.2" stroke={color} {...STROKE_PROPS} />
      <Rect x="3" y="14" width="7" height="7" rx="1.2" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function ArrowLeftRightIcon({ size = 19, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M8 3 4 7l4 4" stroke={color} {...STROKE_PROPS} />
      <Path d="M4 7h16" stroke={color} {...STROKE_PROPS} />
      <Path d="m16 21 4-4-4-4" stroke={color} {...STROKE_PROPS} />
      <Path d="M20 17H4" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function GaugeIcon({ size = 19, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="m12 14 4-4" stroke={color} {...STROKE_PROPS} />
      <Path d="M3.34 19a10 10 0 1 1 17.32 0" stroke={color} {...STROKE_PROPS} />
      <Circle cx="12" cy="14" r="1.5" stroke={color} fill={color} />
    </Svg>
  );
}

export function LogOutIcon({ size = 16, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke={color} {...STROKE_PROPS} />
      <Polyline points="16 17 21 12 16 7" stroke={color} {...STROKE_PROPS} />
      <Line x1="21" y1="12" x2="9" y2="12" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function SearchIcon({ size = 16, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="11" cy="11" r="8" stroke={color} {...STROKE_PROPS} />
      <Line x1="21" y1="21" x2="16.65" y2="16.65" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function BellIcon({ size = 18, color = '#0A2463' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" stroke={color} {...STROKE_PROPS} />
      <Path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function DownloadIcon({ size = 16, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke={color} {...STROKE_PROPS} />
      <Polyline points="7 10 12 15 17 10" stroke={color} {...STROKE_PROPS} />
      <Line x1="12" y1="15" x2="12" y2="3" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function TrendingUpIcon({ size = 16, color = '#0047AB' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polyline points="22 7 13.5 15.5 8.5 10.5 2 17" stroke={color} {...STROKE_PROPS} />
      <Polyline points="16 7 22 7 22 13" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function ClockIcon({ size = 15, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="10" stroke={color} {...STROKE_PROPS} />
      <Polyline points="12 6 12 12 16 14" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function ArrowLeftIcon({ size = 15, color = '#0047AB' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line x1="19" y1="12" x2="5" y2="12" stroke={color} {...STROKE_PROPS} />
      <Polyline points="12 19 5 12 12 5" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function GlobeIcon({ size = 14, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="10" stroke={color} {...STROKE_PROPS} />
      <Line x1="2" y1="12" x2="22" y2="12" stroke={color} {...STROKE_PROPS} />
      <Path
        d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
        stroke={color}
        {...STROKE_PROPS}
      />
    </Svg>
  );
}

export function ShieldCheckIcon({ size = 16, color = '#0047AB' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={color}
        {...STROKE_PROPS}
      />
      <Polyline points="9 12 11 14 15 10" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function HelpCircleIcon({ size = 15, color = '#0047AB' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="10" stroke={color} {...STROKE_PROPS} />
      <Path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" stroke={color} {...STROKE_PROPS} />
      <Line x1="12" y1="17" x2="12.01" y2="17" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function CloseIcon({ size = 16, color = '#64748B' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line x1="18" y1="6" x2="6" y2="18" stroke={color} {...STROKE_PROPS} />
      <Line x1="6" y1="6" x2="18" y2="18" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function ChevronDownIcon({ size = 15, color = '#0A2463' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polyline points="6 9 12 15 18 9" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function ChevronLeftIcon({ size = 15, color = '#0A2463' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polyline points="15 18 9 12 15 6" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 15, color = '#0A2463' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polyline points="9 18 15 12 9 6" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function RefreshCwIcon({ size = 15, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" stroke={color} {...STROKE_PROPS} />
      <Path d="M21 3v5h-5" stroke={color} {...STROKE_PROPS} />
      <Path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" stroke={color} {...STROKE_PROPS} />
      <Path d="M8 16H3v5" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function InfoIcon({ size = 15, color = '#0047AB' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="10" stroke={color} {...STROKE_PROPS} />
      <Line x1="12" y1="16" x2="12" y2="12" stroke={color} {...STROKE_PROPS} />
      <Line x1="12" y1="8" x2="12.01" y2="8" stroke={color} {...STROKE_PROPS} />
    </Svg>
  );
}

export function CopyIcon({ size = 14, color = '#0047AB' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke={color} {...STROKE_PROPS} />
      <Path
        d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
        stroke={color}
        {...STROKE_PROPS}
      />
    </Svg>
  );
}

