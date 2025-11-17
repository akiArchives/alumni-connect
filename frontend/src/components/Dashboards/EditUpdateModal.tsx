import React from "react";
import Photo from "../../assets/User-Photo.svg";
import Trash from "../../assets/Trash.svg";
import type { UpdateImage } from "../../types/update";

interface EditUpdateModalProps {
  isOpen: boolean;
  editingData: {
    title: string;
    content: string;
  };
  updateImages: UpdateImage[];
  newImages: File[];
  imagesToDelete: string[];
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onMarkImageForDeletion: (imageId: string) => void;
  onAddNewImages: (files: File[]) => void;
  onRemoveNewImage: (index: number) => void;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
}

const EditUpdateModal: React.FC<EditUpdateModalProps> = ({
  isOpen,
  editingData,
  updateImages,
  newImages,
  imagesToDelete,
  onTitleChange,
  onContentChange,
  onMarkImageForDeletion,
  onAddNewImages,
  onRemoveNewImage,
  onClose,
  onSave,
  isSaving,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-white bg-opacity-10 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[600px] shadow-2xl border border-gray-300">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          Edit Update
        </h2>

        <div className="space-y-4">
          {/* Title Input */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              Update Title
            </label>
            <input
              type="text"
              value={editingData.title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="w-full border rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#911515]"
              placeholder="Enter update title"
            />
          </div>

          {/* Description Input */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={editingData.content}
              onChange={(e) => onContentChange(e.target.value)}
              className="w-full border rounded-lg p-3 h-32 resize-none focus:outline-none focus:ring-1 focus:ring-[#911515]"
              placeholder="Enter update description"
            />
          </div>

          {/* Existing Images */}
          {updateImages.length > 0 && (
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                Current Images
              </label>
              <div className="grid grid-cols-3 gap-2">
                {updateImages.map((image) => (
                  <div
                    key={image.image_id}
                    className="relative border rounded-lg overflow-hidden"
                  >
                    <img
                      src={
                        image.file_path.startsWith("http")
                          ? image.file_path
                          : `${import.meta.env.VITE_API_URL || ""}/api/${
                              image.file_path
                            }`
                      }
                      alt={image.original_filename || "Update image"}
                      className="w-full h-24 object-cover"
                      onError={(e) => {
                        e.currentTarget.src = Photo;
                      }}
                    />
                    <button
                      onClick={() => {
                        if (!imagesToDelete.includes(image.image_id)) {
                          onMarkImageForDeletion(image.image_id);
                        }
                      }}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded hover:bg-red-600"
                      title="Delete image"
                    >
                      <img
                        src={Trash}
                        alt="Delete"
                        className="w-3 h-3 brightness-0 invert"
                      />
                    </button>
                    {imagesToDelete.includes(image.image_id) && (
                      <div className="absolute inset-0 bg-red-500 bg-opacity-50 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">
                          Will be deleted
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload New Images */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              Add New Images
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  const filesArray = Array.from(e.target.files);
                  onAddNewImages(filesArray);
                }
                e.target.value = "";
              }}
              className="w-full border rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#911515]"
            />
            {newImages.length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {newImages.map((file, index) => (
                  <div
                    key={index}
                    className="relative border rounded-lg overflow-hidden"
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-24 object-cover"
                    />
                    <button
                      onClick={() => onRemoveNewImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded hover:bg-red-600"
                      title="Remove image"
                    >
                      <img
                        src={Trash}
                        alt="Remove"
                        className="w-3 h-3 brightness-0 invert"
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              disabled={isSaving}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={isSaving}
              className="px-6 py-2 bg-[#911515] text-white rounded-lg hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "Save Update"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUpdateModal;
