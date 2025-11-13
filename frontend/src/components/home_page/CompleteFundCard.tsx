import type { Fundraiser } from "../../types/fundraiser.ts";
import { formatMoney } from "../../utils/fundraiserUtils.ts";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

interface CardProp {
  fundraiser: Fundraiser;
  reversed: boolean;
}

const CompleteFundCard = ({ fundraiser, reversed }: CardProp) => {
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Get all images - icon plus album images
  const images = [
    fundraiser.image || "/images/Placeholder Alt..png",
    ...(fundraiser.album_images?.map(img => img.file_path) || [])
  ].filter(Boolean);

  const handleCardClick = () => {
    // Navigate to fundraiser details page with the fundraiser ID
    navigate(`/fundraiser/${fundraiser.fundraiser_id}`);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToImage = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(index);
  };

  return (
    <div
      className={`completed-card flex flex-col ${
        reversed ? "lg:flex-row-reverse" : "lg:flex-row"
      } gap-4 md:gap-[57px] p-4`}
    >
      {/* Carousel Section */}
      <div className="aspect-4/3 md:aspect-video w-full lg:w-[500px] relative group">
        <img
          src={images[currentImageIndex]}
          alt={`${fundraiser.title} - Image ${currentImageIndex + 1}`}
          className="object-cover w-full h-full"
          onError={(e) => {
            e.currentTarget.src = "/images/Placeholder Alt..png";
          }}
        />

        {/* Navigation Arrows - Only show if there are multiple images */}
        {images.length > 1 && (
          <>
            {/* Previous Button */}
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Previous image"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            {/* Next Button */}
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Next image"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>

            {/* Dots Indicator */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => goToImage(index, e)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentImageIndex
                      ? "bg-white w-6"
                      : "bg-white/50 hover:bg-white/75"
                  }`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>

            {/* Image Counter */}
            <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
              {currentImageIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>
      <div
        className={`flex flex-1 flex-col gap-[42px] min-w-0 ${
          reversed
            ? "lg:items-end lg:text-right"
            : "lg:items-start lg:text-left"
        } p-[9px]`}
      >
        <div className="flex flex-col gap-2.5 w-full overflow-hidden">
          <h2 className="wrap-break-word ">{fundraiser.title}</h2>
          <h3 className="wrap-break-word">
            Raised a total of {formatMoney(fundraiser.money_raised)}
          </h3>
          <p className="wrap-break-word">{fundraiser.description}</p>
        </div>

        <button
          className="flex-nowrap button mt-auto self-center md:self-auto "
          onClick={handleCardClick}
        >
          View Updates
        </button>
      </div>
    </div>
  );
};

export default CompleteFundCard;
