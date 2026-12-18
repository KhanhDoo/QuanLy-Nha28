const P: Record<string, React.ReactNode> = {
  back: <path d="M15 18l-6-6 6-6" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7" /></>,
  check: <path d="M5 12l5 5L20 7" />,
  cal: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  pin: <><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  dot: <circle cx="12" cy="12" r="3" />,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></>,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></>,
  chat: <path d="M4 5h16v11H8l-4 4V5z" />,
  more: <><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  chev: <path d="M9 6l6 6-6 6" />,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  shield: <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16v4z" />,
  share: <><path d="M12 3v13" /><path d="M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></>,
  heart: <path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9z" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  image: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" /></>,
  // Tiện ích tòa nhà (trang chủ)
  cctv: <><path d="M3 7h12l2 3v4l-2 3H3z" /><circle cx="9" cy="12" r="2.5" /><path d="M17 11l4-2v6l-4-2" /></>,
  lift: <><rect x="5" y="3" width="14" height="18" rx="1.5" /><path d="M12 3v18M7.5 10L9 8l1.5 2M13.5 14l1.5 2 1.5-2" /></>,
  washer: <><rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="13" r="4.5" /><path d="M8 6.5h.01M11 6.5h5" /></>,
  rooftop: <><path d="M3 20h18M6 20v-6h12v6M4 14h16" /><path d="M8 10l4-5 4 5" /></>,
  cup: <><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9z" /><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M11 3v3M14 3v3" /></>,
  finger: <><path d="M8 11a4 4 0 0 1 8 0v2M12 11v4a10 10 0 0 1-1.5 5M16 14a14 14 0 0 1-1 5" /><path d="M5 13v-2a7 7 0 0 1 12-4.9M19 11v2" /></>,
  wifi: <><path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0" /><path d="M12 19.5h.01" /></>,
  scooter: <><circle cx="6" cy="17" r="2.5" /><circle cx="18" cy="17" r="2.5" /><path d="M8.5 17h7M15 6h2l2.5 11M6 14.5V12h6l2 5" /></>,
  fire: <path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7 10 6 12.5 6 15a6 6 0 0 0 6 6z" />,
  // Tiện ích phòng (trang phòng)
  balcony: <path d="M3 12h18M3 20h18M5 12v8M9 12v8M15 12v8M19 12v8M7 12V4h10v8" />,
  fridge: <><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M6 10h12M9 6v1.5M9 13v3" /></>,
  snow: <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9 4l3 2 3-2M9 20l3-2 3 2" />,
  stove: <><rect x="4" y="4" width="16" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><circle cx="15" cy="10" r="2" /><path d="M8 16h8" /></>,
  sink: <path d="M5 20h14M8 20V9a4 4 0 0 1 8 0v2M14 11h4" />,
  bed: <path d="M3 19V7M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-8v5M6.5 12h.01" />,
  wardrobe: <><rect x="5" y="3" width="14" height="17" rx="1" /><path d="M12 3v17M10 11v2M14 11v2" /></>,
  desk: <path d="M3 9h18M5 9v10M19 9v10M13 9v5h6" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" /></>,
  calcheck: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" /></>,
  nopet: <><circle cx="7" cy="10" r="1.5" /><circle cx="12" cy="7" r="1.5" /><circle cx="17" cy="10" r="1.5" /><path d="M12 12c-3 0-5 3-4 5s6 2 8 0-1-5-4-5zM4 4l16 16" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  okcircle: <><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></>,
};
export function Icon({ name, size = 22, fill = 'none' }: { name: keyof typeof P | string; size?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name] ?? P.dot}
    </svg>
  );
}
