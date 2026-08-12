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
 * Composes the final 1080x1080 square PFP image with user photo and border
 * @param {string} userImageSrc - The source image of the user (data URL or object URL)
 * @returns {Promise<Blob>} Resolves with the final composed PNG blob
 */
export async function composePFP(userImageSrc) {
  const canvasWidth = 1080;
  const canvasHeight = 1080;

  // Create offscreen canvas
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not get 2d canvas context");
  }

  // Load images
  let userImg, textImg, gobaImg;
  try {
    userImg = await loadImage(userImageSrc);
  } catch (err) {
    throw new Error("Failed to load your profile picture.");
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

  // 1. Calculate smart crop using smartcrop.js for face-aware centering
  let crop = { x: 0, y: 0, width: userImg.width, height: userImg.height };
  try {
    const smartcrop = (await import("smartcrop")).default;
    const result = await smartcrop.crop(userImg, { width: canvasWidth, height: canvasHeight });
    crop = result.topCrop;
  } catch (err) {
    console.error("[HH Goa PFP Maker] Smartcrop failed, falling back to center crop:", err);
    const imgSize = Math.min(userImg.width, userImg.height);
    crop = {
      x: (userImg.width - imgSize) / 2,
      y: (userImg.height - imgSize) / 2,
      width: imgSize,
      height: imgSize
    };
  }
  
  ctx.drawImage(
    userImg,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvasWidth,
    canvasHeight
  );

  // 2. Draw branded border
  const borderWidth = 36;
  ctx.strokeStyle = "#0B5C36"; // Forest Green
  ctx.lineWidth = borderWidth;
  ctx.strokeRect(borderWidth / 2, borderWidth / 2, canvasWidth - borderWidth, canvasHeight - borderWidth);

  const innerBorderWidth = 14;
  ctx.strokeStyle = "#F5C518"; // Gold
  ctx.lineWidth = innerBorderWidth;
  ctx.strokeRect(
    borderWidth + innerBorderWidth / 2, 
    borderWidth + innerBorderWidth / 2, 
    canvasWidth - borderWidth * 2 - innerBorderWidth, 
    canvasHeight - borderWidth * 2 - innerBorderWidth
  );

  // 3. Draw logos at the bottom center inside a pill
  if (textImg && gobaImg) {
    try {
      const pillWidth = 560;
      const pillHeight = 110;
      const pillX = canvasWidth / 2 - pillWidth / 2;
      const pillY = canvasHeight - borderWidth - innerBorderWidth - 140;
      
      // Draw background pill
      ctx.fillStyle = "#F5EFDD"; // Cream
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(pillX, pillY, pillWidth, pillHeight, 55);
      } else {
        ctx.rect(pillX, pillY, pillWidth, pillHeight);
      }
      ctx.fill();
      ctx.strokeStyle = "#0B5C36";
      ctx.lineWidth = 6;
      ctx.stroke();

      // Draw HACKER HOUSE text
      const logoWidth = 440;
      const logoHeight = logoWidth * (textImg.naturalHeight / textImg.naturalWidth);
      const logoX = canvasWidth / 2 - logoWidth / 2;
      const logoY = pillY + pillHeight / 2 - logoHeight / 2;
      ctx.drawImage(textImg, logoX, logoY, logoWidth, logoHeight);

      // Draw goba.svg in the center overlap
      const gobaWidth = logoWidth * 0.20;
      const gobaHeight = gobaWidth * (gobaImg.naturalHeight / gobaImg.naturalWidth);
      const gobaX = canvasWidth / 2 - gobaWidth / 2;
      const gobaY = pillY + pillHeight / 2 - gobaHeight / 2 - 4;
      ctx.drawImage(gobaImg, gobaX, gobaY, gobaWidth, gobaHeight);

    } catch (err) {
      console.error("[HH Goa PFP Maker] Error overlaying logo on canvas:", err);
    }
  }

  // 4. Export as PNG blob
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
