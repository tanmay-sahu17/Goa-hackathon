"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ResultCard({ imageBlob, onReset }) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Create local preview URL from the blob
  useEffect(() => {
    if (!imageBlob) return;
    const url = URL.createObjectURL(imageBlob);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [imageBlob]);

  // Toast trigger
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage("");
    }, 4000);
  };

  // Download logic (direct client-side file save)
  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement("a");
    link.href = previewUrl;
    link.download = "hhgoa-pfp.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Profile picture downloaded! 🌴");
  };

  // Share to X logic (uploads blob to API, generates dynamic link, opens X Intent)
  const handleShare = async () => {
    if (!imageBlob || isSharing) return;
    
    setIsSharing(true);
    showToast("Generating preview link...");

    // Open a blank window synchronously inside the user click gesture to prevent browser popup blocking
    const shareWindow = window.open("", "_blank");
    if (shareWindow) {
      shareWindow.document.write(
        "<div style='font-family: sans-serif; text-align: center; margin-top: 120px; color: #111;'>" +
        "<h3>Hacker House Goa PFP</h3>" +
        "<p>Preparing your Twitter/X share page, please wait...</p>" +
        "</div>"
      );
    }

    try {
      // Create form data with the image blob
      const formData = new FormData();
      formData.append("file", imageBlob, "hhgoa-pfp.png");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload response was not OK");
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Upload failed");
      }

      // Build sharing link based on origin and base64url id
      const shareUrl = `${window.location.origin}/card/${data.id}`;

      // X sharing text & intent
      const shareText = "Just got my Hacker House Goa 2026 profile pic! 🌴 #FrameInGoa #HHGoa26";
      const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        shareText
      )}&url=${encodeURIComponent(shareUrl)}`;

      // Update the opened window's location to the Twitter intent URL
      if (shareWindow) {
        shareWindow.location.href = twitterIntentUrl;
      } else {
        // Fallback redirection in same window if blocker fully prevented blank popup
        window.location.href = twitterIntentUrl;
      }
      
      showToast("Redirected to X! 🌴");
    } catch (err) {
      console.error("[HH Goa PFP Maker] Share error:", err);
      // Close the blank window if it was opened
      if (shareWindow) {
        shareWindow.close();
      }
      showToast("Sharing failed. Try downloading instead.");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Toast Notification Container */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 bg-[#EFEAD8] border-2 border-black rounded-full shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center space-x-2 text-black"
          >
            <span>🌴</span>
            <span className="font-inter text-xs text-black font-extrabold tracking-wide">
              {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative aspect-[3/4] w-full max-w-[350px] bg-[#F5EFDD]/20 border-2 border-black rounded-[20px] overflow-hidden mb-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
      >
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Your composed Hacker House Goa profile picture"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
              className="w-8 h-8 border-4 border-black border-t-transparent rounded-full"
            />
          </div>
        )}
      </motion.div>

      {/* Dual actions layout */}
      <div className="w-full max-w-[350px] grid grid-cols-2 gap-3 mb-4">
        {/* Download Action */}
        <button
          onClick={handleDownload}
          className="py-3.5 px-3 bg-gold hover:bg-[#ffdb4d] text-black font-black text-xs rounded-xl tracking-wider uppercase font-inter border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center space-x-2 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-150"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.8}
            stroke="currentColor"
            className="w-4 h-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
            />
          </svg>
          <span>Download</span>
        </button>

        {/* Share to X Action */}
        <button
          onClick={handleShare}
          disabled={isSharing}
          className="py-3.5 px-3 bg-pink hover:bg-pink-hover disabled:bg-pink/50 text-white font-black text-xs rounded-xl tracking-wider uppercase font-inter border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center space-x-2 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-150"
        >
          {isSharing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
            />
          ) : (
            // Small minimalist X logo (formerly Twitter)
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-3.5 h-3.5"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          )}
          <span>{isSharing ? "Sharing..." : "Share to X"}</span>
        </button>
      </div>

      {/* Ghost make another button */}
      <button
        onClick={onReset}
        className="font-inter text-[10px] text-black/60 hover:text-black uppercase tracking-wider font-extrabold border-b border-transparent hover:border-black py-0.5 transition-all duration-200"
      >
        Make another
      </button>
    </div>
  );
}
