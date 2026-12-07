# Rishabh-portfolio
<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rishabh Kushwaha — Frontend Developer · 3D Portfolio</title>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Three.js for 3D WebGL depth & orbit ring -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>

  <!-- Display + UI + Mono Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

  <style>
    :root {
      --accent: #ff3b1d;
      --bg-dark: #09090b;
    }

    body {
      font-family: 'Inter', sans-serif;
      background-color: var(--bg-dark);
      color: #f4f4f5;
      overflow-x: hidden;
    }

    .font-display {
      font-family: 'Anton', sans-serif;
      letter-spacing: 0.015em;
    }

    .font-mono-tech {
      font-family: 'JetBrains Mono', monospace;
    }

    .bg-blueprint {
      background-size: 44px 44px;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.028) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.028) 1px, transparent 1px);
    }

    /* ======================================================
       VIDEO-STYLE 3D HERO BUILD-IN ANIMATION
       ====================================================== */
    @keyframes watermark3DIn {
      0% {
        opacity: 0;
        transform: perspective(1200px) translateZ(-260px) scale(1.22);
        filter: blur(10px);
      }
      100% {
        opacity: 1;
        transform: perspective(1200px) translateZ(-50px) scale(1);
        filter: blur(0px);
      }
    }

    @keyframes portrait3DIn {
      0% {
        opacity: 0;
        transform: perspective(1200px) rotateY(-24deg) rotateX(14deg) translateY(70px) translateZ(-160px) scale(0.84);
        filter: blur(8px) brightness(0.6);
      }
      65% {
        opacity: 1;
        transform: perspective(1200px) rotateY(4deg) rotateX(-2deg) translateY(-6px) translateZ(26px) scale(1.02);
        filter: blur(0px) brightness(1.05);
      }
      100% {
        opacity: 1;
        transform: perspective(1200px) rotateY(0deg) rotateX(0deg) translateY(0px) translateZ(20px) scale(1);
        filter: blur(0px) brightness(1);
      }
    }

    @keyframes float3DIdle {
      0%, 100% { transform: translateY(0px) translateZ(20px); }
      50% { transform: translateY(-9px) translateZ(34px); }
    }

    .anim-watermark {
      animation: watermark3DIn 1.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .anim-portrait-3d {
      animation:
        portrait3DIn 1.25s cubic-bezier(0.16, 1, 0.3, 1) 0.25s both,
        float3DIdle 5.5s ease-in-out 1.5s infinite;
    }

    /* Multi-plane 3D Hero Stage */
    .stage-3d {
      perspective: 1200px;
      transform-style: preserve-3d;
    }
    .stage-3d-inner {
      transform-style: preserve-3d;
      transition: transform 0.22s cubic-bezier(0.03, 0.98, 0.52, 0.99);
    }
    .z-back { transform: translateZ(-50px); }
    .z-mid { transform: translateZ(22px); }
    .z-front { transform: translateZ(68px); }

    /* ======================================================
       PER-SLIDE SCROLL ANIMATIONS
       ====================================================== */
    .reveal {
      opacity: 0;
      will-change: transform, opacity;
      transition:
        opacity 0.78s cubic-bezier(0.16, 1, 0.3, 1),
        transform 0.78s cubic-bezier(0.16, 1, 0.3, 1),
        filter 0.78s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .reveal[data-anim="up"] { transform: translateY(54px); }
    .reveal[data-anim="left"] { transform: translateX(-64px); }
    .reveal[data-anim="right"] { transform: translateX(64px); }
    .reveal[data-anim="zoom"] { transform: scale(0.9) translateY(24px); filter: blur(4px); }
    .reveal[data-anim="flip-3d"] {
      transform: perspective(1000px) rotateX(18deg) translateY(45px) scale(0.95);
      transform-origin: bottom center;
    }

    .reveal.is-visible {
      opacity: 1;
      transform: perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) scale(1);
      filter: blur(0px);
    }

    /* ======================================================
       FIGMA BOUNDING BOXES & MULTIPLAYER CURSORS
       ====================================================== */
    .figma-box {
      position: relative;
      border: 1px solid rgba(56, 189, 248, 0.55);
      transition: border-color 0.3s ease;
    }

    .figma-handle {
      position: absolute;
      width: 7px;
      height: 7px;
      background: #ffffff;
      border: 1.5px solid #0ea5e9;
      z-index: 25;
      transition: opacity 0.3s ease;
    }
    .figma-tl { top: -4px; left: -4px; }
    .figma-tr { top: -4px; right: -4px; }
    .figma-bl { bottom: -4px; left: -4px; }
    .figma-br { bottom: -4px; right: -4px; }

    body.hide-figma .figma-box { border-color: transparent; }
    body.hide-figma .figma-handle,
    body.hide-figma .figma-tag,
    body.hide-figma .floating-cursor {
      opacity: 0 !important;
      pointer-events: none;
    }

    @keyframes floatCursor {
      0%, 100% { transform: translate(0px, 0px) translateZ(68px); }
      33% { transform: translate(10px, -14px) translateZ(78px); }
      66% { transform: translate(-10px, 9px) translateZ(68px); }
    }

    .floating-cursor {
      animation: floatCursor 6.8s ease-in-out infinite;
      transition: opacity 0.35s ease;
      pointer-events: none;
    }

    /* 3D Tilt Cards */
    .tilt-card {
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.25s cubic-bezier(0.03, 0.98, 0.52, 0.99), border-color 0.3s ease;
    }
    .tilt-card::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: radial-gradient(
        420px circle at var(--mx, 50%) var(--my, 50%),
        rgba(255, 59, 29, 0.15),
        transparent 60%
      );
      opacity: 0;
      transition: opacity 0.3s ease;
      z-index: 2;
    }
    .tilt-card:hover::before { opacity: 1; }

    /* Marquee */
    @keyframes marquee {
      0% { transform: translateX(0%); }
      100% { transform: translateX(-50%); }
    }
    .animate-marquee {
      display: flex;
      width: max-content;
      animation: marquee 24s linear infinite;
    }
  </style>
