"use client";

import { useState } from "react";
import Cropper from "react-easy-crop";

export default function CropStep({ imageSrc, onCropComplete }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const handleCropComplete = (croppedArea, croppedAreaPx) => {
    setCroppedAreaPixels(croppedAreaPx);
  };

  const handleConfirm = () => {
    if (croppedAreaPixels) {
      onCropComplete(croppedAreaPixels);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Cropper viewport container */}
      <div className="relative w-full aspect-[2.1/1] max-w-[340px] rounded-[20px] overflow-hidden border-2 border-black bg-forest-dark mb-4">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
          classes={{
            containerClassName: "bg-[#F5EFDD]/10",
            mediaClassName: "max-w-none", // prevent tailwind overrides
            cropAreaClassName: "border-2 border-gold shadow-none",
          }}
        />
      </div>

      {/* Slider Controls */}
      <div className="w-full max-w-[340px] mb-4 px-2">
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="zoom-slider" className="font-inter text-[10px] font-black text-black uppercase tracking-wider">
            Pinch or Zoom
          </label>
          <span className="font-inter text-xs text-black font-extrabold">
            {Math.round(zoom * 100)}%
          </span>
        </div>
        
        {/* Custom gold slider input */}
        <input
          id="zoom-slider"
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-black/15 rounded-lg appearance-none cursor-pointer accent-black outline-none focus:outline-none"
        />
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-[340px]">
        <button
          onClick={handleConfirm}
          className="w-full py-3.5 px-6 bg-gold hover:bg-[#ffdb4d] active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] text-black text-xs font-black rounded-xl tracking-widest uppercase font-inter border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all duration-150 flex items-center justify-center space-x-2"
        >
          <span>Looks good</span>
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
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
