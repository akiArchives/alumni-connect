import React from "react";

interface AddUpdateModalProps {
  isOpen: boolean;
  newUpdate: {
    title: string;
    date: string;
    description: string;
    images: File[];
  };
  onTitleChange: (title: string) => void;
  onDateChange: (date: string) => void;
  onDescriptionChange: (description: string) => void;
  onImagesChange: (images: File[]) => void;
  onClose: () => void;
  onCreate: () => void;
  isCreating: boolean;
}

const AddUpdateModal: React.FC<AddUpdateModalProps> = ({
  isOpen,
  newUpdate,
  onTitleChange,
  onDateChange,
  onDescriptionChange,
  onImagesChange,
  onClose,
  onCreate,
  isCreating,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-white bg-opacity-10 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[600px] shadow-2xl border border-gray-300">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          Add New Update
        </h2>

        <div className="space-y-4">
          {/* Title Input */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              Update Title
            </label>
            <input
              type="text"
              value={newUpdate.title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="w-full border rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#911515]"
              placeholder="Enter update title"
            />
          </div>

          {/* Date Input */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              value={newUpdate.date}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full border rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#911515]"
            />
          </div>

          {/* Description Input */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={newUpdate.description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full border rounded-lg p-3 h-32 resize-none focus:outline-none focus:ring-1 focus:ring-[#911515]"
              placeholder="Enter update description"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              Images
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => {
                if (e.target.files) {
                  onImagesChange(Array.from(e.target.files));
                }
              }}
              className="w-full border rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#911515]"
            />
            {newUpdate.images.length > 0 && (
              <div className="mt-2 text-sm text-gray-600">
                {newUpdate.images.length} image(s) selected
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              disabled={isCreating}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={onCreate}
              disabled={isCreating}
              className="px-6 py-2 bg-[#911515] text-white rounded-lg hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCreating ? "Creating..." : "Create Update"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddUpdateModal;
