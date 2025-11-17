import React, { useState } from "react";
import type { StepProps } from "../../types/formData";

const ThirdStep: React.FC<StepProps> = ({ errors, onFileChange }) => {
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [albumPreviews, setAlbumPreviews] = useState<string[]>([]);

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setIconPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    onFileChange(e, "fundraiserIcon");
  };

  const handleAlbumChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const previews: string[] = [];
      const fileArray = Array.from(files);

      fileArray.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          previews.push(reader.result as string);
          if (previews.length === fileArray.length) {
            setAlbumPreviews(previews);
          }
        };
        reader.readAsDataURL(file);
      });
    }
    onFileChange(e, "imageAlbum");
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">Media</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Fundraiser Icon */}
        <div className="flex flex-col p-[10px]">
          <label htmlFor="fundraiserIcon" className="mb-2 font-medium">
            Fundraiser Icon <span className="text-red-500">*</span>
          </label>

          {/* Custom Upload Box */}
          <div
            className={`relative border-2 border-dashed rounded-lg text-center cursor-pointer hover:bg-gray-50 transition-colors ${
              errors.fundraiserIcon ? "border-red-500" : "border-gray-300"
            } ${iconPreview ? "p-0" : "p-6 min-h-[250px]"}`}
            onClick={() => document.getElementById("fundraiserIcon")?.click()}
          >
            {!iconPreview ? (
              <div className="flex flex-col items-center justify-center space-y-3">
                {/* Image Icon Placeholder */}
                <svg
                  className="w-16 h-16 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Click to upload
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    JPEG, PNG, or GIF
                  </p>
                  <p className="text-xs text-gray-500">Max 5MB</p>
                </div>
              </div>
            ) : (
              <div className="relative w-full p-4">
                <img
                  src={iconPreview}
                  alt="Fundraiser icon preview"
                  className="w-full h-auto rounded-lg"
                  style={{ maxHeight: "300px", objectFit: "contain" }}
                  onError={(e) => {
                    console.error("Image failed to load:", iconPreview);
                    e.currentTarget.style.display = "none";
                  }}
                />
                <p className="text-xs text-gray-500 mt-2">
                  Click to change image
                </p>
              </div>
            )}
            <input
              type="file"
              id="fundraiserIcon"
              name="fundraiserIcon"
              accept="image/jpeg,image/jpg,image/png,image/gif"
              onChange={handleIconChange}
              className="hidden"
            />
          </div>
          {errors.fundraiserIcon && (
            <span className="text-red-500 text-sm">
              {errors.fundraiserIcon}
            </span>
          )}
        </div>

        {/* Image Album */}
        <div className="flex flex-col md:col-span-2 p-[10px]">
          <label htmlFor="imageAlbum" className="mb-2 font-medium">
            Image Album <span className="text-red-500">*</span>
          </label>

          {/* Custom Upload Box */}
          <div
            className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50 transition-colors ${
              errors.imageAlbum ? "border-red-500" : "border-gray-300"
            }`}
            onClick={() => document.getElementById("imageAlbum")?.click()}
          >
            {albumPreviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center space-y-3">
                {/* Multiple Images Icon Placeholder */}
                <svg
                  className="w-20 h-20 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Click to upload images
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Select 1-10 images
                  </p>
                  <p className="text-xs text-gray-500">
                    JPEG, PNG, or GIF (Max 5MB each)
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {albumPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Album preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded border border-gray-300"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-4">
                  {albumPreviews.length} image
                  {albumPreviews.length !== 1 ? "s" : ""} selected - Click to
                  change
                </p>
              </div>
            )}
            <input
              type="file"
              id="imageAlbum"
              name="imageAlbum"
              accept="image/jpeg,image/jpg,image/png,image/gif"
              multiple
              onChange={handleAlbumChange}
              className="hidden"
            />
          </div>
          {errors.imageAlbum && (
            <span className="text-red-500 text-sm mt-auto flex-1">
              {errors.imageAlbum}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ThirdStep;
