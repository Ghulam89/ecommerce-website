import React from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const Banner = () => {
  const { settings, assetUrl } = useSiteSettings();
  const banners = settings?.banners ?? [];
  const sorted = Array.isArray(banners) ? [...banners].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : [];
  const slides =
    sorted.length > 0
      ? sorted.map((b) => assetUrl(b.url))
      : [];

  return (
    <div className="relative w-full min-h-[70vh] sm:min-h-[75vh] md:min-h-[80vh]">
      <Carousel
        autoPlay
        infiniteLoop
        showStatus={false}
        showIndicators={false}
        showThumbs={false}
        interval={3000}
        className="banner-carousel"
      >
        {slides.map((src, i) => (
          <div key={i} className="banner-slide-inner">
            <img
              src={src}
              alt={`Banner ${i + 1}`}
              className="w-full h-full min-h-[400px] object-cover object-center"
              onError={(e) => {
                console.warn("Banner image failed to load:", src);
              }}
            />
          </div>
        ))}
      </Carousel>
      <div className="w-full h-40 bg-gradient-to-t from-[#ffffff] to-transparent absolute bottom-0 z-20 pointer-events-none" />
    </div>
  );
};

export default Banner;
