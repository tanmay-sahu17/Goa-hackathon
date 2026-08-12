import Link from "next/link";

// Force dynamic rendering since we are reading dynamic params (base64url encoded URLs)
export const dynamic = "force-dynamic";

/**
 * Generates OpenGraph and Twitter card metadata for sharing.
 * Decodes the base64url ID containing the Vercel Blob URL.
 */
export async function generateMetadata({ params }) {
  try {
    const { id } = params;
    if (!id) {
      return {
        title: "HH Goa PFP Maker ",
        description: "Generate your custom profile picture frame for Hacker House Goa 2026!",
      };
    }

    // Decode base64url back to the original Vercel Blob image URL
    const imageUrl = Buffer.from(id, "base64url").toString("utf-8");

    return {
      title: "Hacker House Goa 2026 PFP ",
      description: "Just generated my Hacker House Goa 2026 profile picture! Frame yourself now.",
      openGraph: {
        title: "Hacker House Goa 2026 PFP ",
        description: "Just generated my Hacker House Goa 2026 profile picture! Frame yourself now.",
        images: [
          {
            url: imageUrl,
            width: 1080,
            height: 1080,
            alt: "Hacker House Goa 2026 Profile Picture",
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: "Hacker House Goa 2026 PFP ",
        description: "Just generated my Hacker House Goa 2026 profile picture! Frame yourself now.",
        images: [imageUrl],
      },
    };
  } catch (error) {
    console.error("[HH Goa PFP Maker] Metadata generation error:", error);
    return {
      title: "HH Goa PFP Maker ",
      description: "Hacker House Goa 2026 Profile Picture Frame",
    };
  }
}

export default function CardPage({ params }) {
  const { id } = params;
  let imageUrl = "";

  try {
    imageUrl = Buffer.from(id, "base64url").toString("utf-8");
  } catch (error) {
    console.error("[HH Goa PFP Maker] Failed to decode image ID:", error);
  }

  // Basic validation of the URL
  const isValidUrl = imageUrl.startsWith("http://") || imageUrl.startsWith("https://");

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 py-12 gap-4">
      {/* Background Rotating Rays */}
      <div className="rotating-rays" />

      {/* Top Combined Logo Header */}
      <div className="relative w-full max-w-[420px] flex justify-center items-center select-none pointer-events-none mb-2 px-4">
        {/* HACKER HOUSE yellow text */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/text.png"
          alt="Hacker House"
          className="w-full h-auto object-contain"
        />
        {/* goba.svg in the center overlap */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/goba.svg"
          alt="Goa"
          className="absolute w-[20%] h-auto top-[35%] left-[49.5%] -translate-x-1/2 -translate-y-1/2 drop-shadow-sm animate-pulse"
          style={{ animationDuration: "3s" }}
        />
      </div>

      {/* Main card matching layout */}
      <div
        className="group relative max-w-[420px] w-full border-[3px] border-black rounded-[24px] p-6 text-center flex flex-col items-center bg-[#EFEAD8] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-10 transition-all duration-300"
      >
        {/* Brand Heading */}
        <header className="mb-6 flex flex-col items-center z-10 relative w-full">
          <h2 className="font-bodoni text-lg text-forest font-bold uppercase tracking-wider">
            PFP Frame Generator
          </h2>
        </header>

        {/* Image Preview Container */}
        <div className="relative aspect-square w-full max-w-[280px] bg-[#F5EFDD]/20 border-2 border-black rounded-[20px] overflow-hidden mb-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] z-10">
          {isValidUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Hacker House Goa PFP"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-pink/15">
              <span className="text-pink text-3xl mb-2">⚠️</span>
              <p className="font-inter text-black text-xs font-semibold">Invalid or expired profile picture link.</p>
            </div>
          )}
        </div>

        {/* CTA to make another/own */}
        <div className="w-full space-y-4 z-10 relative">
          <Link
            href="/"
            className="block w-full py-3.5 px-6 bg-pink hover:bg-pink-hover text-white text-xs font-black rounded-xl tracking-widest uppercase font-inter border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-150"
          >
            Create Your Own PFP
          </Link>
          <p className="text-[10px] text-black/50 font-medium">
            No signup required. Fast client-side composition.
          </p>
        </div>
      </div>
    </main>
  );
}
