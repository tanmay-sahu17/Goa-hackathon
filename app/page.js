"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import UploadZone from "@/components/UploadZone";
import CropStep from "@/components/CropStep";
import ResultCard from "@/components/ResultCard";
import { composePFP } from "@/lib/canvasCompose";
import LoadingScreen from "@/components/LoadingScreen";

const FLOATING_SVGS = [
  "svg-1.svg", "svg-2.svg", "svg-7.svg", "svg-10.svg", "svg-11.svg",
  "svg-12.svg", "svg-13.svg", "svg-14.svg", "svg-15.svg", "svg-17.svg",
  "svg-18.svg", "svg-19.svg", "svg-20.svg", "svg-21.svg", "svg-22.svg",
  "svg-23.svg", "svg-24.svg", "svg-27.svg", "svg-28.svg", "svg-29.svg",
  "svg-30.svg", "svg-31.svg", "svg-32.svg", "svg-33.svg", "svg-34.svg",
  "svg-35.svg", "svg-36.svg", "svg-37.svg", "svg-38.svg", "svg-39.svg",
  "svg-40.svg", "svg-41.svg", "svg-42.svg", "svg-43.svg", "svg-44.svg",
  "svg-48.svg", "svg-50.svg"
];

const FLOATING_POSITIONS = [
  { left: "5%", top: "15%", size: 55, delay: 0.1, duration: 6 },
  { left: "8%", top: "35%", size: 44, delay: 0.5, duration: 5 },
  { left: "12%", top: "55%", size: 52, delay: 0.8, duration: 7 },
  { left: "6%", top: "75%", size: 60, delay: 0.3, duration: 6.5 },
  { left: "18%", top: "25%", size: 40, delay: 1.2, duration: 5.5 },
  { left: "22%", top: "65%", size: 48, delay: 1.5, duration: 6.2 },

  { right: "5%", top: "18%", size: 52, delay: 0.2, duration: 5.8 },
  { right: "9%", top: "38%", size: 60, delay: 0.6, duration: 6.4 },
  { right: "14%", top: "52%", size: 44, delay: 0.9, duration: 5.2 },
  { right: "7%", top: "72%", size: 56, delay: 0.4, duration: 6.8 },
  { right: "16%", top: "28%", size: 48, delay: 1.1, duration: 6.1 },
  { right: "20%", top: "62%", size: 40, delay: 1.4, duration: 5.4 },

  { left: "30%", top: "10%", size: 36, delay: 0.7, duration: 5.9 },
  { right: "32%", top: "12%", size: 44, delay: 1.3, duration: 6.3 },
  { left: "45%", top: "85%", size: 52, delay: 0.5, duration: 7.1 },
  { right: "45%", top: "88%", size: 40, delay: 1.0, duration: 6.0 },
];

