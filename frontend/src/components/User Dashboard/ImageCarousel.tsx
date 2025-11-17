import React from "react";
import Photo from "../../assets/User-Photo.svg";
import Trash from "../../assets/Trash.svg";
import type { FundraiserImage } from "../../types/fundraiser";

interface ImageCarouselProps {
  images: FundraiserImage[];
  currentIndex: number;
  isEditMode: boolean;
  onPrev: () => void;
  onNext: () => void;
  onDelete: (imageId: string) => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  newImages: File[];
  onRemoveNewImage: (index: number) => void;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  currentIndex,
  isEditMode,
  onPrev,
  onNext,
  onDelete,
  onUpload,
  newImages,
  onRemoveNewImage,
}) => {
  return (
    <div className="w-[593px] h-[236px] border rounded-lg bg-gray-100 flex flex-col relative">
      {/* Carousel Container */}
      <div className="flex-1 flex items-center justify-between px-4 relative overflow-hidden">
        {images.length > 0 ? (
          <>
            {/* Display current image */}
            <img
              src={
                images[currentIndex].file_path.startsWith("http")
                  ? images[currentIndex].file_path
                  : `${import.meta.env.VITE_API_URL || ""}/api/${
                      images[currentIndex].file_path
                    }`
              }
              alt={images[currentIndex].original_filename || "Fundraiser image"}
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                console.error("Image failed to load:", images[currentIndex].file_path);
                e.currentTarget.src = Photo;
              }}
            />

            {/* Delete button for current image (only in edit mode) */}
            {isEditMode && (
              <button
                onClick={() => onDelete(images[currentIndex].image_id)}
                className="absolute top-2 right-2 z-10 bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-all"
                title="Delete this image"
              >
                <img src={Trash} alt="Delete" className="w-4 h-4" />
              </button>
            )}

            {/* Navigation buttons - only show if more than 1 image */}
            {images.length > 1 && (
              <>
                <button
                  onClick={onPrev}
                  className="relative z-10 text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition-all px-4 py-2"
                >
                  ‹
                </button>

                {/* Image counter */}
                <div className="absolute bottom-2 right-2 z-10 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
                  {currentIndex + 1} / {images.length}
                </div>

                <button
                  onClick={onNext}
                  className="relative z-10 text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition-all px-4 py-2"
                >
                  ›
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {/* No images placeholder */}
            <button
              className="text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition-all px-4 py-2 opacity-50"
              disabled
            >
              ‹
            </button>
            <div className="flex flex-col items-center text-gray-400">
              <div className="w-10 h-10 border rounded-full mb-2 flex items-center justify-center">
                ⛶
              </div>
              <p className="text-sm">No images</p>
            </div>
            <button
              className="text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition-all px-4 py-2 opacity-50"
              disabled
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Upload/Preview Section (only in edit mode) */}
      {isEditMode && (
        <div className="border-t border-gray-300 p-2">
          <div className="flex items-center gap-2">
            <label className="flex-1 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onUpload}
                className="hidden"
              />
              <div className="bg-[#911515] text-white text-xs px-3 py-2 rounded-lg hover:bg-red-800 text-center">
                + Add Images
              </div>
            </label>

            {/* Show count of new images to upload */}
            {newImages.length > 0 && (
              <span className="text-xs text-gray-600">
                {newImages.length} new image
                {newImages.length > 1 ? "s" : ""} to upload
              </span>
            )}
          </div>

          {/* Preview new images */}
          {newImages.length > 0 && (
            <div className="mt-2 flex gap-2 overflow-x-auto">
              {newImages.map((file, index) => (
                <div key={index} className="relative flex-shrink-0">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Preview ${index + 1}`}
                    className="w-16 h-16 object-cover rounded border"
                  />
                  <button
                    onClick={() => onRemoveNewImage(index)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                    title="Remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageCarousel;
