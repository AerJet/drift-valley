import type { SVGProps } from 'react';

export type IconName =
  | 'timer'
  | 'list'
  | 'leaf'
  | 'radio'
  | 'shirt'
  | 'home'
  | 'map'
  | 'chat'
  | 'eye'
  | 'play'
  | 'pause'
  | 'reset'
  | 'plus'
  | 'check'
  | 'star'
  | 'sparkle'
  | 'users'
  | 'lock'
  | 'volume'
  | 'chevron'
  | 'sun'
  | 'moon'
  | 'rain'
  | 'fish'
  | 'book'
  | 'wifi'
  | 'wifiOff'
  | 'shrine'
  | 'trash'
  | 'arrow'
  | 'logout';

const paths: Record<IconName, JSX.Element> = {
  timer: (
    <>
      <circle cx="8" cy="9" r="5.4" />
      <path d="M8 6.2V9l1.9 1.2M5.8 1.6h4.4M8 1.6v1.4" />
    </>
  ),
  list: (
    <>
      <path d="M3 4.5h10M3 8h10M3 11.5h6.5" />
      <circle cx="1.6" cy="4.5" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="1.6" cy="8" r="0.7" fill="currentColor" stroke="none" />
    </>
  ),
  leaf: (
    <>
      <path d="M13 2.4C7.6 2.2 3.4 4.6 3.2 9.1c-.1 2 .9 3.4 2.3 4.2C9.7 11.9 12.4 8 13 2.4Z" />
      <path d="M3.6 13.4c1-3.4 3.2-6.2 6.2-8.2" />
    </>
  ),
  radio: (
    <>
      <rect x="1.6" y="5" width="12.8" height="8.4" rx="1.6" />
      <path d="M4.2 5V2.6M10.4 7.6h2.4" />
      <circle cx="5.4" cy="9.2" r="1.9" />
    </>
  ),
  shirt: (
    <>
      <path d="M5.4 2.6 2.2 4.2l1.1 3 1.3-.5v5.7h6.8V6.7l1.3.5 1.1-3-3.2-1.6a1.9 1.9 0 0 1-3.4 0Z" />
    </>
  ),
  home: (
    <>
      <path d="M2.2 7.4 8 2.4l5.8 5" />
      <path d="M3.6 6.9v6.3h8.8V6.9" />
      <path d="M6.6 13.2V9.6h2.8v3.6" />
    </>
  ),
  map: (
    <>
      <path d="M1.8 3.6 5.8 2.2l4.4 1.6 4-1.5v10.5l-4 1.5-4.4-1.6-4 1.4Z" />
      <path d="M5.8 2.2v10.4M10.2 3.8v10.4" />
    </>
  ),
  chat: (
    <>
      <path d="M2.2 3.4h11.6v7.2H7.4L4 13.4v-2.8H2.2Z" />
      <path d="M5 6.4h6M5 8.4h3.6" />
    </>
  ),
  eye: (
    <>
      <path d="M1.4 8S3.8 3.6 8 3.6 14.6 8 14.6 8 12.2 12.4 8 12.4 1.4 8 1.4 8Z" />
      <circle cx="8" cy="8" r="2.1" />
    </>
  ),
  play: <path d="M5 3.2 12.4 8 5 12.8Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="4.2" y="3.2" width="2.6" height="9.6" rx="0.6" fill="currentColor" stroke="none" />
      <rect x="9.2" y="3.2" width="2.6" height="9.6" rx="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  reset: (
    <>
      <path d="M3 8a5 5 0 1 0 1.7-3.8" />
      <path d="M2.6 2.4v3.2h3.2" />
    </>
  ),
  plus: <path d="M8 3v10M3 8h10" />,
  check: <path d="M2.6 8.4 6.2 12l7-8" />,
  star: <path d="M8 1.8l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.5l-3.9 2.1.9-4.3-3.2-3 4.3-.5Z" />,
  sparkle: (
    <>
      <path d="M6 1.8 7.1 5 10.2 6 7.1 7.1 6 10.2 4.9 7.1 1.8 6 4.9 5Z" />
      <path d="M11.8 8.4 12.5 10.4 14.2 11 12.5 11.6 11.8 13.6 11.1 11.6 9.4 11 11.1 10.4Z" />
    </>
  ),
  users: (
    <>
      <circle cx="6" cy="5.6" r="2.2" />
      <path d="M2.2 12.6c0-2 1.7-3.4 3.8-3.4s3.8 1.4 3.8 3.4" />
      <path d="M10.6 4.1a2.1 2.1 0 0 1 0 4M11.4 9.6c1.5.3 2.5 1.4 2.5 3" />
    </>
  ),
  lock: (
    <>
      <rect x="3.2" y="6.8" width="9.6" height="6.6" rx="1.4" />
      <path d="M5.6 6.8V5.2a2.4 2.4 0 0 1 4.8 0v1.6" />
    </>
  ),
  volume: (
    <>
      <path d="M3 6h2.2L9 3.4v9.2L5.2 10H3Z" />
      <path d="M11.4 5.6a3.4 3.4 0 0 1 0 4.8" />
    </>
  ),
  chevron: <path d="M4 6.2 8 10l4-3.8" />,
  sun: (
    <>
      <circle cx="8" cy="8" r="3.2" />
      <path d="M8 1.4v1.6M8 13v1.6M1.4 8h1.6M13 8h1.6M3.3 3.3l1.1 1.1M11.6 11.6l1.1 1.1M12.7 3.3l-1.1 1.1M4.4 11.6l-1.1 1.1" />
    </>
  ),
  moon: <path d="M12.4 9.8A5.2 5.2 0 0 1 6.2 3.6a5.6 5.6 0 1 0 6.2 6.2Z" />,
  rain: (
    <>
      <path d="M3.4 7.6a2.8 2.8 0 0 1 .5-5.5 3.7 3.7 0 0 1 7-.3 2.7 2.7 0 0 1 .2 5.4H3.4Z" />
      <path d="M5 10.4 4.4 12.6M8 10.4l-.6 2.2M11 10.4l-.6 2.2" />
    </>
  ),
  fish: (
    <>
      <path d="M13 8c-1.6 2.4-3.6 3.6-6 3.6S3 10.4 1.6 8C3 5.6 4.6 4.4 7 4.4s4.4 1.2 6 3.6Z" />
      <path d="M13 8l1.8-2.6M13 8l1.8 2.6" />
      <circle cx="5.4" cy="7.4" r="0.7" fill="currentColor" stroke="none" />
    </>
  ),
  book: (
    <>
      <path d="M2.4 3.2c1.8-.8 3.6-.6 5.6.4 2-1 3.8-1.2 5.6-.4v8.4c-1.8-.8-3.6-.6-5.6.4-2-1-3.8-1.2-5.6-.4Z" />
      <path d="M8 3.6v8.4" />
    </>
  ),
  wifi: (
    <>
      <path d="M1.8 5.6a9 9 0 0 1 12.4 0M4.2 8.2a5.6 5.6 0 0 1 7.6 0M6.6 10.8a2.2 2.2 0 0 1 2.8 0" />
      <circle cx="8" cy="12.8" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  wifiOff: (
    <>
      <path d="M1.8 5.6a9 9 0 0 1 4.2-2M10.6 4.2a9 9 0 0 1 3.6 1.4M4.2 8.2a5.6 5.6 0 0 1 2.6-1M11.2 8.6a5.6 5.6 0 0 0-1.2-.7M6.6 10.8a2.2 2.2 0 0 1 2.8 0" />
      <path d="M2.4 2.4l11.2 11.2" />
    </>
  ),
  shrine: (
    <>
      <path d="M2.2 4.4h11.6M3.6 7h8.8" />
      <path d="M4.6 4.4v8.2M11.4 4.4v8.2M2.8 12.6h10.4" />
      <circle cx="8" cy="8.4" r="1.6" />
    </>
  ),
  trash: (
    <>
      <path d="M3.4 4.8h9.2M6 4.8V3.2h4v1.6" />
      <path d="M4.8 4.8l.6 8h5.2l.6-8" />
      <path d="M7 7v3.4M9 7v3.4" />
    </>
  ),
  arrow: <path d="M3 8h10M9.4 4.4 13 8l-3.6 3.6" />,
  logout: (
    <>
      <path d="M6.5 2.5H4A1.5 1.5 0 0 0 2.5 4v8A1.5 1.5 0 0 0 4 13.5h2.5" />
      <path d="M6.5 8h7M10.5 5l3 3-3 3" />
    </>
  ),
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 16, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
