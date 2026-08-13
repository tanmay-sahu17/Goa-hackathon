"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoadingScreen({ onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {/* Image — white bg knocked out via mix-blend-mode, bounce-in + float loop */}
          <motion.img
            src="/loadingscreen.png"
            alt="Hacker House Goa"
            initial={{ scale: 0.5, opacity: 0, rotate: -8 }}
            animate={{
              scale: [null, 1.05, 1],
              opacity: 1,
              rotate: 0,
              y: [0, -10, 0],
            }}
            transition={{
              scale: { duration: 0.75, ease: [0.34, 1.56, 0.64, 1] },
              opacity: { duration: 0.4 },
              rotate: { duration: 0.75, ease: [0.34, 1.56, 0.64, 1] },
              y: {
                delay: 0.8,
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
            style={{
              position: "relative",
              zIndex: 1,
              width: 220,
              height: "auto",
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />

          {/* Loading bar at the bottom */}
          <div
            style={{
              position: "absolute",
              bottom: 56,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              style={{
                fontSize: 10,
                fontWeight: 900,
                textTransform: "uppercase",
                letterSpacing: "0.3em",
                color: "rgba(255,255,255,0.35)",
                fontFamily: "var(--font-inter, sans-serif)",
                margin: 0,
              }}
            >
              ENTERING GOA
            </motion.p>

            <div
              style={{
                width: 192,
                height: 2,
                borderRadius: 9999,
                overflow: "hidden",
                background: "rgba(255,255,255,0.08)",
              }}
            >
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{
                  height: "100%",
                  borderRadius: 9999,
                  background: "#f5c518",
                }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
