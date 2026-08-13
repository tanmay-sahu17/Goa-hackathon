 /**
 * Helper to load an image source (URL or base64) into an HTML Image object
 */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      console.warn(`[HH Goa PFP Maker] Failed to load image at: ${src}`);
      reject(err);
    };
    img.src = src;
  });
}

/**
 * Composes the final 1792x2400 PFP image with user photo and optional name text
 * @param {string} userImageSrc - The source image of the user (data URL or object URL)
 * @param {object} croppedAreaPixels - The crop coordinates from react-easy-crop { x, y, width, height }
 * @param {string} frameOverlaySrc - The path to the frame overlay image (default is '/frame-overlay.png')
 * @param {string} userName - Optional user name to draw in the yellow banner
 * @returns {Promise<Blob>} Resolves with the final composed PNG blob
 */
export async function composePFP(userImageSrc, croppedAreaPixels, frameOverlaySrc = "/%23FRAMEINGOA.svg", userName = "") {
  // Bounding dimensions of the selected poster frame
  const canvasWidth = 1792;
  const canvasHeight = 2400;

  // Create offscreen canvas
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not get 2d canvas context");
  }

  // Load images
  let userImg, frameImg, textImg, gobaImg;
  try {
    userImg = await loadImage(userImageSrc);
  } catch (err) {
    throw new Error("Failed to load your profile picture.");
  }

  try {
    frameImg = await loadImage(frameOverlaySrc);
  } catch (err) {
    console.warn("[HH Goa PFP Maker] Frame overlay image missing.");
  }

  try {
    textImg = await loadImage("/text.png");
    gobaImg = await loadImage("/goba.svg");
  } catch (err) {
    console.warn("[HH Goa PFP Maker] Logo assets missing, skipping canvas logo overlays.");
  }

  // Clear canvas
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Enable high-quality scaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Coordinates for the circular photo area in #FRAMEINGOA.svg
  // Centered horizontally at 881px, and upper-center at 830px on 1792x2400 canvas
  const centerX = 881;
  const centerY = 830;
  
  // Radius of the profile photo
  const photoRadius = 340;

  // 1. Draw the user's photo as a clipped circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, photoRadius, 0, 2 * Math.PI);
  ctx.closePath();
  ctx.clip();

  // Draw the cropped region of the user's photo
  const destX = centerX - photoRadius;
  const destY = centerY - photoRadius;
  const destWidth = photoRadius * 2;
  const destHeight = photoRadius * 2;

  ctx.drawImage(
    userImg,
    croppedAreaPixels.x,
    croppedAreaPixels.y,
    croppedAreaPixels.width,
    croppedAreaPixels.height,
    destX,
    destY,
    destWidth,
    destHeight
  );
  ctx.restore();

  // 2. Layer the frame overlay image on top if available
  if (frameImg) {
    try {
      // Create a temporary offscreen canvas to apply a transparent cutout to the frame.
      const frameCanvas = document.createElement("canvas");
      frameCanvas.width = canvasWidth;
      frameCanvas.height = canvasHeight;
      const fCtx = frameCanvas.getContext("2d");
      
      if (fCtx) {
        // Draw the frame image
        fCtx.drawImage(frameImg, 0, 0, canvasWidth, canvasHeight);
        
        // Cut out a transparent circle exactly over the landscape illustration
        fCtx.save();
        fCtx.globalCompositeOperation = "destination-out";
        fCtx.beginPath();
        // Cutout radius of 328px erases the sky/hills inside the yellow circle
        fCtx.arc(centerX, centerY, 328, 0, 2 * Math.PI);
        fCtx.closePath();
        fCtx.fill();
        fCtx.restore();
        
        // Draw the cutout frame on top of the main canvas
        ctx.drawImage(frameCanvas, 0, 0, canvasWidth, canvasHeight);
      } else {
        ctx.drawImage(frameImg, 0, 0, canvasWidth, canvasHeight);
      }
    } catch (e) {
      console.error("[HH Goa PFP Maker] Error applying cutout to frame overlay:", e);
      ctx.drawImage(frameImg, 0, 0, canvasWidth, canvasHeight);
    }
  }

  // 3. Draw the user's name inside the frame's pink banner area in the middle
  if (userName && userName.trim() !== "") {
    try {
      ctx.save();
      let fontSize = 72;
      ctx.font = `800 ${fontSize}px sans-serif`;
      
      const maxTextWidth = 720;
      const cleanName = userName.trim().toUpperCase();
      
      while (ctx.measureText(cleanName).width > maxTextWidth && fontSize > 28) {
        fontSize -= 4;
        ctx.font = `800 ${fontSize}px sans-serif`;
      }
      
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(cleanName, 881, 1320);
      ctx.restore();
    } catch (err) {
      console.error("[HH Goa PFP Maker] Error drawing user name on canvas:", err);
    }
  }

  // 5. Export as PNG blob
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Canvas toBlob failed"));
      }
    }, "image/png");
  });
}