</head>
<body class="bg-blueprint antialiased selection:bg-[#ff3b1d]/30 selection:text-white">

  <!-- Top Scroll Progress Bar -->
  <div class="fixed top-0 left-0 right-0 z-[70] h-[2px] bg-white/5">
    <div id="scroll-progress" class="h-full w-0 bg-[#ff3b1d]"></div>
  </div>

  <!-- Background 3D WebGL Particles & Orbit -->
  <canvas id="bg-3d" class="fixed inset-0 -z-20 pointer-events-none"></canvas>

  <!-- Subtle Radial Warm Glow -->
  <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
    <div class="absolute top-[-10%] right-[12%] h-[520px] w-[520px] rounded-full bg-[#ff3b1d]/12 blur-[150px]"></div>
    <div class="absolute bottom-[-10%] left-[10%] h-[420px] w-[420px] rounded-full bg-orange-600/10 blur-[150px]"></div>
  </div>

  <!-- Top Center Floating Pill Navbar -->
  <header class="fixed top-4 left-0 right-0 z-50 flex justify-center px-4">
    <nav class="flex items-center gap-6 rounded-full border border-white/15 bg-zinc-950/85 px-4 py-2 backdrop-blur-xl shadow-2xl">
      <a href="#slide-1" class="flex items-center gap-2">
        <img
          src="https://avatars.githubusercontent.com/u/233539309?v=4"
          alt="Rishabh Kushwaha"
          class="h-7 w-7 rounded-full object-cover border border-[#ff3b1d]"
        />
        <span class="font-display text-sm tracking-wide text-white hidden sm:inline">RISHABH</span>
      </a>
      <div class="flex items-center gap-5 text-xs font-medium text-zinc-400">
        <a href="#slide-1" class="hover:text-white transition">Home</a>
        <a href="#slide-2" class="hover:text-white transition">Work</a>
        <a href="#slide-4" class="hover:text-white transition">About</a>
        <a href="#slide-5" class="hover:text-white transition">Contact</a>
      </div>
      <a href="mailto:rishabhkushwaha5555@gmail.com" class="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#ff3b1d] px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-[#ff5238] transition">
        Hire Me
      </a>
    </nav>
  </header>

  <!-- Bottom Floating Figma HUD Bar -->
  <div class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-full border border-white/15 bg-zinc-950/90 px-4 py-1.5 backdrop-blur-xl shadow-2xl text-[11px] font-mono-tech whitespace-nowrap">
    <span class="flex items-center gap-1.5 text-emerald-400">
      <span class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
      FIGMA LIVE
    </span>
    <span class="text-zinc-700">|</span>
    <button onclick="replayHero3D()" class="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] text-zinc-200 hover:border-[#ff3b1d] hover:text-white transition">
      ↺ REPLAY 3D
    </button>
    <button onclick="toggleFigmaMode()" id="figmaToggleBtn" class="rounded-full bg-[#ff3b1d] px-3 py-0.5 text-[10px] font-semibold text-white hover:bg-[#ff5238] transition">
      CURSORS: ON
    </button>
  </div>

  <main class="mx-auto max-w-6xl px-5 sm:px-8">

    <!-- ======================================================
         SLIDE 1: HERO WITH 3D ANIMATED GITHUB PORTRAIT STAGE
         ====================================================== -->
    <section id="slide-1" data-slide class="relative min-h-screen flex items-center pt-24 pb-20">

      <!-- Giant Red Background Watermark (Z-Back Plane) -->
      <div id="heroWatermark" class="anim-watermark pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center overflow-hidden select-none -z-10">
        <span class="font-display text-[22vw] sm:text-[18vw] leading-none tracking-tight text-[#ff3b1d]/25 uppercase">
          PORTFOLIO
        </span>
      </div>

      <!-- Floating Multiplayer Cursors -->
      <div class="floating-cursor hidden md:flex items-center gap-1.5 absolute top-28 right-[38%] z-30" style="animation-delay: 0s;">
        <svg class="w-4 h-4 text-sky-400 drop-shadow" viewBox="0 0 24 24" fill="currentColor"><path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87c.48 0 .72-.58.38-.92L6.35 2.85a.5.5 0 0 0-.85.36Z"/></svg>
        <span class="rounded-full bg-sky-500 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-950 shadow">React.js</span>
      </div>
      <div class="floating-cursor hidden md:flex items-center gap-1.5 absolute bottom-28 left-[40%] z-30" style="animation-delay: 2s;">
        <svg class="w-4 h-4 text-amber-400 drop-shadow" viewBox="0 0 24 24" fill="currentColor"><path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87c.48 0 .72-.58.38-.92L6.35 2.85a.5.5 0 0 0-.85.36Z"/></svg>
        <span class="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-950 shadow">JavaScript ES6+</span>
      </div>
      <div class="floating-cursor hidden md:flex items-center gap-1.5 absolute top-44 left-[6%] z-30" style="animation-delay: 3.5s;">
        <svg class="w-4 h-4 text-emerald-400 drop-shadow" viewBox="0 0 24 24" fill="currentColor"><path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87c.48 0 .72-.58.38-.92L6.35 2.85a.5.5 0 0 0-.85.36Z"/></svg>
        <span class="rounded-full bg-emerald-400 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-950 shadow">UI Engineer</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">

        <!-- Left Hero Text inside Figma Selection Box -->
        <div class="lg:col-span-5 space-y-5 z-20">
          <div class="reveal figma-box p-4 sm:p-5 bg-zinc-950/55 backdrop-blur-sm" data-anim="left" data-delay="120">
            <span class="figma-handle figma-tl"></span><span class="figma-handle figma-tr"></span>
            <span class="figma-handle figma-bl"></span><span class="figma-handle figma-br"></span>
            <span class="figma-tag absolute -top-5 left-0 text-[10px] font-mono-tech text-sky-400">Frame 01 · Hero_Header</span>

            <p class="text-sm font-medium text-zinc-400 mb-1">Hello, I'm</p>
            <h1 class="font-display text-5xl sm:text-7xl leading-[0.94] uppercase text-white">
              RISHABH<br />
              <span class="text-[#ff3b1d]">KUSHWAHA.</span>
            </h1>
            <p class="mt-3 font-mono-tech text-xs sm:text-sm uppercase tracking-widest text-zinc-300">
              Frontend Developer · React.js · JS ES6+
            </p>
          </div>

          <p class="reveal text-sm sm:text-base text-zinc-400 leading-relaxed max-w-lg" data-anim="up" data-delay="240">
            Frontend Developer with hands-on experience building responsive, scalable web applications using React.js, modern JavaScript (ES6+), HTML5, CSS3, and Bootstrap.
          </p>

          <div class="reveal flex flex-wrap items-center gap-3 pt-1" data-anim="up" data-delay="340">
            <a href="#slide-2" class="rounded-md bg-[#ff3b1d] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#ff5238] transition shadow-lg shadow-[#ff3b1d]/25">
              View Work →
            </a>
            <a href="https://github.com/rishu009i" target="_blank" rel="noopener" class="rounded-md border border-white/15 bg-zinc-900/80 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-200 hover:border-white/40 transition">
              GitHub ↗
            </a>
            <a href="https://www.linkedin.com/in/rishabh-kushwaha-191741327/" target="_blank" rel="noopener" class="rounded-md border border-white/15 bg-zinc-900/80 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-200 hover:border-white/40 transition">
              LinkedIn ↗
            </a>
          </div>

          <div class="reveal flex flex-wrap gap-6 pt-4 text-[11px] font-mono-tech uppercase tracking-wider text-zinc-500 border-t border-white/10" data-anim="up" data-delay="420">
            <span>📍 Meerut, UP (AKTU)</span>
            <span>● Open to Frontend Roles</span>
          </div>
        </div>

        <!-- Center/Right: MULTI-LAYER 3D ANIMATED PORTRAIT STAGE -->
        <div class="lg:col-span-5 flex justify-center">
          <div id="portraitStage" class="stage-3d w-full max-w-[390px] cursor-pointer">
            <div id="portraitStageInner" class="stage-3d-inner relative py-4">

              <!-- Z-BACK: Volumetric Crimson Backlight + 3D Accent Ring -->
              <div class="z-back pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#ff3b1d]/35 via-orange-500/20 to-sky-500/10 blur-3xl"></div>
              <div class="z-back pointer-events-none absolute -inset-3 rounded-2xl border border-[#ff3b1d]/30"></div>

              <!-- Z-MID: Latest GitHub Profile Photo with 3D Entrance + Idle Float -->
              <div id="heroPortraitCard" class="anim-portrait-3d figma-box bg-zinc-900/60 p-2 shadow-[0_30px_90px_rgba(255,59,29,0.22)]">
                <span class="figma-handle figma-tl"></span><span class="figma-handle figma-tr"></span>
                <span class="figma-handle figma-bl"></span><span class="figma-handle figma-br"></span>
                <span class="figma-tag absolute -top-5 left-0 text-[10px] font-mono-tech text-sky-400">
                  github.com/rishu009i · 3D Layer
                </span>

                <div class="relative overflow-hidden aspect-[4/5] bg-zinc-950">
                  <!-- Latest Live GitHub Profile Image -->
                  <img
                    src="https://avatars.githubusercontent.com/u/233539309?v=4"
                    alt="Rishabh Kushwaha"
                    class="h-full w-full object-cover object-top contrast-[1.06] transition duration-700 hover:scale-105"
                  />
                  <!-- Dark editorial gradient fade at bottom matching video -->
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/15 to-transparent"></div>
                  <div class="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10"></div>
                </div>
              </div>

              <!-- Z-FRONT: Floating 3D HUD Badges (Pop out in 3D space on mouse move!) -->
              <div class="z-front pointer-events-none absolute bottom-7 left-5 right-5 flex items-center justify-between text-[11px] font-mono-tech">
                <span class="rounded bg-black/80 px-2.5 py-1 text-white border border-white/15 backdrop-blur-md shadow-xl">
                  RISHABH K.
                </span>
                <span class="rounded bg-[#ff3b1d] px-2.5 py-1 text-white font-bold shadow-lg shadow-[#ff3b1d]/40">
                  REACT.JS DEV
                </span>
              </div>

              <div class="z-front floating-cursor hidden sm:flex items-center gap-1.5 absolute -right-5 top-12">
                <svg class="w-4 h-4 text-[#ff3b1d]" viewBox="0 0 24 24" fill="currentColor"><path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87c.48 0 .72-.58.38-.92L6.35 2.85a.5.5 0 0 0-.85.36Z"/></svg>
                <span class="rounded-full bg-[#ff3b1d] px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-lg">3D Depth</span>
              </div>

            </div>
          </div>
        </div>

        <!-- Far Right Brutalist Metric Stack -->
        <div class="lg:col-span-2 reveal flex lg:flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-6" data-anim="right" data-delay="320">
          <div>
            <p class="font-display text-4xl sm:text-5xl text-[#ff3b1d]">01</p>
            <p class="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-400 mt-1">Tech Internship</p>
          </div>
          <div>
            <p class="font-display text-4xl sm:text-5xl text-white">03+</p>
            <p class="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-400 mt-1">Shipped Builds</p>
          </div>
          <div>
            <p class="font-display text-4xl sm:text-5xl text-[#ff3b1d]">'26</p>
            <p class="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-400 mt-1">B.Tech CSE</p>
          </div>
        </div>

      </div>
    </section>

    <!-- ======================================================
         SLIDE 2: WORK THAT SHIPS (Projects + Marquee)
         ====================================================== -->
    <section id="slide-2" data-slide class="min-h-screen py-24 flex flex-col justify-center">

      <div class="reveal grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12" data-anim="left">
        <div class="lg:col-span-7">
          <span class="font-mono-tech text-xs uppercase tracking-widest text-[#ff3b1d]">Selected Work</span>
          <h2 class="font-display text-5xl sm:text-7xl uppercase leading-[0.95] text-white mt-2">
            WORK THAT<br />
            <span class="text-[#ff3b1d]">SHIPS.</span>
          </h2>
        </div>
        <div class="lg:col-span-5 space-y-4">
          <p class="text-sm text-zinc-400 leading-relaxed">
            Responsive, scalable frontend interfaces built with React.js, ES6+ JavaScript, Bootstrap, and clean component architecture.
          </p>
          <div class="flex gap-8 font-mono-tech">
            <div>
              <span class="font-display text-3xl text-white">03.</span>
              <p class="text-[10px] text-zinc-500 uppercase">Projects</p>
            </div>
            <div>
              <span class="font-display text-3xl text-[#ff3b1d]">100%</span>
              <p class="