export default function Home() {
  // States: 'landing' | 'upload' | 'crop' | 'generating' | 'result' | 'error'
  const [step, setStep] = useState("landing");
  const [selectedImage, setSelectedImage] = useState(null);
  const [cropPixels, setCropPixels] = useState(null);
  const [finalBlob, setFinalBlob] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [userName, setUserName] = useState("");
  const [loadingDone, setLoadingDone] = useState(false);

  // Transition from Upload to Crop
  const handleFileSelect = (imageObjectUrl) => {
    setSelectedImage(imageObjectUrl);
    setStep("crop");
  };

  // Transition from Crop to Generating to Result
  const handleCropComplete = async (croppedAreaPixels) => {
    setCropPixels(croppedAreaPixels);
    setStep("generating");

    const startTime = Date.now();

    try {
      // Perform canvas compositing with the optional name parameter
      const blob = await composePFP(selectedImage, croppedAreaPixels, "/%23FRAMEINGOA.svg", userName);

      // Force a minimum loading time of 1200ms for visual pacing/animation quality
      const elapsed = Date.now() - startTime;
      const remainingTime = Math.max(1200 - elapsed, 0);

      setTimeout(() => {
        setFinalBlob(blob);
        setStep("result");
      }, remainingTime);
    } catch (err) {
      console.error("[HH Goa PFP Maker] Composition error:", err);
      setErrorMsg(
        err.message || "Failed to generate profile picture. Ensure public/#FRAMEINGOA.svg is loaded."
      );
      setStep("error");
    }
  };

  // Reset back to upload state
  const handleReset = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage);
    }
    setSelectedImage(null);
    setCropPixels(null);
    setFinalBlob(null);
    setErrorMsg("");
    setStep("upload");
  };

  // Go completely back to landing page and wipe state
  const handleGoHome = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage);
    }
    setSelectedImage(null);
    setCropPixels(null);
    setFinalBlob(null);
    setErrorMsg("");
    setUserName("");
    setStep("landing");
  };

  return (
    <>
      <LoadingScreen onComplete={() => setLoadingDone(true)} />
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 py-16 gap-4">
      {/* Background Rotating Rays */}
      <div className="rotating-rays" />

      {/* Top Creative Navbar */}
      <div className="absolute top-0 left-0 right-0 h-14 border-b border-white/10 flex items-center justify-between px-6 md:px-12 z-40 bg-transparent pointer-events-none">
        <span className="font-inter text-[10px] md:text-xs font-black text-cream uppercase tracking-widest pointer-events-auto pl-20 md:pl-28">
          GOA // INDIA
        </span>
        
        {/* Right side tagline or aligned Home button */}
        <div className="flex items-center space-x-4 pointer-events-auto">
          {step === "landing" ? (
            <span className="font-inter text-[10px] md:text-xs font-black text-cream/70 uppercase tracking-widest text-right">
              BUILDERS PARADISE // EST. 2026
            </span>
          ) : (
            <button
              onClick={handleGoHome}
              className="py-1.5 px-3 bg-transparent hover:bg-white/10 text-cream border border-cream/30 font-black text-[9px] md:text-[10px] rounded-md tracking-wider uppercase font-inter transition-all duration-200 shadow-sm"
            >
              Home
            </button>
          )}
        </div>
      </div>

      {/* Swaying Lightbulb - Positioned to hang in the sun */}
      {step === "landing" && (
        <motion.div
          initial={{ y: -200, opacity: 0 }}
          animate={{ 
            y: 0, 
            opacity: 1,
            rotate: [0, 2.5, -2.5, 0]
          }}
          transition={{
            y: { delay: 0.6, type: "spring", stiffness: 70, damping: 14 },
            opacity: { delay: 0.6, duration: 0.4 },
            rotate: {
              delay: 1.6,
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }}
          className="absolute top-0 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center pointer-events-none origin-top"
          style={{ originY: 0 }}
        >
          {/* Thin gold hanging cord wire */}
          <div className="w-[1.5px] h-[15px] bg-gold/40 shadow-sm" />
          
          {/* Glowing Bulb Asset */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src="/bulb.png" 
            alt="Hanging Bulb" 
            className="w-[36px] h-auto drop-shadow-[0_12px_30px_rgba(245,197,24,0.55)]"
          />
        </motion.div>
      )}

      {/* Floating Decorative SVGs - Only shown on Landing Page */}
      {step === "landing" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {FLOATING_POSITIONS.map((pos, idx) => {
            const svgName = FLOATING_SVGS[idx % FLOATING_SVGS.length];
            return (
              <motion.img
                key={idx}
                src={`/${svgName}`}
                alt=""
                style={{
                  position: "absolute",
                  left: pos.left,
                  right: pos.right,
                  top: pos.top,
                  width: `${pos.size}px`,
                  height: `${pos.size}px`,
                  opacity: 0.75, // increased contrast opacity for better visibility
                }}
                animate={{
                  y: [0, -15, 0],
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: pos.duration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: pos.delay,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Animated Blurry Water Ripple Layers */}
      {step === "landing" && (
        <div className="absolute bottom-0 left-0 right-0 h-[12vh] md:h-[15vh] overflow-hidden pointer-events-none z-5">
          {/* Wave 1 */}
          <motion.div
            animate={{
              x: ["-5%", "5%"],
              y: [2, -4, 2],
              scaleY: [0.96, 1.04, 0.96]
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-gradient-to-t from-[#05321c]/90 via-[#0B5C36]/50 to-transparent blur-[10px]"
            style={{ width: "110%", left: "-5%" }}
          />
          {/* Wave 2 */}
          <motion.div
            animate={{
              x: ["5%", "-5%"],
              y: [-2, 4, -2],
              scaleY: [1.03, 0.97, 1.03]
            }}
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-gradient-to-t from-[#0B5C36]/80 via-[#107A4A]/25 to-transparent blur-[16px] mix-blend-screen"
            style={{ width: "110%", left: "-5%" }}
          />
        </div>
      )}

      {/* Cartoonish sailing boat at the bottom */}
      {step === "landing" && (
        <motion.div
          initial={{ x: "-20vw", y: 0 }}
          animate={{
            x: ["-20vw", "110vw"],
            y: [0, -8, 2, -6, 0, 8, -4, 0], // Bobbing up and down
            rotate: [0, -2, 3, -1, 2, -3, 0] // Gentle rocking
          }}
          transition={{
            x: {
              repeat: Infinity,
              duration: 38,
              ease: "linear"
            },
            y: {
              repeat: Infinity,
              duration: 6,
              ease: "easeInOut"
            },
            rotate: {
              repeat: Infinity,
              duration: 8,
              ease: "easeInOut"
            }
          }}
          className="absolute bottom-4 left-0 w-36 md:w-52 h-auto z-15 pointer-events-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/boat.png"
            alt="Cartoon Sailing Boat"
            style={{ transform: "scaleX(-1)", filter: "contrast(1.3) saturate(1.2) drop-shadow(0 6px 8px rgba(0,0,0,0.15))" }}
            className="w-full h-auto object-contain"
          />
          {/* Soft water shadow cast on the sea */}
          <div 
            className="absolute -bottom-1 left-[15%] right-[15%] h-3 bg-[#042817]/45 rounded-full blur-[2px] z-[-1]"
          />
        </motion.div>
      )}

      {/* Cover the pink top-left background corner on landing page */}
      {step === "landing" && (
        <div 
          className="absolute top-0 left-0 w-[110px] h-[110px] md:w-[155px] md:h-[155px] bg-[#05321a] pointer-events-none z-20"
          style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
        />
      )}

      {/* Top Left Logo (sideone.svg) - Shifted below the navbar with outline shadow */}
      {step === "landing" && (
        <motion.img
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          src="/sideone.svg"
          alt="Studio Logo"
          style={{ filter: "drop-shadow(2px 2px 0px #000)" }}
          className="absolute top-16 left-14 md:top-20 md:left-24 h-16 md:h-24 w-auto object-contain z-30 pointer-events-auto"
        />
      )}

      {/* Transition Container between Landing Page and Generator Card */}
      <AnimatePresence mode="wait">
        {step === "landing" ? (
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08, ease: "easeIn" } }}
            transition={{ delay: loadingDone ? 0 : 2.7, duration: 0.5, ease: "easeOut" }}
            className="flex flex-col items-center justify-center text-center px-4 max-w-[800px] w-full z-10"
          >
            {/* Big Combined Logo */}
            <div className="relative w-full flex justify-center items-center select-none pointer-events-none mb-10">
              <motion.img
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: loadingDone ? 0 : 2.8, duration: 0.5, ease: "easeOut" }}
                src="/text.png"
                alt="Hacker House"
                className="w-full h-auto object-contain drop-shadow-2xl"
              />
              <motion.img
                initial={{ y: -60, scale: 0.2, opacity: 0, rotate: 180 }}
                animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
                transition={{
                  delay: loadingDone ? 0.1 : 3.2,
                  type: "spring",
                  stiffness: 220,
                  damping: 11,
                  mass: 0.7,
                }}
                src="/goba.svg"
                alt="Goa"
                className="absolute w-[20%] h-auto top-[35%] left-[49.5%] -translate-x-1/2 -translate-y-1/2 drop-shadow-lg animate-pulse"
                style={{ animationDuration: "3s" }}
              />
            </div>
            
            {/* Action buttons directly below the center logo */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: loadingDone ? 0.15 : 3.7, duration: 0.4 }}
              className="flex items-center justify-center space-x-6 md:space-x-8 mt-4 pointer-events-auto"
            >
              <a 
                href="https://x.com/247pmstudio" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-inter text-xs md:text-sm text-cream hover:text-gold uppercase tracking-wider font-black transition-colors duration-200"
              >
                Check Hype
              </a>
              
              <button
                onClick={() => setStep("upload")}
                className="py-2.5 px-6 md:py-3 md:px-8 bg-gold hover:bg-[#ffdb4d] text-black font-extrabold text-xs md:text-sm rounded-xl tracking-wider uppercase font-inter transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] border-2 border-black active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:scale-105"
              >
                Create
              </button>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div 
            key="generator-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="group relative max-w-[420px] w-full border-[3px] border-black rounded-[24px] p-6 text-center flex flex-col items-center bg-[#EFEAD8] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-10"
          >
            {/* Hacker House Goa Branding Header */}
            <header className="mb-6 flex flex-col items-center z-10 relative">
              <h2 className="font-bodoni text-lg text-forest font-bold uppercase tracking-wider">
                PFP Frame Generator
              </h2>
            </header>

            {/* State Machine Container with Framer Motion AnimatePresence */}
            <div className="w-full flex justify-center min-h-[360px] z-10 relative">
              <AnimatePresence mode="wait">
                
                {/* STATE 1: Upload */}
                {step === "upload" && (
                  <motion.div
                    key="upload"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                    className="w-full flex flex-col items-center"
                  >
                    <UploadZone onFileSelect={handleFileSelect} />
                    
                    {/* Name Input Field */}
                    <div className="w-full max-w-[340px] mt-6 flex flex-col items-start relative z-20">
                      <label className="font-inter text-[10px] font-black text-black/70 uppercase tracking-widest mb-1.5 select-none">
                        Your Name (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={30}
                        placeholder="ENTER YOUR NAME"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full px-4 py-3 bg-[#F5EFDD] border-2 border-black rounded-xl font-inter text-sm text-black placeholder-black/35 focus:outline-none uppercase tracking-wider text-center transition-all duration-200"
                      />
                    </div>
                  </motion.div>
                )}

                {/* STATE 2: Crop */}
                {step === "crop" && selectedImage && (
                  <motion.div
                    key="crop"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    className="w-full flex flex-col items-center"
                  >
                    <CropStep imageSrc={selectedImage} onCropComplete={handleCropComplete} />
                    
                    {/* Name Input Field */}
                    <div className="w-full max-w-[340px] mt-6 flex flex-col items-start relative z-20">
                      <label className="font-inter text-[10px] font-black text-black/70 uppercase tracking-widest mb-1.5 select-none">
                        Your Name (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={30}
                        placeholder="ENTER YOUR NAME"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full px-4 py-3 bg-[#F5EFDD] border-2 border-black rounded-xl font-inter text-sm text-black placeholder-black/35 focus:outline-none uppercase tracking-wider text-center transition-all duration-200"
                      />
                    </div>
                  </motion.div>
                )}

                {/* STATE 3: Generating Loader */}
                {step === "generating" && (
                  <motion.div
                    key="generating"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full flex flex-col items-center justify-center space-y-6 py-12"
                  >
                    {/* Brand yellow spinner */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.2,
                        ease: "linear",
                      }}
                      className="w-14 h-14 border-4 border-black border-t-transparent rounded-full animate-spin"
                    />
                    <div>
                      <h3 className="font-bodoni text-xl font-bold text-forest uppercase">Composing Frame</h3>
                      <p className="font-inter text-xs text-black/60 mt-2">Putting your frame in Goa...</p>
                    </div>
                  </motion.div>
                )}

                {/* STATE 4: Result */}
                {step === "result" && finalBlob && (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full"
                  >
                    <ResultCard imageBlob={finalBlob} onReset={handleReset} />
                  </motion.div>
                )}

                {/* STATE 5: Error */}
                {step === "error" && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full flex flex-col items-center justify-center py-6"
                  >
                    <div className="w-16 h-16 bg-pink/20 border-2 border-black rounded-full flex items-center justify-center text-pink mb-4 shadow-[2px_2px_0px_0px_#000]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2.8}
                        stroke="currentColor"
                        className="w-6 h-6 text-black"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-bodoni text-xl font-bold text-black uppercase">Frame Asset Missing</h3>
                    <p className="font-inter text-xs text-black/70 px-4 leading-relaxed mb-6">
                      {errorMsg}
                    </p>
                    <button
                      onClick={handleReset}
                      className="w-full max-w-[280px] py-3.5 bg-gold hover:bg-[#ffdb4d] text-black border-2 border-black rounded-xl font-extrabold text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wider font-inter transition-all duration-200"
                    >
                      Go Back & Retry
                    </button>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
    </>
  );
}
