import { ArrowRight, Play, Square, Volume2, VolumeX } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router';
import type { BootstrapPayload } from '../shared/types';

interface YouthVerseRobotProps {
  data: BootstrapPayload;
  onOpenQuote: (service?: string, type?: 'Project Enquiry' | 'Custom Quote') => void;
}

interface TourChapter {
  id: string;
  labelHi: string;
  labelEn: string;
  textHi: string;
  textEn: string;
  actionLabelHi: string;
  actionLabelEn: string;
  to?: string;
  openQuote?: boolean;
}

export const YouthVerseRobot: React.FC<YouthVerseRobotProps> = ({ data, onOpenQuote }) => {
  const { settings, services, liveCounts, packages } = data;
  const [lang, setLang] = useState<'hi' | 'en'>('hi');
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTourRunning, setIsTourRunning] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const tourRef = useRef(false);
  const langRef = useRef(lang);
  const mutedRef = useRef(voiceMuted);
  const timerRef = useRef<number | null>(null);
  const typingRef = useRef<number | null>(null);

  tourRef.current = isTourRunning;
  langRef.current = lang;
  mutedRef.current = voiceMuted;

  const serviceNames = useMemo(
    () => services.slice(0, 6).map((s) => s.title).join(', '),
    [services],
  );
  const startingPrice = packages[0]?.priceLabel || 'custom scope';

  const chapters: TourChapter[] = useMemo(
    () => [
      {
        id: 'intro',
        labelHi: 'परिचय',
        labelEn: 'Intro',
        textHi: `नमस्ते! मैं ${settings.agencyName} का डिजिटल गाइड हूँ। हम Web Development, SEO, Digital Marketing, UI/UX और Branding — सब कुछ एक ही स्टूडियो में बनाते हैं। नीचे "Full Tour" दबाएँ और मैं पूरी वेबसाइट बताऊँगा!`,
        textEn: `Hello! I am the ${settings.agencyName} digital guide. We bring web development, SEO, digital marketing, UI/UX, and branding together under one studio. Press Full Tour and I will walk you through the entire website!`,
        actionLabelHi: 'शुरू करें',
        actionLabelEn: 'Start a Call',
        openQuote: true,
      },
      {
        id: 'services',
        labelHi: 'सर्विसेज़',
        labelEn: 'Services',
        textHi: `हमारे पास ${liveCounts.servicesCount} कोर डिजिटल सर्विसेज़ हैं — जिनमें ${serviceNames} और Business Growth Solutions व Website Maintenance शामिल हैं।`,
        textEn: `We offer ${liveCounts.servicesCount} core digital services, including ${serviceNames}, plus Business Growth Solutions and Website Maintenance.`,
        actionLabelHi: 'सभी सर्विसेज़ देखें',
        actionLabelEn: 'View Services',
        to: '/services',
      },
      {
        id: 'process',
        labelHi: 'प्रोसेस',
        labelEn: 'Process',
        textHi: 'हम 6 साफ चरणों में काम करते हैं: Discover, Strategize, Design, Develop, Launch और Grow। हर चरण की प्रोग्रेस आपको सीधे Client Portal में लाइव दिखती है।',
        textEn: 'Every project follows six structured phases: Discover, Strategize, Design, Develop, Launch, and Grow — tracked transparently inside your Client Portal.',
        actionLabelHi: 'अबाउट पेज देखें',
        actionLabelEn: 'About Us',
        to: '/about',
      },
      {
        id: 'work',
        labelHi: 'प्रोजेक्ट्स',
        labelEn: 'Work',
        textHi: `वेबसाइट पर ${liveCounts.publishedProjectsCount} स्टूडियो ब्लूप्रिंट्स हैं — Web Development, Branding, Digital Marketing, UI/UX Design और Technical SEO के लिए असली रेफ़रेंस आर्किटेक्चर।`,
        textEn: `Explore ${liveCounts.publishedProjectsCount} published studio blueprints spanning Web Development, Branding, Digital Marketing, UI/UX Design, and Technical SEO.`,
        actionLabelHi: 'केस स्टडीज़ देखें',
        actionLabelEn: 'Case Studies',
        to: '/case-studies',
      },
      {
        id: 'pricing',
        labelHi: 'प्राइसिंग',
        labelEn: 'Pricing',
        textHi: `हमारे शुरुआती पैकेज ${startingPrice} से शुरू होते हैं — और हर बिज़नेस के हिसाब से हम ट्रांसपेरेंट कस्टम कोटेशन देते हैं। कोई छिपा शुल्क नहीं!`,
        textEn: `Starting scopes begin at ${startingPrice}, with transparent custom quotations tailored to your exact pages, channels, and timeline.`,
        actionLabelHi: 'पैकेज तुलना करें',
        actionLabelEn: 'View Pricing',
        to: '/pricing',
      },
      {
        id: 'portal',
        labelHi: 'पोर्टल',
        labelEn: 'Portal',
        textHi: 'हमारे Client Portal में लॉगिन करके आप अपने प्रोजेक्ट के माइलस्टोन, डॉक्यूमेंट्स और सपोर्ट टिकट्स एक ही जगह मैनेज कर सकते हैं। और कोई भी सवाल हो तो Blog व FAQ भी हैं!',
        textEn: 'Inside the YouthVerse Client Portal, you can track milestones, access shared documents, and open support tickets alongside our Blog and FAQ hub.',
        actionLabelHi: 'Client Portal खोलें',
        actionLabelEn: 'Open Portal',
        to: '/portal',
      },
      {
        id: 'contact',
        labelHi: 'संपर्क',
        labelEn: 'Contact',
        textHi: `प्रोजेक्ट शुरू करने के लिए Contact पेज पर फ़ॉर्म भरें, WhatsApp करें, या सीधे मुझे दबाकर कॉल शेड्यूल करें। ${settings.agencyName} के साथ कुछ बेहतरीन बनाते हैं!`,
        textEn: `Ready to build? Submit an enquiry on the Contact page, reach out on WhatsApp, or schedule a call right here. Let’s build something great with ${settings.agencyName}!`,
        actionLabelHi: 'संपर्क करें',
        actionLabelEn: 'Contact Us',
        to: '/contact',
      },
    ],
    [liveCounts.publishedProjectsCount, liveCounts.servicesCount, serviceNames, settings.agencyName, startingPrice],
  );

  const current = chapters[chapterIdx] ?? chapters[0];
  const fullText = lang === 'hi' ? current.textHi : current.textEn;

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (typingRef.current) {
      window.clearInterval(typingRef.current);
      typingRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors in restricted browsers.
      }
    }
    setIsSpeaking(false);
    setIsTourRunning(false);
  }, [clearTimers]);

  const speakChapter = useCallback(
    (index: number, continueTour: boolean, targetLang: 'hi' | 'en' = langRef.current) => {
      const target = chapters[index];
      if (!target) return;

      clearTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }

      setChapterIdx(index);
      const message = targetLang === 'hi' ? target.textHi : target.textEn;
      setTypedText('');
      setIsSpeaking(true);
      setIsTourRunning(continueTour);

      // Typewriter reveal synced with speech feel.
      let cursor = 0;
      const stepMs = Math.max(18, Math.min(34, Math.floor(4200 / Math.max(20, message.length))));
      typingRef.current = window.setInterval(() => {
        cursor += 2;
        setTypedText(message.slice(0, cursor));
        if (cursor >= message.length) {
          if (typingRef.current) {
            window.clearInterval(typingRef.current);
            typingRef.current = null;
          }
        }
      }, stepMs);

      const finishChapter = () => {
        setTypedText(message);
        if (typingRef.current) {
          window.clearInterval(typingRef.current);
          typingRef.current = null;
        }
        if (continueTour && tourRef.current) {
          const next = index + 1;
          if (next < chapters.length) {
            timerRef.current = window.setTimeout(() => {
              if (tourRef.current) {
                speakChapter(next, true, targetLang);
              }
            }, 650);
          } else {
            setIsSpeaking(false);
            setIsTourRunning(false);
          }
        } else {
          setIsSpeaking(false);
        }
      };

      const canSpeak =
        !mutedRef.current &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance !== 'undefined';

      if (canSpeak) {
        try {
          const utterance = new window.SpeechSynthesisUtterance(message);
          const voices = window.speechSynthesis.getVoices();
          if (targetLang === 'hi') {
            const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
            if (hiVoice) utterance.voice = hiVoice;
            utterance.lang = hiVoice?.lang || 'hi-IN';
            utterance.rate = 0.98;
          } else {
            const enVoice =
              voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
              voices.find((v) => v.lang.toLowerCase().startsWith('en'));
            if (enVoice) utterance.voice = enVoice;
            utterance.lang = enVoice?.lang || 'en-US';
            utterance.rate = 1.02;
          }
          utterance.pitch = 1.05;
          utterance.onend = () => finishChapter();
          utterance.onerror = () => {
            timerRef.current = window.setTimeout(finishChapter, 2400);
          };
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Fall through to silent timed readout.
        }
      }

      // Silent / muted fallback timer so the animated robot still talks visually.
      const readMs = Math.max(2800, Math.min(7200, message.length * 46));
      timerRef.current = window.setTimeout(finishChapter, readMs);
    },
    [chapters, clearTimers],
  );

  // Initialize visible greeting text cleanly without auto-playing unsolicited audio.
  useEffect(() => {
    if (!isSpeaking) {
      setTypedText(fullText);
    }
  }, [fullText, isSpeaking]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [clearTimers]);

  // Subtle eye tracking toward cursor inside the hero panel.
  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height * 0.35)) / (rect.height / 2);
    setEyeOffset({
      x: Math.max(-5, Math.min(5, relX * 5)),
      y: Math.max(-3.5, Math.min(3.5, relY * 3.5)),
    });
  };

  const handlePointerLeave = () => {
    setEyeOffset({ x: 0, y: 0 });
  };

  const toggleLang = (nextLang: 'hi' | 'en') => {
    setLang(nextLang);
    if (isSpeaking) {
      speakChapter(chapterIdx, isTourRunning, nextLang);
    } else {
      setTypedText(nextLang === 'hi' ? current.textHi : current.textEn);
    }
  };

  const toggleMute = () => {
    const nextMuted = !voiceMuted;
    setVoiceMuted(nextMuted);
    if (nextMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  };

  const handleRobotClick = () => {
    if (isSpeaking) {
      stopSpeech();
    } else {
      speakChapter(chapterIdx, true, lang);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="yv-hero-visual relative flex h-full min-h-[500px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#080A0A] p-5 text-white lg:min-h-[560px]"
    >
      {/* Subtle architectural grid & ambient radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 h-60 w-60 -translate-x-1/2 rounded-full bg-[#B8F52A]/16 blur-[80px]"
      />

      {/* Top minimal control bar */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[#D8D8D4]">
          <span className="font-mono text-[#B8F52A]">YV-BOT</span>
          <span className="text-white/30">·</span>
          <span>{lang === 'hi' ? 'इंटरएक्टिव गाइड' : 'Interactive Guide'}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-white/12 bg-white/5 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => toggleLang('hi')}
              className={`rounded-md px-2 py-1 transition-colors ${
                lang === 'hi' ? 'bg-[#B8F52A] text-[#111111]' : 'text-[#A3A3A0] hover:text-white'
              }`}
            >
              HI
            </button>
            <button
              type="button"
              onClick={() => toggleLang('en')}
              className={`rounded-md px-2 py-1 transition-colors ${
                lang === 'en' ? 'bg-[#B8F52A] text-[#111111]' : 'text-[#A3A3A0] hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={voiceMuted ? 'Unmute robot voice' : 'Mute robot voice'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#D8D8D4] transition-colors hover:border-[#B8F52A]/60 hover:text-white"
          >
            {voiceMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Centerpiece: Big Animated Robot SVG */}
      <button
        type="button"
        onClick={handleRobotClick}
        aria-label={isSpeaking ? 'Stop robot tour' : 'Start talking robot tour'}
        className="group relative z-10 mx-auto my-1 flex w-full max-w-[330px] flex-1 items-center justify-center focus:outline-none"
      >
        <svg viewBox="0 0 360 310" className="h-full max-h-[295px] w-full overflow-visible" role="img" aria-label="YouthVerse animated talking robot">
          <defs>
            <linearGradient id="yvBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#262C2C" />
              <stop offset="55%" stopColor="#141818" />
              <stop offset="100%" stopColor="#0A0D0D" />
            </linearGradient>
            <linearGradient id="yvVisorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0F1412" />
              <stop offset="100%" stopColor="#050707" />
            </linearGradient>
            <radialGradient id="yvLimeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#B8F52A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#B8F52A" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ground shadow */}
          <ellipse cx="180" cy="292" rx="88" ry="12" fill="url(#yvLimeGlow)" className="yv-robot-shadow" />

          {/* Floating robot body */}
          <g className="yv-robot-float">
            {/* Left arm */}
            <g className="yv-robot-arm-left">
              <rect x="76" y="196" width="32" height="66" rx="16" fill="url(#yvBodyGrad)" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
              <circle cx="92" cy="208" r="7" fill="#0B0E0E" stroke="#B8F52A" strokeWidth="2" />
              <circle cx="92" cy="252" r="9" fill="#1C2121" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
            </g>

            {/* Right waving / gesturing arm */}
            <g className={isSpeaking ? 'yv-robot-arm-talk' : 'yv-robot-arm-wave'}>
              <rect x="252" y="152" width="32" height="72" rx="16" fill="url(#yvBodyGrad)" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
              <circle cx="268" cy="208" r="7" fill="#0B0E0E" stroke="#B8F52A" strokeWidth="2" />
              {/* Friendly hand */}
              <rect x="254" y="130" width="28" height="28" rx="11" fill="#1D2222" stroke="#B8F52A" strokeWidth="1.8" />
              <line x1="262" y1="138" x2="262" y2="148" stroke="#B8F52A" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="274" y1="138" x2="274" y2="148" stroke="#B8F52A" strokeWidth="2.4" strokeLinecap="round" />
            </g>

            {/* Torso */}
            <rect x="112" y="182" width="136" height="88" rx="34" fill="url(#yvBodyGrad)" stroke="rgba(255,255,255,0.18)" strokeWidth="2.2" />
            {/* Collar ring */}
            <rect x="148" y="172" width="64" height="16" rx="8" fill="#1C2121" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
            {/* Chest display badge */}
            <rect x="146" y="206" width="68" height="40" rx="14" fill="#080A0A" stroke="rgba(184,245,42,0.38)" strokeWidth="1.6" />
            <text
              x="180"
              y="231"
              textAnchor="middle"
              fill="#B8F52A"
              fontSize="16"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              letterSpacing="1.5"
            >
              YV
            </text>
            {/* Subtle base thrusters */}
            <rect x="140" y="268" width="28" height="9" rx="4.5" fill="#1F2424" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
            <rect x="192" y="268" width="28" height="9" rx="4.5" fill="#1F2424" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
            <ellipse cx="154" cy="278" rx="9" ry="3.5" fill="#B8F52A" opacity={isSpeaking ? 0.9 : 0.45} />
            <ellipse cx="206" cy="278" rx="9" ry="3.5" fill="#B8F52A" opacity={isSpeaking ? 0.9 : 0.45} />

            {/* Articulated head */}
            <g className={isSpeaking ? 'yv-robot-head-talking' : 'yv-robot-head'}>
              {/* Antenna */}
              <line x1="180" y1="68" x2="180" y2="46" stroke="#8FCB18" strokeWidth="4" strokeLinecap="round" />
              <circle cx="180" cy="44" r="9" fill="#B8F52A" opacity="0.25" className="yv-robot-antenna-ping" />
              <circle cx="180" cy="44" r="8" fill="#B8F52A" />
              <circle cx="177.5" cy="41.5" r="2.2" fill="#FFFFFF" opacity="0.85" />

              {/* Ear pods */}
              <rect x="78" y="102" width="18" height="44" rx="9" fill="#1C2222" stroke="#B8F52A" strokeWidth="2" />
              <rect x="264" y="102" width="18" height="44" rx="9" fill="#1C2222" stroke="#B8F52A" strokeWidth="2" />

              {/* Head shell */}
              <rect x="92" y="68" width="176" height="110" rx="44" fill="url(#yvBodyGrad)" stroke="rgba(255,255,255,0.22)" strokeWidth="2.4" />
              {/* Subtle top sheen */}
              <path d="M 128 80 Q 180 71 232 80" stroke="rgba(255,255,255,0.24)" strokeWidth="3" strokeLinecap="round" fill="none" />

              {/* Dark glass visor */}
              <rect x="110" y="88" width="140" height="72" rx="26" fill="url(#yvVisorGrad)" stroke="rgba(184,245,42,0.28)" strokeWidth="1.8" />

              {/* Expressive eyes with pointer tracking */}
              <g style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`, transition: 'transform 140ms ease-out' }}>
                <g className="yv-robot-eye-blink">
                  <rect x="135" y="104" width="24" height="24" rx="10" fill="#B8F52A" />
                  <circle cx="143" cy="111" r="3.5" fill="#FFFFFF" opacity="0.88" />
                </g>
                <g className="yv-robot-eye-blink">
                  <rect x="201" y="104" width="24" height="24" rx="10" fill="#B8F52A" />
                  <circle cx="209" cy="111" r="3.5" fill="#FFFFFF" opacity="0.88" />
                </g>
              </g>

              {/* Speaking equalizer mouth OR friendly smile */}
              {isSpeaking ? (
                <g>
                  {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                    <rect
                      key={bar}
                      x={152 + bar * 9}
                      y={137}
                      width="5"
                      height="14"
                      rx="2.5"
                      fill="#B8F52A"
                      className="yv-eq-bar"
                      style={{ animationDelay: `${bar * 70}ms` }}
                    />
                  ))}
                </g>
              ) : (
                <path
                  d="M 162 141 Q 180 152 198 141"
                  fill="none"
                  stroke="#B8F52A"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              )}
            </g>
          </g>
        </svg>
      </button>

      {/* Bottom Interactive Speech Bubble & Full-Site Tour Controls */}
      <div className="relative z-10 rounded-xl border border-white/15 bg-[#101414]/92 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#B8F52A]">
            <span>{lang === 'hi' ? current.labelHi : current.labelEn}</span>
            <span className="text-white/30">·</span>
            <span className="font-mono text-white/60 tabular-nums">
              {chapterIdx + 1}/{chapters.length}
            </span>
          </div>
          {isSpeaking && (
            <span className="text-[11px] font-medium text-[#B8F52A]">
              {lang === 'hi' ? 'बोल रहा हूँ...' : 'Speaking...'}
            </span>
          )}
        </div>

        <p className="mt-2 min-h-[58px] text-[13px] leading-relaxed text-[#F1F1ED]">
          {typedText || fullText}
          {isSpeaking && <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-[#B8F52A] align-middle" />}
        </p>

        {/* Chapter quick-jump chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {chapters.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => speakChapter(idx, false, lang)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                chapterIdx === idx
                  ? 'bg-[#B8F52A] text-[#111111]'
                  : 'bg-white/8 text-[#C8C8C4] hover:bg-white/16 hover:text-white'
              }`}
            >
              {lang === 'hi' ? ch.labelHi : ch.labelEn}
            </button>
          ))}
        </div>

        {/* Action row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => (isSpeaking ? stopSpeech() : speakChapter(0, true, lang))}
            className="yv-btn-sheen inline-flex items-center gap-1.5 rounded-lg bg-[#B8F52A] px-3.5 py-2 text-[12px] font-semibold text-[#111111] hover:bg-[#8FCB18]"
          >
            {isSpeaking ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                {lang === 'hi' ? 'रोकें' : 'Stop'}
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                {lang === 'hi' ? 'Full Tour सुनें' : 'Play Full Tour'}
              </>
            )}
          </button>

          {current.openQuote ? (
            <button
              type="button"
              onClick={() => onOpenQuote('General Consultation', 'Project Enquiry')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-white transition-colors hover:text-[#B8F52A]"
            >
              {lang === 'hi' ? current.actionLabelHi : current.actionLabelEn}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              to={current.to || '/'}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-white transition-colors hover:text-[#B8F52A]"
            >
              {lang === 'hi' ? current.actionLabelHi : current.actionLabelEn}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
