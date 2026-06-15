import React, { useState, useEffect, useRef } from 'react';
import { useTypewriter } from './hooks/useTypewriter';

export default function App() {
  // Mobile UI menu toggle state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Animation delay state for actions panel buttons
  const [showPillActions, setShowPillActions] = useState(false);

  // Video controller refs for timeline scrubbing calculations
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevXRef = useRef<number | null>(null);
  const targetTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);

  const typewriterText = "Glad you stopped in. Good taste tends to find us. Now, what are we building?";
  const { displayed, done } = useTypewriter(typewriterText, 38, 600);

  // Trigger Action Buttons 400ms after load independent of typewriter
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPillActions(true);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // Frame dropping prevention scrub listener loops
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const video = videoRef.current;
      if (!video || isNaN(video.duration)) return;

      if (prevXRef.current === null) {
        prevXRef.current = e.clientX;
        return;
      }

      const deltaX = e.clientX - prevXRef.current;
      prevXRef.current = e.clientX;

      const SENSITIVITY = 0.8;
      const timeOffset = (deltaX / window.innerWidth) * SENSITIVITY * video.duration;
      
      // Calculate bounded destination timestamps
      let nextTarget = targetTimeRef.current + timeOffset;
      if (nextTarget < 0) nextTarget = 0;
      if (nextTarget > video.duration) nextTarget = video.duration;
      
      targetTimeRef.current = nextTarget;

      // Safe dispatch avoiding parallel render lock blocks
      if (!isSeekingRef.current) {
        isSeekingRef.current = true;
        video.currentTime = targetTimeRef.current;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Executed upon physical finish of hardware frame seeking events
  const handleSeeked = () => {
    const video = videoRef.current;
    if (!video) return;

    // Check if delta mouse tracks moved forward during processing window
    if (Math.abs(video.currentTime - targetTimeRef.current) > 0.05) {
      video.currentTime = targetTimeRef.current;
    } else {
      isSeekingRef.current = false;
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText('hello@mainframe.co');
      alert('Email copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="relative min-h-screen text-black overflow-x-hidden">
      
      {/* 1. MOUSE-SCRUBBED FIXED VIDEO BACKDROP */}
      <video
        ref={videoRef}
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4"
        className="fixed inset-0 w-full h-full object-cover z-0 select-none pointer-events-none"
        style={{ objectPosition: '70% center' }}
        muted
        playsInline
        preload="auto"
        onSeeked={handleSeeked}
      />

      {/* 2. FIXED NAVBAR CONFIGURATION */}
      <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-5 sm:px-8 py-4 sm:py-5 bg-transparent">
        {/* Logo and Icon Container */}
        <div className="flex items-center gap-3">
          <span 
            className="text-[21px] sm:text-[26px] tracking-tight text-black select-none"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Mainframe®
          </span>
          <span className="text-[25px] sm:text-[30px] text-black select-none leading-none -mt-1 tracking-tight">
            ✳︎
          </span>
        </div>

        {/* Desktop Anchor Navigation Link Loops */}
        <div className="hidden md:flex items-center text-[23px] text-black tracking-tight">
          <a href="#labs" className="hover:opacity-60 transition-opacity">Labs</a>
          <span className="select-none">{`, `}</span>
          <a href="#studio" className="hover:opacity-60 transition-opacity">Studio</a>
          <span className="select-none">{`, `}</span>
          <a href="#openings" className="hover:opacity-60 transition-opacity">Openings</a>
          <span className="select-none">{`, `}</span>
          <a href="#shop" className="hover:opacity-60 transition-opacity">Shop</a>
        </div>

        {/* Desktop Main Call To Action */}
        <div className="hidden md:block">
          <a 
            href="#contact" 
            className="text-[23px] text-black underline underline-offset-2 hover:opacity-60 transition-opacity tracking-tight"
          >
            Get in touch
          </a>
        </div>

        {/* Mobile Interactive Hamburger Button Trigger */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden flex flex-col justify-center items-center w-6 h-6 gap-[5px] z-50 focus:outline-none"
          aria-label="Toggle Navigation Menu"
        >
          <span className={`w-6 h-[2px] bg-black transition-all duration-300 transform origin-center ${mobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
          <span className={`w-6 h-[2px] bg-black transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : 'opacity-100'}`} />
          <span className={`w-6 h-[2px] bg-black transition-all duration-300 transform origin-center ${mobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
        </button>
      </nav>

      {/* 3. MOBILE OVERLAY FULLSCREEN PANEL */}
      <div 
        className={`fixed inset-0 bg-white/95 backdrop-blur-sm z-40 md:hidden flex flex-col justify-center items-start px-8 gap-8 transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <a href="#labs" onClick={() => setMobileMenuOpen(false)} className="text-[32px] font-medium tracking-tight text-black">Labs</a>
        <a href="#studio" onClick={() => setMobileMenuOpen(false)} className="text-[32px] font-medium tracking-tight text-black">Studio</a>
        <a href="#openings" onClick={() => setMobileMenuOpen(false)} className="text-[32px] font-medium tracking-tight text-black">Openings</a>
        <a href="#shop" onClick={() => setMobileMenuOpen(false)} className="text-[32px] font-medium tracking-tight text-black">Shop</a>
        <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="text-[32px] font-medium tracking-tight text-black underline underline-offset-4">Get in touch</a>
      </div>

      {/* 4. MAIN HERO LAYOUT COMPONENT */}
      <main className="relative z-10 w-full h-screen flex flex-col justify-end pb-12 md:justify-center md:pb-0 px-5 sm:px-8 md:px-10 overflow-hidden">
        <div className="max-w-xl relative z-10">
          
          {/* Subheader Intro Label Block (Blurred Content) */}
          <div 
            className="pointer-events-none select-none mb-5 sm:mb-6 text-black tracking-tight"
            style={{
              fontSize: 'clamp(18px, 4vw, 26px)',
              lineHeight: '1.3',
              fontWeight: 400,
              filter: 'blur(4px)'
            }}
          >
            Hey there, meet A.R.I.A,<br />
            Mainframe's Adaptive Response Interface Agent
          </div>

          {/* Typewriter Output Paragraph Element */}
          <div 
            className="text-black mb-5 sm:mb-6 tracking-tight min-h-[54px]"
            style={{
              fontSize: 'clamp(18px, 4vw, 26px)',
              lineHeight: '1.35',
              fontWeight: 400
            }}
          >
            {displayed}
            {!done && (
              <span className="inline-block w-[2px] h-[1.1em] bg-black align-middle ml-[2px] animate-cursor-blink" />
            )}
          </div>

          {/* Animating Dynamic Flex Action Pill Triggers */}
          <div 
            className={`flex flex-wrap gap-y-1 transition-all duration-500 ease-out ${
              showPillActions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            {/* White Custom Action Buttons */}
            <button className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer">
              Pitch us an idea
            </button>
            <button className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer">
              Come work here
            </button>
            <button className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer">
              Send a brief hello
            </button>
            <button className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer">
              See how we operate
            </button>

            {/* Custom Interactive Transparent Outline Copy Clipboard Pill */}
            <button 
              onClick={copyToClipboard}
              className="inline-flex items-center justify-center text-white bg-transparent border border-white rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] gap-2 sm:gap-3 whitespace-nowrap hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer group"
            >
              <span>
                Reach us:{' '}
                <span className="underline underline-offset-1">hello@mainframe.co</span>
              </span>
              <svg 
                width="12" 
                height="12" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="inline-block flex-shrink-0"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>

        </div>
      </main>

    </div>
  );
}