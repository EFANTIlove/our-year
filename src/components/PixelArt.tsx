import type { CSSProperties } from 'react';

export function PixelHeart({ className = '', color = 'currentColor' }: { className?: string; color?: string }) {
  return <svg className={className} viewBox="0 0 16 14" fill={color} aria-hidden="true" shapeRendering="crispEdges"><path d="M2 0h4v2h4V0h4v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2V8H0V2h2Z" /><path d="M2 2h4v2H2Z" fill="#fff" opacity=".3" /></svg>;
}

export function PixelStar({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <svg className={className} style={style} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges"><path d="M7 0h2v5h2v2h5v2h-5v2H9v5H7v-5H5V9H0V7h5V5h2Z" /></svg>;
}

export function Avatar({ girl = false, className = '' }: { girl?: boolean; className?: string }) {
  return <svg className={`avatar ${className}`} viewBox="0 0 28 44" aria-hidden="true" shapeRendering="crispEdges">
    <ellipse cx="14" cy="42" rx="12" ry="2" fill="#323c66" opacity=".24" />
    {girl ? <>
      <path d="M8 2h12v2h3v3h2v25h-5v-2H6v-2H4V9h2V5h2Z" fill="#5e2a12" />
      <path d="M8 4h12v2h2v8h-3V8H8V6H6v13H5V9h1V6h2Z" fill="#c05621" />
      <path d="M8 10h12v11H8v-3H6v-5h2Z" fill="#f5ceb2" />
      <path d="M8 10h12v3h-3v-2h-4v3H8Z" fill="#6f3115" />
      <path d="M9 15h2v2H9Zm8 0h2v2h-2Z" fill="#362d43" />
      <path d="M7 18h3v2H7Zm11 0h3v2h-3Z" fill="#df9ba1" />
      <path d="M12 20h4v1h-4Z" fill="#b77575" />
      <path d="M7 23h14v13H7Z" fill="#833c65" />
      <path d="M8 24h12v10H8Z" fill="#ce6d9d" />
      <path d="M8 24h5v9H8Z" fill="#e78ab4" />
      <path d="M13 26h2v2h-2Zm0 5h2v2h-2Z" fill="#f9c9be" />
      <path d="M5 24h3v10H4v-8h1Zm15 0h3v2h1v8h-4Z" fill="#b75b8d" />
      <path d="M4 32h4v3H4Zm16 0h4v3h-4Z" fill="#f5ceb2" />
      <path d="M8 35h5v6H8Zm7 0h5v6h-5Z" fill="#4b3f58" />
      <path d="M7 40h6v3H6v-2h1Zm8 0h6v1h1v2h-7Z" fill="#ede3e0" />
      <path d="M7 22h14v4H7Z" fill="#eed1d4" />
      <path className="scarf-end" d="M17 24h4v7h-4Z" fill="#f9e2de" />
      <path d="M6 42h7v1H6Zm9 0h7v1h-7Z" fill="#41384c" />
    </> : <>
      <path d="M7 3h12v2h3v3h2v11h-3v4H7v-3H4V9h1V6h2Z" fill="#352c38" />
      <path d="M7 4h12v2H9v2H6v5H5V9h1V6h1Z" fill="#785444" />
      <path d="M8 11h12v10H8v-3H6v-5h2Z" fill="#f3c9a5" />
      <path d="M8 10h12v3h-5v-2h-4v3H8Z" fill="#4c3736" />
      <path d="M9 15h2v2H9Zm8 0h2v2h-2Z" fill="#302c3a" />
      <path d="M13 20h3v1h-3Z" fill="#b5756b" />
      <path d="M7 23h14v13H7Z" fill="#263644" />
      <path d="M8 25h12v9H8Z" fill="#42586a" />
      <path d="M8 25h5v9H8Z" fill="#547081" />
      <path d="M13 25h2v10h-2Z" fill="#a2a4a0" />
      <path d="M5 24h3v10H4v-7h1Zm15 0h3v3h1v7h-4Z" fill="#344756" />
      <path d="M4 32h4v3H4Zm16 0h4v3h-4Z" fill="#f3c9a5" />
      <path d="M8 35h5v6H8Zm7 0h5v6h-5Z" fill="#4c444f" />
      <path d="M7 40h6v3H6v-2h1Zm8 0h6v1h1v2h-7Z" fill="#967f76" />
      <path d="M6 42h7v1H6Zm9 0h7v1h-7Z" fill="#302e3c" />
      <path d="M7 22h14v4H7Z" fill="#d7c8a8" />
      <path className="scarf-end" d="M8 25h4v7H8Z" fill="#eee0bb" />
    </>}
  </svg>;
}

export function Chest({ gift = false, className = '' }: { gift?: boolean; className?: string }) {
  return <svg className={`chest-art ${className}`} viewBox="0 0 72 70" aria-hidden="true" shapeRendering="crispEdges">
    <path d="M16 51h40v3h8v4h5v4h-5v4h-9v2H17v-2H8v-4H3v-4h5v-4h8Z" fill="#7784a8" />
    <path d="M17 52h37v3h9v4h4v2h-6v3H51v2H19v-2H9v-3H5v-2h5v-4h7Z" fill="#d4dbee" />
    <path d="M21 54v10m14-10v12m14-12v12M10 59h53" stroke="#a2accb" strokeWidth="1" />
    <path d="M15 56h44v5H15Z" fill="#56617e" opacity=".6" />
    {gift ? <>
      <path d="M10 26h52v33H10Z" fill="#65323f" />
      <path d="M13 29h46v27H13Z" fill="#d9556c" />
      <path d="M13 43h46v13H13Z" fill="#bf3d58" />
      <path d="M7 20h58v15H7Z" fill="#763640" />
      <path d="M10 23h52v9H10Z" fill="#ef7482" />
      <path d="M31 22h10v35H31Z" fill="#efb84d" />
      <path d="M33 22h4v35h-4Z" fill="#ffe399" />
      <path d="M18 6h16v3h4V6h16v16H18Z" fill="#986b35" />
      <path d="M21 9h10v10H21Zm20 0h10v10H41Z" fill="#f1ca64" />
      <path d="M24 12h4v4h-4Zm20 0h4v4h-4Z" fill="#c5963e" />
    </> : <>
      <path d="M13 29h46v29H13Z" fill="#59413d" />
      <path d="M16 32h40v23H16Z" fill="#ce873b" />
      <path d="M20 35h32v17H20Z" fill="#e9aa4e" />
      <path d="M20 45h32v7H20Z" fill="#c77e33" />
      <path d="M11 18h4v-5h42v5h4v17H11Z" fill="#5e443b" />
      <path d="M14 20h4v-4h36v4h4v12H14Z" fill="#f6bf59" />
      <path d="M18 17h35v4H18Z" fill="#ffe79a" />
      <path d="M16 25h40v6H16Z" fill="#d79239" />
      <path d="M20 17h5v37h-5Zm27 0h5v37h-5Z" fill="#ffdb77" />
      <path d="M31 29h11v13H31Z" fill="#775332" />
      <path d="M33 31h7v9h-7Z" fill="#ffe69b" />
      <path d="M35 33h3v4h-3Z" fill="#95703a" />
      <path d="M17 52h4v3h-4Zm35 0h4v3h-4Z" fill="#ffe7a0" />
    </>}
  </svg>;
}

export type IconName = 'sound' | 'mute' | 'expand' | 'help' | 'edit' | 'close' | 'left' | 'right' | 'lock' | 'check' | 'photo' | 'upload' | 'trash' | 'book' | 'download' | 'play' | 'pause' | 'arrow' | 'mail' | 'menu';

export function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    sound: <><path d="m11 4-5 4H3v8h3l5 4V4Z" /><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></>,
    mute: <><path d="m11 4-5 4H3v8h3l5 4V4Z" /><path d="m16 9 5 6m0-6-5 6" /></>,
    expand: <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" />,
    help: <><path d="M9.1 8a3 3 0 0 1 5.8 1c0 2-3 2-3 4" /><path d="M12 17h.01" /><circle cx="12" cy="12" r="9" /></>,
    edit: <><path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15l-1 5Z" /><path d="M13 20h8" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    left: <path d="m14 5-7 7 7 7" />,
    right: <path d="m10 5 7 7-7 7" />,
    lock: <><rect x="5" y="10" width="14" height="11" rx="1" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" /></>,
    check: <path d="m5 12 4 4L20 5" />,
    photo: <><rect x="3" y="3" width="18" height="18" rx="1" /><circle cx="8" cy="8" r="1.5" /><path d="m3 17 5-5 4 4 4-6 5 7" /></>,
    upload: <><path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6" /></>,
    trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></>,
    book: <><path d="M12 5v16m0-16C8 2 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-2-1-6-2-10 1Z" /></>,
    download: <><path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5" /></>,
    play: <path d="m8 4 12 8-12 8V4Z" fill="currentColor" strokeWidth="0" />,
    pause: <path d="M6 4h4v16H6Zm8 0h4v16h-4Z" fill="currentColor" strokeWidth="0" />,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    mail: <><rect x="2" y="4" width="20" height="16" rx="1" /><path d="m2 5 10 8L22 5" /></>,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  };
  return <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">{paths[name]}</svg>;
}