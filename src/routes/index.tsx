import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/fasal/SiteHeader";
import { SiteFooter } from "@/components/fasal/SiteFooter";
import { CropCard } from "@/components/fasal/CropCard";
import { CROPS } from "@/lib/fasal-data";
import { ArrowRight, Leaf, Sparkles, Truck, ShieldCheck, Terminal, Copy, Check, Database, LineChart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ThreeSoilSensor } from "@/components/fasal/ThreeSoilSensor";
import { ThreeCropScanner } from "@/components/fasal/ThreeCropScanner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fasal — Decentralized Crop Intelligence & Commerce" },
      {
        name: "description",
        content:
          "Connecting Indian growers directly with retail & wholesale buyers. Powered by AI price advisory and cold-chain logistics.",
      },
      { property: "og:title", content: "Fasal — Fresh from farm to table" },
      {
        property: "og:description",
        content: "Direct-from-farm marketplace with predictive crop intelligence.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const featured = CROPS.slice(0, 4);

  // Scroll Video Refs & State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackVideoRef = useRef<HTMLVideoElement | null>(null);
  const [videoSeeking, setVideoSeeking] = useState(false);
  const [frames, setFrames] = useState<ImageBitmap[]>([]);
  const [framesReady, setFramesReady] = useState(false);

  // Particles Canvas Ref
  const particlesCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // CLI terminal state
  const [copied, setCopied] = useState(false);

  // AI Price Simulator State
  const [simCrop, setSimCrop] = useState("tomatoes");
  const [simQty, setSimQty] = useState(500);
  const [simulating, setSimulating] = useState(false);
  const [simResult, setSimResult] = useState<{
    mandiPrice: number;
    recommendedPrice: number;
    surplus: number;
    soilHealth: string;
    moisture: string;
    demandIndex: string;
  } | null>(null);

  // Copy CLI command
  const handleCopy = () => {
    navigator.clipboard.writeText("npm i @fasal/core");
    setCopied(true);
    toast.success("Command copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  // Run price simulation
  const handleSimulate = () => {
    setSimulating(true);
    setSimResult(null);
    setTimeout(() => {
      let basePrice = 30;
      let soil = "Optimal (Nitrogen-Rich)";
      let moisture = "42% (Moderate)";
      let demand = "High (Tier 1 Mandis)";

      if (simCrop === "mangoes") {
        basePrice = 220;
        soil = "Ideal (Laterite Clay)";
        moisture = "28% (Dry)";
        demand = "Surging (Export Markets)";
      } else if (simCrop === "rice") {
        basePrice = 75;
        soil = "Perfect (Alluvial Silt)";
        moisture = "65% (Wet)";
        demand = "Steady (National Grains)";
      } else if (simCrop === "chillies") {
        basePrice = 48;
        soil = "Good (Loamy sand)";
        moisture = "35% (Dry)";
        demand = "High (Spice Processing)";
      }

      const mandiPrice = Math.round(basePrice * 0.85);
      const recommendedPrice = Math.round(basePrice * 1.15);
      const surplus = (recommendedPrice - mandiPrice) * simQty;

      setSimResult({
        mandiPrice,
        recommendedPrice,
        surplus,
        soilHealth: soil,
        moisture,
        demandIndex: demand,
      });
      setSimulating(false);
      toast.success("Crop price optimized successfully.");
    }, 1800);
  };

  // ===================== SCROLL VIDEO EFFECT =====================
  useEffect(() => {
    const VIDEO_URL =
      "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260616_212935_bbf608da-62d1-4f25-9be4-c346e4d09cc8.mp4";
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let localFrames: ImageBitmap[] = [];
    let isDestroyed = false;

    // Resize handler
    function resizeCanvas() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Frame seeker
    function getScrollBounds() {
      const vh = window.innerHeight;
      return { start: vh * 0.2, end: document.documentElement.scrollHeight - vh * 1.2 };
    }

    function getProgress() {
      const { start, end } = getScrollBounds();
      const range = end - start;
      if (range <= 0) return 0;
      return Math.max(0, Math.min(1, (window.scrollY - start) / range));
    }

    function drawFrame(frame: ImageBitmap) {
      if (!canvas || !ctx) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / frame.width, ch / frame.height);
      const dw = frame.width * s, dh = frame.height * s;
      ctx.drawImage(frame, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }

    let lastIdx = -1;
    let localSeeking = false;

    function videoTick() {
      if (isDestroyed) return;
      const progress = getProgress();

      if (localFrames.length > 0) {
        const idx = Math.round(progress * (localFrames.length - 1));
        if (idx !== lastIdx) {
          lastIdx = idx;
          if (localFrames[idx]) drawFrame(localFrames[idx]);
        }
      } else {
        const video = fallbackVideoRef.current;
        if (video && video.duration && isFinite(video.duration) && video.readyState >= 1) {
          const target = progress * video.duration;
          if (!localSeeking && Math.abs(video.currentTime - target) > 0.05) {
            localSeeking = true;
            video.currentTime = target;
          }
        }
      }
      requestAnimationFrame(videoTick);
    }

    // Extract frames offscreen (only on desktops/laptops for performance)
    async function extractFrames() {
      if (window.innerWidth < 768) {
        // Fallback directly to seeking video on mobile
        return;
      }
      try {
        const response = await fetch(VIDEO_URL, { mode: "cors" });
        if (!response.ok) return;
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.crossOrigin = "anonymous";
        video.preload = "auto";
        video.src = objectUrl;

        await new Promise<void>((resolve, reject) => {
          video.onloadedmetadata = () => resolve();
          video.onerror = () => reject();
          setTimeout(() => reject(), 12000);
        });

        const scale = Math.min(1, 1024 / video.videoWidth);
        const w = Math.round(video.videoWidth * scale);
        const h = Math.round(video.videoHeight * scale);
        const frameCount = 60; // Throttled from 120 to 60 for better performance

        for (let i = 0; i < frameCount; i++) {
          if (isDestroyed) break;
          const time = (i / (frameCount - 1)) * (video.duration - 0.05);
          video.currentTime = time;
          await new Promise<void>((resolve, reject) => {
            const onSeeked = () => {
              video.removeEventListener("seeked", onSeeked);
              resolve();
            };
            video.addEventListener("seeked", onSeeked);
            setTimeout(() => {
              video.removeEventListener("seeked", onSeeked);
              reject();
            }, 2000);
          });
          const bitmap = await createImageBitmap(video, { resizeWidth: w, resizeHeight: h });
          localFrames.push(bitmap);
        }

        if (localFrames.length > 0 && !isDestroyed) {
          setFrames(localFrames);
          setFramesReady(true);
          if (fallbackVideoRef.current) {
            fallbackVideoRef.current.style.display = "none";
          }
        }
        URL.revokeObjectURL(objectUrl);
      } catch (e) {
        console.warn("Frame extraction skipped or failed, falling back to direct video scrubbing.");
      }
    }

    const fallbackVideo = fallbackVideoRef.current;
    if (fallbackVideo) {
      fallbackVideo.addEventListener("seeked", () => {
        localSeeking = false;
        if (!framesReady && canvas && ctx) {
          const cw = canvas.width, ch = canvas.height;
          const s = Math.max(cw / fallbackVideo.videoWidth, ch / fallbackVideo.videoHeight);
          const dw = fallbackVideo.videoWidth * s, dh = fallbackVideo.videoHeight * s;
          ctx.drawImage(fallbackVideo, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
        }
      });
      fallbackVideo.addEventListener("loadeddata", () => {
        fallbackVideo.currentTime = 0;
      });
    }

    extractFrames();
    requestAnimationFrame(videoTick);

    return () => {
      isDestroyed = true;
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [framesReady]);

  // ===================== BIO-SPORE PARTICLES =====================
  useEffect(() => {
    const pCanvas = particlesCanvasRef.current;
    if (!pCanvas) return;
    const pCtx = pCanvas.getContext("2d");
    if (!pCtx) return;

    let animationId: number;
    let particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
      color: string;
    }[] = [];

    function resizeParticles() {
      if (!pCanvas) return;
      pCanvas.width = window.innerWidth;
      pCanvas.height = window.innerHeight;
      createParticles();
    }

    function createParticles() {
      if (!pCanvas) return;
      particles = [];
      // Keep count low (max 70) for mobile rendering performance
      const count = Math.min(70, Math.floor((pCanvas.width * pCanvas.height) / 25000));
      for (let i = 0; i < count; i++) {
        // Emerald green and warm harvest gold colors
        const isGreen = Math.random() > 0.4;
        const color = isGreen 
          ? `rgba(16, 185, 129, ${Math.random() * 0.4 + 0.15})` // Mint/Emerald
          : `rgba(251, 191, 36, ${Math.random() * 0.3 + 0.1})`;  // Harvest Gold

        particles.push({
          x: Math.random() * pCanvas.width,
          y: Math.random() * pCanvas.height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          size: Math.random() * 2 + 0.8,
          opacity: Math.random() * 0.6 + 0.2,
          color,
        });
      }
    }

    function animateParticles() {
      if (!pCanvas || !pCtx) return;
      pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = pCanvas.width;
        if (p.x > pCanvas.width) p.x = 0;
        if (p.y < 0) p.y = pCanvas.height;
        if (p.y > pCanvas.height) p.y = 0;

        pCtx.beginPath();
        pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        pCtx.fillStyle = p.color;
        pCtx.shadowBlur = 10;
        pCtx.shadowColor = p.color;
        pCtx.fill();
        pCtx.shadowBlur = 0; // reset
      }
      animationId = requestAnimationFrame(animateParticles);
    }

    resizeParticles();
    window.addEventListener("resize", resizeParticles);
    animateParticles();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeParticles);
    };
  }, []);

  // ===================== HERO SCROLL FADE =====================
  const heroRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    function updateHeroOpacity() {
      if (!heroRef.current) return;
      const fade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.35));
      heroRef.current.style.opacity = String(fade);
      heroRef.current.style.transform = `translateY(${window.scrollY * 0.15}px)`;
    }
    window.addEventListener("scroll", updateHeroOpacity, { passive: true });
    return () => window.removeEventListener("scroll", updateHeroOpacity);
  }, []);

  // ===================== SCROLL FIXED CARDS REVEAL =====================
  const fixedCardsRef = useRef<HTMLDivElement | null>(null);
  const cardsGridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function tickCards() {
      const trigger = document.getElementById("cards-trigger");
      const fixedCards = fixedCardsRef.current;
      const cardsGrid = cardsGridRef.current;
      if (!trigger || !fixedCards || !cardsGrid) return;

      const rect = trigger.getBoundingClientRect();
      const triggerTop = rect.top + window.scrollY;
      const triggerHeight = rect.height;
      const scrollY = window.scrollY;
      const vh = window.innerHeight;

      const start = triggerTop - vh * 0.5;
      const end = triggerTop + triggerHeight - vh * 0.3;
      const range = end - start;

      let progress = range > 0 ? (scrollY - start) / range : 0;
      progress = Math.max(0, Math.min(1, progress));

      const isActive = scrollY >= start - vh * 0.2 && scrollY <= end + vh * 0.3;
      const fadeIn = Math.min(1, Math.max(0, (scrollY - (start - vh * 0.2)) / (vh * 0.2)));
      const fadeOut = Math.min(1, Math.max(0, (end + vh * 0.3 - scrollY) / (vh * 0.3)));
      const containerOpacity = isActive ? Math.min(fadeIn, fadeOut) : 0;

      fixedCards.style.opacity = String(containerOpacity);
      fixedCards.style.pointerEvents = containerOpacity > 0.1 ? "auto" : "none";

      const revealPct = progress * 135;
      const maskGradient = `linear-gradient(to right, black ${revealPct}%, transparent ${revealPct + 15}%)`;
      cardsGrid.style.maskImage = maskGradient;
      cardsGrid.style.webkitMaskImage = maskGradient;
    }

    window.addEventListener("scroll", tickCards, { passive: true });
    return () => window.removeEventListener("scroll", tickCards);
  }, []);

  return (
    <div className="min-h-screen bg-cream relative">
      {/* Scroll Video Background */}
      <div id="scroll-video-container" className="fixed inset-0 z-0 top-0 overflow-hidden pointer-events-none">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover opacity-35" />
        <video
          ref={fallbackVideoRef}
          id="video-fallback"
          muted
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260616_212935_bbf608da-62d1-4f25-9be4-c346e4d09cc8.mp4"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        {/* Soft forest dark gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030805]/95 via-transparent to-[#030805]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#030805] via-transparent to-[#030805] opacity-80" />
      </div>

      {/* Spore particles */}
      <canvas ref={particlesCanvasRef} id="particles-canvas" className="fixed inset-0 w-full h-full pointer-events-none z-10" />

      {/* Main Header */}
      <SiteHeader />

      {/* Content wrapper */}
      <div id="content" className="relative z-20">
        
        {/* HERO SECTION */}
        <section ref={heroRef} className="relative min-h-[92vh] flex flex-col justify-end px-6 pb-20 pt-16">
          <div className="mx-auto max-w-7xl w-full grid lg:grid-cols-[1.2fr_0.8fr] gap-12 lg:gap-16 items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-forest/30 bg-emerald-950/40 backdrop-blur-md px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-forest">
                <Leaf className="h-3.5 w-3.5" /> Direct Crop Intelligence
              </span>
              <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-[5rem] text-foreground leading-[1.05] tracking-tight text-balance">
                Instantly trade
                <br />
                <span className="text-gradient-green">premium crops</span>
                <br />
                straight from the soil.
              </h1>
              <p className="mt-6 text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
                Fasal connects Indian growers directly with retail & wholesale buyers. 
                Optimized by predictive AI price advisor algorithms and instant cold-chain logistics.
              </p>
              
              <div className="mt-8 flex flex-wrap gap-4 items-center">
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 rounded-full bg-forest text-background px-6 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-forest-light hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all duration-300"
                >
                  Browse Marketplace <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-emerald-950/20 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-forest hover:bg-emerald-950/40 transition-all duration-300"
                >
                  Farmer Studio
                </Link>
              </div>
            </div>

            {/* 3D Sensor & CLI Panel */}
            <div className="w-full space-y-6">
              <ThreeSoilSensor />
              
              <div className="glass-panel rounded-[1.5rem] overflow-hidden shadow-2xl border border-emerald-950/30">
                <div className="px-5 py-3 border-b border-emerald-950/30 bg-emerald-950/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-forest animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono">Farmer Engine CLI</span>
                  </div>
                  <button 
                    onClick={handleCopy}
                    className="p-1 rounded hover:bg-emerald-900/30 text-muted-foreground hover:text-forest transition cursor-pointer"
                    aria-label="Copy command"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-forest" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <div className="p-6 font-mono text-xs text-muted-foreground space-y-3 leading-relaxed">
                  <div className="flex items-center gap-2">
                    <span className="text-forest select-none">&gt;</span>
                    <span className="text-foreground">npm i @fasal/core</span>
                  </div>
                  <div className="text-sage/70 text-[10px] leading-relaxed">
                    + @fasal/core@2.4.1 installed successfully.
                    <br />
                    + Ready to fetch real-time market indices.
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <span className="text-forest select-none">&gt;</span>
                    <span className="text-foreground">fasal start</span>
                  </div>
                  <div className="text-forest/80 text-[10px]">
                    ● Fasal IoT Farm Gateway: ACTIVE [Port 8080]
                    <br />
                    ● Soil Moisture: 42% (Normal)
                    <br />
                    ● Live price advice synchronized with APMC Mandis.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SPACER FOR SCROLL TRIGGER */}
        <div style={{ height: "45vh" }}></div>

        {/* CARDS TRIGGER ZONE */}
        <div id="cards-trigger" style={{ height: "140vh" }} className="relative z-10">
          {/* Scroll Fixed Cards */}
          <div ref={fixedCardsRef} id="fixed-cards" className="fixed bottom-1/4 left-0 right-0 z-30 px-6 opacity-0 pointer-events-none transition-all duration-300">
            <div className="max-w-7xl mx-auto">
              <div ref={cardsGridRef} className="grid md:grid-cols-3 gap-6 lg:gap-8">
                <div className="glass-panel rounded-[2rem] p-8 hover:-translate-y-1 transition-all duration-300">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest/10 border border-forest/20 text-forest mb-6">
                    <Database className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-2xl text-foreground mb-3 font-semibold">Decentralized Mandi</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    By bypassing middlemen completely, Fasal channels 100% of purchase value directly to growers, ensuring fair, sustainable, and higher earnings for Indian agriculture.
                  </p>
                </div>

                <div className="glass-panel rounded-[2rem] p-8 hover:-translate-y-1 transition-all duration-300">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/10 border border-gold/20 text-gold mb-6">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-2xl text-foreground mb-3 font-semibold">AI Price Advisory</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Our AI models scrub national mandi databases, weather projections, and soil health diagnostics to generate optimal recommended listing prices for every single yield.
                  </p>
                </div>

                <div className="glass-panel rounded-[2rem] p-8 hover:-translate-y-1 transition-all duration-300">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest/10 border border-forest/20 text-forest mb-6">
                    <Truck className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-2xl text-foreground mb-3 font-semibold">Ultra-Fresh Logistics</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Crops are harvested at sunrise and dispatched directly to local retail centers. Skip the storage warehouses and Mandi delays to retain peak freshness.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SPACER */}
        <div style={{ height: "40vh" }}></div>

        {/* INTERACTIVE AI PRICE SIMULATOR WIDGET */}
        <section className="py-24 px-6 relative z-30">
          <div className="mx-auto max-w-4xl">
            <div className="glass-panel rounded-[2.5rem] border border-emerald-950/20 p-8 md:p-12 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 -mt-12 -mr-12 h-64 w-64 rounded-full bg-forest/5 blur-3xl pointer-events-none" />
              
              <div className="text-center max-w-xl mx-auto mb-10">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-amber-950/30 px-4 py-1 text-[9px] font-bold uppercase tracking-widest text-gold mb-4">
                  <Sparkles className="h-3 w-3 animate-spin" /> Interactive Crop Optimizer
                </span>
                <h2 className="font-display text-4xl text-foreground font-bold tracking-tight">
                  Optimize your harvest revenue.
                </h2>
                <p className="text-xs text-muted-foreground mt-2">
                  Select a crop, adjust yield volume, and watch the Fasal AI simulate the optimal APMC mandi pricing strategy.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 items-center">
                {/* Simulator Inputs */}
                <div className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Select Crop Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "tomatoes", label: "🍅 Tomatoes" },
                        { id: "mangoes", label: "🥭 Mangoes" },
                        { id: "rice", label: "🌾 Rice" },
                        { id: "chillies", label: "🌶️ Chillies" },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSimCrop(item.id)}
                          className={`px-4 py-3 rounded-xl border text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                            simCrop === item.id
                              ? "border-forest bg-forest/10 text-forest shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                              : "border-emerald-950/20 bg-emerald-950/5 text-muted-foreground hover:border-forest/20"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2 flex justify-between">
                      <span>Harvest Quantity</span>
                      <span className="text-forest font-mono">{simQty.toLocaleString()} kg</span>
                    </label>
                    <input
                      type="range"
                      min="100"
                      max="5000"
                      step="100"
                      value={simQty}
                      onChange={(e) => setSimQty(Number(e.target.value))}
                      className="w-full h-1.5 bg-emerald-950/30 rounded-lg appearance-none cursor-pointer accent-forest"
                    />
                    <div className="flex justify-between text-[9px] text-muted-foreground font-mono mt-1">
                      <span>100 kg</span>
                      <span>2,500 kg</span>
                      <span>5,000 kg</span>
                    </div>
                  </div>

                  <button
                    onClick={handleSimulate}
                    disabled={simulating}
                    className="w-full rounded-xl bg-forest text-background py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-forest-light hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all duration-300 disabled:opacity-55 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {simulating ? (
                      <>
                        <span className="h-4 w-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                        Running live mandi diagnostics...
                      </>
                    ) : (
                      <>
                        <LineChart className="h-4 w-4" /> Run APMC Price Audit
                      </>
                    )}
                  </button>
                </div>

                {/* Simulator Outputs */}
                <div className="glass-panel border-emerald-950/40 rounded-2xl p-5 relative overflow-hidden flex flex-col gap-4">
                  <ThreeCropScanner crop={simCrop} simulating={simulating} />
                  
                  <div className="min-h-[160px] flex flex-col justify-between">
                    {!simResult && !simulating && (
                      <div className="flex-grow flex flex-col items-center justify-center text-center p-2">
                        <Database className="h-6 w-6 text-forest/30 mb-2 animate-bounce" />
                        <p className="text-[10px] text-muted-foreground">Select parameters and click "Run APMC Price Audit" to inspect pricing dynamics.</p>
                      </div>
                    )}

                    {simulating && (
                      <div className="flex-grow flex flex-col items-center justify-center text-center p-2">
                        <p className="text-[10px] text-forest animate-pulse font-semibold">Running crop diagnostics & volume simulation grids...</p>
                      </div>
                    )}

                    {simResult && !simulating && (
                      <div className="space-y-4 animate-in fade-in zoom-in duration-300">
                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Fasal Recommended Price</div>
                        <div className="text-4xl font-display text-forest font-bold mt-1">
                          ₹{simResult.recommendedPrice}
                          <span className="text-xs text-muted-foreground font-sans font-normal">/kg</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          Standard Mandi Price: <span className="line-through">₹{simResult.mandiPrice}/kg</span>
                        </div>
                      </div>

                      <div className="p-3 bg-forest/5 rounded-xl border border-forest/10">
                        <div className="text-[9px] uppercase tracking-wider text-forest font-bold">Estimated Buyer Surplus</div>
                        <div className="text-xl font-display text-gradient-green font-bold mt-1">
                          +₹{simResult.surplus.toLocaleString("en-IN")}
                        </div>
                        <p className="text-[9px] text-muted-foreground mt-1">Earnings gain compared to middlemen selling routes.</p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-emerald-950/20 pt-3 text-[10px]">
                        <div>
                          <span className="block text-muted-foreground text-[8px] uppercase tracking-widest">Soil</span>
                          <span className="font-semibold text-foreground truncate block">{simResult.soilHealth.split(" ")[0]}</span>
                        </div>
                        <div>
                          <span className="block text-muted-foreground text-[8px] uppercase tracking-widest">Moisture</span>
                          <span className="font-semibold text-foreground block">{simResult.moisture.split(" ")[0]}</span>
                        </div>
                        <div>
                          <span className="block text-muted-foreground text-[8px] uppercase tracking-widest">Demand</span>
                          <span className="font-semibold text-gold block">{simResult.demandIndex.split(" ")[0]}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

        {/* MARKETPLACE CROP HIGHLIGHTS */}
        <section className="py-20 px-6 relative z-35">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
              <div>
                <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest text-forest font-bold mb-2">
                  <Database className="h-3.5 w-3.5" /> Market Catalog
                </span>
                <h2 className="font-display text-4xl sm:text-5xl text-foreground font-bold tracking-tight">
                  Harvests fresh on the market.
                </h2>
              </div>
              <Link
                to="/marketplace"
                className="mt-4 sm:mt-0 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-forest hover:gap-2.5 transition-all duration-300"
              >
                See full shop <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((c) => (
                <CropCard key={c.id} crop={c} />
              ))}
            </div>
          </div>
        </section>

        {/* MIDDLE LOGISTICS WORKFLOW */}
        <section className="py-24 px-6 relative z-30">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl mx-auto text-center mb-16">
              <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest text-gold font-bold mb-3">
                <Truck className="h-3.5 w-3.5" /> Supply Chain Logic
              </span>
              <h2 className="font-display text-4xl sm:text-5xl text-foreground font-bold tracking-tight">
                A shorter path between field and fork.
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
              {[
                {
                  icon: Leaf,
                  title: "1. Digital crop registry",
                  body: "Farmers log yield volumes and categories directly from local fields. The gateway synchronizes moisture levels and harvesting logs.",
                },
                {
                  icon: ShieldCheck,
                  title: "2. Secure direct ordering",
                  body: "Buyers place retail or bulk orders transparently. Transaction records are managed directly, eliminating mandi agent commissions.",
                },
                {
                  icon: Truck,
                  title: "3. Direct logistics dispatch",
                  body: "Yields are packaged immediately and shipped in refrigerated supply runs to secure absolute nutrition and freshness.",
                },
              ].map((s, i) => (
                <div
                  key={s.title}
                  className="glass-panel rounded-[2rem] p-8 hover:shadow-[0_0_20px_rgba(16,185,129,0.08)] transition-all duration-300"
                >
                  <div className="h-12 w-12 rounded-2xl bg-forest/10 border border-forest/20 text-forest flex items-center justify-center mb-6">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-2xl text-foreground mb-3 font-semibold">{s.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BOTTOM CTA BAND */}
        <section className="pb-24 px-6 relative z-30">
          <div className="mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-[2.5rem] glass-panel border border-emerald-950/20 p-12 lg:p-16 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-2xl">
              <div className="absolute top-0 right-0 -mt-20 -mr-20 h-96 w-96 rounded-full bg-forest/5 blur-3xl pointer-events-none" />
              
              <div className="max-w-2xl relative z-10">
                <h2 className="font-display text-4xl sm:text-5xl text-foreground font-bold leading-tight">
                  Are you a farmer? Let AI price your harvest in seconds.
                </h2>
                <p className="mt-4 text-xs sm:text-sm text-muted-foreground max-w-xl">
                  Register in Fasal, submit details about your harvest, and obtain suggested APMC rates optimized to yield maximum buyer surplus.
                </p>
              </div>
              <div className="shrink-0 relative z-10">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-forest text-background px-6 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-forest-light hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all duration-300"
                >
                  Open Farmer Studio <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}
