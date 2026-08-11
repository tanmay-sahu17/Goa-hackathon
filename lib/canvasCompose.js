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
export async function composePFP(userImageSrc, croppedAreaPixels, frameOverlaySrc = "/frame-overlay.png", userName = "") {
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

  // Coordinates of the white circle badge on the left-center of the poster
  const centerX = 569;
  const centerY = 1203;
  
  // Radius of the profile photo. Sized slightly larger than cutout to bleed seamlessly under the gold border.
  const photoRadius = 285; 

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
      // This allows solid JPEGs (which don't natively support transparency) to be used as frames.
      const frameCanvas = document.createElement("canvas");
      frameCanvas.width = canvasWidth;
      frameCanvas.height = canvasHeight;
      const fCtx = frameCanvas.getContext("2d");
      
      if (fCtx) {
        // Draw the frame image
        fCtx.drawImage(frameImg, 0, 0, canvasWidth, canvasHeight);
        
        // Cut out a transparent circle exactly over the white circle badge
        fCtx.save();
        fCtx.globalCompositeOperation = "destination-out";
        fCtx.beginPath();
        // Cutout radius of 270px erases the white center of the badge, leaving the golden border intact
        fCtx.arc(centerX, centerY, 270, 0, 2 * Math.PI);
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

  // 3. Draw the combined logo inside the ribbon banner at the top of the poster
  if (textImg && gobaImg) {
    try {
      // Center of the empty pink ribbon is (896, 254)
      const ribbonCenterX = 896;
      const ribbonCenterY = 254;

      // Scale yellow HACKER HOUSE text to fit inside the ribbon.
      // Adjusted logoWidth to 780px (from 920px) to prevent layout overflow and give elegant padding.
      const logoWidth = 780; 
      const logoHeight = logoWidth * (textImg.naturalHeight / textImg.naturalWidth);
      const logoX = ribbonCenterX - logoWidth / 2;
      const logoY = ribbonCenterY - logoHeight / 2;

      ctx.drawImage(textImg, logoX, logoY, logoWidth, logoHeight);

      // Draw goba.svg in the center overlap (slightly shifted up like the web layout)
      const gobaWidth = logoWidth * 0.20; // 20% width of the main logo
      const gobaHeight = gobaWidth * (gobaImg.naturalHeight / gobaImg.naturalWidth);
      const gobaX = ribbonCenterX - gobaWidth / 2;
      const gobaY = 247 - gobaHeight / 2;

      ctx.drawImage(gobaImg, gobaX, gobaY, gobaWidth, gobaHeight);
    } catch (err) {
      console.error("[HH Goa PFP Maker] Error overlaying logo on canvas:", err);
    }
  }

  // 4. Draw the user's name inside the yellow rectangular banner at the bottom
  if (userName && userName.trim() !== "") {
    try {
      ctx.save();
      // Start with a standard elegant font size that leaves safe margins in the 312px height
      let fontSize = 95; 
      ctx.font = `800 ${fontSize}px sans-serif`;
      
      // Auto-scale font size if the name exceeds the box's horizontal bounds (1254px width with margins)
      const maxTextWidth = 1120;
      const cleanName = userName.trim().toUpperCase();
      
      while (ctx.measureText(cleanName).width > maxTextWidth && fontSize > 40) {
        fontSize -= 5;
        ctx.font = `800 ${fontSize}px sans-serif`;
      }
      
      // Configure typography settings (set AFTER font configuration to prevent browser reset bugs)
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0B5C36"; // dark forest green
      
      // Draw name text centered in the name box coordinates (896, 2200)
      ctx.fillText(cleanName, 896, 2200);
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
