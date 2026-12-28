import React from 'react';

/** Moving ribbon behind the welcome and sign-in pages, tinted to Sunny's purple-pink. */
export const RibbonBackground: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#12051F]">
    <video className="h-full w-full object-cover motion-reduce:hidden" src="/sunny-ribbon.mp4" autoPlay muted loop playsInline />
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(56,26,96,.55), rgba(26,10,46,.5) 50%, rgba(18,5,31,.7)), radial-gradient(circle at 90% 0%, rgba(232,121,249,.22), transparent 50%)' }} />
  </div>
);
