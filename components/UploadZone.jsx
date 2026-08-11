"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";

export default function UploadZone({ onFileSelect }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;

    setErrorMsg("");
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    // Check if HEIC format
    if (fileType === "image/heic" || fileName.endsWith(".heic")) {
      setIsConverting(true);
      try {
        // Dynamically import heic2any client-side to prevent Next.js SSR build errors
        const heic2any = (await import("heic2any")).default;
        const convertedBlob = await heic2any({
          blob: file,
          toType: "image/jpeg",
          quality: 0.9,
        });

        const convertedFile = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
        const objectUrl = URL.createObjectURL(convertedFile);
        onFileSelect(objectUrl);
      } catch (err) {
        console.error("[HH Goa PFP Maker] HEIC conversion error:", err);
        setErrorMsg("Failed to convert iPhone HEIC photo. Please try a standard JPG/PNG.");
      } finally {
        setIsConverting(false);
      }
    } else if (fileType.startsWith("image/")) {
      // JPG, PNG, etc.
      const objectUrl = URL.createObjectURL(file);
      onFileSelect(objectUrl);
    } else {
      setErrorMsg("Please upload a valid image file (JPG, PNG, or HEIC).");
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
        <div className="w-full flex flex-col items-center">
      {/* Upload Zone Panel */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`relative w-full aspect-[2.1/1] max-w-[340px] bg-[#F5EFDD]/40 rounded-[20px] border-2 border-dashed border-black/35 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all duration-200 ${
          isDragActive
            ? "border-black bg-black/5 scale-[1.01]"
            : "hover:border-black hover:bg-black/5"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/png, image/jpeg, image/heic"
          onChange={handleFileChange}
          disabled={isConverting}
        />

        {isConverting ? (
          <div className="flex flex-col items-center space-y-3">
            {/* Pulsing Spinner for conversion */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
              className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full"
            />
            <div>
              <p className="font-inter text-sm text-black font-extrabold">CONVERTING LIVE...</p>
              <p className="text-[10px] text-black/50 mt-1 font-inter">Converting iOS HEIC image to standard JPEG</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            {/* Idle floating upload icon */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{
                repeat: Infinity,
                duration: 2.2,
                ease: "easeInOut",
              }}
              className="w-12 h-12 bg-gold border-2 border-black rounded-full flex items-center justify-center text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.8}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5h10.5a2.25 2.25 0 002.25-2.25V13.5a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 13.5v3.75a2.25 2.25 0 002.25 2.25z"
                />
              </svg>
            </motion.div>

            <div>
              <h3 className="font-inter text-sm font-black text-black tracking-wide uppercase">
                Upload Photo
              </h3>
              <p className="font-inter text-[10px] text-black/50 mt-1 px-4 leading-relaxed">
                Drag & drop or click to browse · JPG / PNG / HEIC
              </p>
            </div>
          </div>
        )}
      </div>

      {/* TAKE A PHOTO Button */}
      <button
        onClick={onButtonClick}
        disabled={isConverting}
        className="w-full max-w-[340px] py-3.5 mt-4 bg-[#F5EFDD] border-2 border-black rounded-xl font-extrabold text-xs text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wider hover:bg-white active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-150"
      >
        Take a photo
      </button>

      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-pink/15 border border-black rounded-xl text-center max-w-[340px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
        >
          <p className="font-inter text-xs text-black font-semibold">{errorMsg}</p>
        </motion.div>
      )}
    </div>
  );
}
