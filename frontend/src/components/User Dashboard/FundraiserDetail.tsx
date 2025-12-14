import React, { useState, useEffect } from "react";
import Photo from "../../assets/User-Photo.svg";
import Trash from "../../assets/Trash.svg";
import Save from "../../assets/Save.svg";
import type { FundraiserUI } from "./types";
import type { Update, UpdateImage } from "../../types/update";
import ImageCarousel from "./ImageCarousel";
import UpdatesList from "./UpdatesList";
import AddUpdateModal from "./AddUpdateModal";
import EditUpdateModal from "./EditUpdateModal";
import {
  getFundraiser,
  updateFundraiser,
  uploadFundraiserImages,
  uploadFundraiserIcon,
  deleteFundraiserImage,
  getFundraiserUpdates,
  updateUpdate,
  createUpdate,
  deleteUpdate,
  getUpdateImages,
  uploadUpdateImages,
  deleteUpdateImage,
} from "../../services/api";
import { useToast } from "../../utils/toast_context";

interface FundraiserDetailProps {
  fundraiser: FundraiserUI | null;
  isEditMode: boolean;
  onClose: () => void;
  onSave: (updated: FundraiserUI) => void;
  onDelete: (fundraiser: FundraiserUI) => void;
  onCancel: () => void;
}

const FundraiserDetail: React.FC<FundraiserDetailProps> = ({
  fundraiser: initialFundraiser,
  isEditMode: initialEditMode,
  onClose,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [fundraiser, setFundraiser] = useState<FundraiserUI | null>(initialFundraiser);
  const [isEditMode, setIsEditMode] = useState(initialEditMode);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [newProfileIcon, setNewProfileIcon] = useState<File | null>(null);
  const [profileIconPreview, setProfileIconPreview] = useState<string | null>(null);

  // Update modal states
  const [showAddUpdateModal, setShowAddUpdateModal] = useState(false);
  const [showEditUpdateModal, setShowEditUpdateModal] = useState(false);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [editingUpdateData, setEditingUpdateData] = useState<{
    title: string;
    content: string;
  }>({ title: "", content: "" });
  const [updateImages, setUpdateImages] = useState<UpdateImage[]>([]);
  const [newUpdateImages, setNewUpdateImages] = useState<File[]>([]);
  const [updateImagesToDelete, setUpdateImagesToDelete] = useState<string[]>([]);
  const [newUpdate, setNewUpdate] = useState({
    title: "",
    date: "",
    description: "",
    images: [] as File[],
  });
  const [isSavingUpdate, setIsSavingUpdate] = useState(false);
  const [isCreatingUpdate, setIsCreatingUpdate] = useState(false);

  const { showToast } = useToast()

  useEffect(() => {
    setFundraiser(initialFundraiser);
    setIsEditMode(initialEditMode);
  }, [initialFundraiser, initialEditMode]);

  useEffect(() => {
    const fetchUpdates = async () => {
      if (!fundraiser) {
        setUpdates([]);
        return;
      }

      try {
        const fetchedUpdates = await getFundraiserUpdates(fundraiser.id);
        setUpdates(fetchedUpdates);
      } catch (err) {
        console.error("Failed to fetch updates:", err);
        setUpdates([]);
      }
    };
    fetchUpdates();
  }, [fundraiser]);

  const handleSave = async () => {
    if (!fundraiser) return;

    try {
      const title = fundraiser.title?.trim() || "";
      const description = fundraiser.description?.trim() || "";

      if (!title || !description) {
        showToast("danger","Title and description are required.");
        return;
      }

      if (fundraiser.goalType === "money" && !fundraiser.goalMoney) {
        showToast("danger","Goal amount is required for money-based fundraisers.");
        return;
      }

      if (fundraiser.goalType === "date" && !fundraiser.goalDate) {
        showToast("danger","Goal date is required for date-based fundraisers.");
        return;
      }

      const payload: Record<string, unknown> = {
        title,
        description,
        image: fundraiser.image || null,
        fundraiser_status: fundraiser.status.toLowerCase(),
      };

      if (fundraiser.goalType === "money") {
        payload.goal_money = fundraiser.goalMoney;
      } else {
        payload.goal_date = fundraiser.goalDate;
      }

      await updateFundraiser(fundraiser.id, payload);

      if (imagesToDelete.length > 0) {
        for (const imageId of imagesToDelete) {
          try {
            await deleteFundraiserImage(imageId);
          } catch (err) {
            console.error(`Failed to delete image ${imageId}:`, err);
          }
        }
      }

      if (newImages.length > 0) {
        try {
          await uploadFundraiserImages(fundraiser.id, newImages);
        } catch (err) {
          console.error("Failed to upload images:", err);
        }
      }

      if (newProfileIcon) {
        try {
          const result = await uploadFundraiserIcon(fundraiser.id, newProfileIcon);
          if (result.image_url) {
            fundraiser.image = result.image_url;
          }
        } catch (err) {
          console.error("Failed to upload profile icon:", err);
        }
      }

      const verifyFundraiser = await getFundraiser(fundraiser.id);
      const updatedFundraiser: FundraiserUI = {
        ...fundraiser,
        goal:
          fundraiser.goalType === "money" && fundraiser.goalMoney
            ? `PHP ${fundraiser.goalMoney.toLocaleString()}`
            : fundraiser.goalDate || "-",
        endDate: fundraiser.goalDate || "",
        albumImages: verifyFundraiser.album_images || fundraiser.albumImages,
      };

      onSave(updatedFundraiser);
      setNewImages([]);
      setImagesToDelete([]);
      setNewProfileIcon(null);
      setProfileIconPreview(null);
      setCurrentImageIndex(0);
      showToast("success","Fundraiser updated successfully!");
    } catch (err) {
      console.error("Failed to update fundraiser:", err);
      showToast("danger","Failed to update fundraiser");
    }
  };

  const handleCreateUpdate = async () => {
    if (!fundraiser || isCreatingUpdate) return;

    setIsCreatingUpdate(true);
    try {
      const title = newUpdate.title.trim();
      const content = newUpdate.description.trim();

      if (!title || !content) {
        showToast("danger","Title and description are required.");
        setIsCreatingUpdate(false);
        return;
      }

      const createdUpdate = await createUpdate(fundraiser.id, { title, content });
      const createdUpdateId = createdUpdate.update_id;

      if (newUpdate.images.length > 0) {
        try {
          await uploadUpdateImages(createdUpdateId, newUpdate.images);
        } catch (err) {
          console.error("Failed to upload images:", err);
        }
      }

      const fetchedUpdates = await getFundraiserUpdates(fundraiser.id);
      setUpdates(fetchedUpdates);
      setShowAddUpdateModal(false);
      setNewUpdate({ title: "", date: "", description: "", images: [] });
      showToast("success","Update created successfully!");
    } catch (err) {
      console.error("Failed to create update:", err);
      showToast("danger","Failed to create update");
    } finally {
      setIsCreatingUpdate(false);
    }
  };

  const handleStartEditUpdate = async (update: Update) => {
    setEditingUpdateId(update.update_id);
    setEditingUpdateData({ title: update.title, content: update.content });

    try {
      const images = await getUpdateImages(update.update_id);
      setUpdateImages(images);
    } catch (err) {
      console.error("Failed to fetch update images:", err);
      setUpdateImages([]);
    }

    setNewUpdateImages([]);
    setUpdateImagesToDelete([]);
    setShowEditUpdateModal(true);
  };

  const handleUpdateSave = async (updateId: string) => {
    if (!fundraiser || isSavingUpdate) return;

    setIsSavingUpdate(true);
    try {
      await updateUpdate(updateId, editingUpdateData);

      if (updateImagesToDelete.length > 0) {
        for (const imageId of updateImagesToDelete) {
          try {
            await deleteUpdateImage(imageId);
          } catch (err) {
            console.error(`Failed to delete image ${imageId}:`, err);
          }
        }
      }

      if (newUpdateImages.length > 0) {
        try {
          await uploadUpdateImages(updateId, newUpdateImages);
        } catch (err) {
          console.error("Failed to upload images:", err);
        }
      }

      const fetchedUpdates = await getFundraiserUpdates(fundraiser.id);
      setUpdates(fetchedUpdates);
      setEditingUpdateId(null);
      setEditingUpdateData({ title: "", content: "" });
      setUpdateImages([]);
      setNewUpdateImages([]);
      setUpdateImagesToDelete([]);
      setShowEditUpdateModal(false);
      showToast("success","Update saved successfully!");
    } catch (err) {
      console.error("Failed to save update:", err);
      showToast("danger","Failed to save update");
    } finally {
      setIsSavingUpdate(false);
    }
  };

  const handleDeleteUpdate = async (updateId: string, updateTitle: string) => {
    if (!fundraiser) return;
    if (!window.confirm(`Are you sure you want to delete "${updateTitle}"?`)) return;

    try {
      await deleteUpdate(updateId);
      const fetchedUpdates = await getFundraiserUpdates(fundraiser.id);
      setUpdates(fetchedUpdates);
      showToast("success","Update deleted successfully!");
    } catch (err) {
      console.error("Failed to delete update:", err);
      showToast("danger","Failed to delete update");
    }
  };

  if (!fundraiser) {
    return (
      <section className="bg-white rounded-xl shadow border border-gray-200 p-6 w-[1511px] mx-auto mt-10">
        <p className="text-gray-500 text-center mt-20">
          Click a fundraiser to view or edit it.
        </p>
      </section>
    );
  }

  return (
    <>
      {/* Edit Fundraiser Modal */}
      {isEditMode && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8 border border-gray-200">
            {/* Modal Header */}
            <div className="sticky top-0 bg-[#8B0000] px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <h2 className="text-2xl font-bold text-white">Edit Fundraiser</h2>
              <button
                onClick={() => {
                  setIsEditMode(false);
                  onCancel();
                }}
                className="text-white hover:text-gray-200 text-3xl font-bold leading-none transition-colors"
              >
                ×
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="p-6 space-y-6 max-h-[calc(90vh-160px)] overflow-y-auto">
              {/* Title & Profile Row */}
              <div className="flex items-start gap-4">
                <div className="relative w-[70px] h-[70px] rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center flex-shrink-0 shadow-md border-2 border-white group">
                  <img
                    src={profileIconPreview || fundraiser.image || Photo}
                    alt="User Profile"
                    className="w-full h-full object-cover rounded-full"
                  />
                  <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                    <label htmlFor="profile-icon-upload" className="cursor-pointer text-white text-xs font-semibold">
                      Change
                    </label>
                    <input
                      id="profile-icon-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setNewProfileIcon(file);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProfileIconPreview(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="flex flex-col flex-1">
                  <label className="font-semibold text-gray-800 mb-2">
                    Fundraiser Title
                  </label>
                  <input
                    type="text"
                    value={fundraiser.title}
                    onChange={(e) =>
                      setFundraiser((prev) =>
                        prev ? { ...prev, title: e.target.value } : prev
                      )
                    }
                    className="w-full border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-[#8B0000] transition-all"
                    placeholder="Enter fundraiser title"
                  />
                </div>
              </div>

              {/* Fundraiser Type & Goal */}
              <div className="flex flex-col bg-gray-50 p-4 rounded-lg border border-gray-200">
                <label className="font-semibold text-gray-800 mb-3">Fundraiser Type & Goal</label>
                <div className="flex items-center gap-6 mb-3">
                  <label className="flex items-center gap-2 text-gray-700 font-medium cursor-pointer hover:text-[#8B0000] transition-colors">
                    <input
                      type="radio"
                      name="fundType"
                      checked={fundraiser.goalType === "money"}
                      onChange={() =>
                        setFundraiser((prev) =>
                          prev ? { ...prev, goalType: "money" } : prev
                        )
                      }
                      className="w-4 h-4 text-[#8B0000] focus:ring-[#8B0000] cursor-pointer"
                    />
                    Goal Based
                  </label>
                  <label className="flex items-center gap-2 text-gray-700 font-medium cursor-pointer hover:text-[#8B0000] transition-colors">
                    <input
                      type="radio"
                      name="fundType"
                      checked={fundraiser.goalType === "date"}
                      onChange={() =>
                        setFundraiser((prev) =>
                          prev ? { ...prev, goalType: "date" } : prev
                        )
                      }
                      className="w-4 h-4 text-[#8B0000] focus:ring-[#8B0000] cursor-pointer"
                    />
                    Duration Based
                  </label>
                </div>
                {fundraiser.goalType === "money" ? (
                  <input
                    type="number"
                    value={fundraiser.goalMoney ?? ""}
                    onChange={(e) =>
                      setFundraiser((prev) =>
                        prev ? { ...prev, goalMoney: Number(e.target.value) } : prev
                      )
                    }
                    placeholder="Target Amount (₱)"
                    className="w-full border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-[#8B0000] transition-all bg-white"
                  />
                ) : (
                  <input
                    type="date"
                    value={fundraiser.goalDate ?? ""}
                    onChange={(e) =>
                      setFundraiser((prev) =>
                        prev ? { ...prev, goalDate: e.target.value } : prev
                      )
                    }
                    className="w-full border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-[#8B0000] transition-all bg-white"
                  />
                )}
              </div>

              {/* Image Carousel */}
              <div className="flex flex-col">
                <ImageCarousel
                  images={fundraiser.albumImages}
                  currentIndex={currentImageIndex}
                  isEditMode={isEditMode}
                  onPrev={() =>
                    setCurrentImageIndex((prev) =>
                      prev === 0 ? fundraiser.albumImages.length - 1 : prev - 1
                    )
                  }
                  onNext={() =>
                    setCurrentImageIndex((prev) =>
                      prev === fundraiser.albumImages.length - 1 ? 0 : prev + 1
                    )
                  }
                  onDelete={(imageId) => {
                    setImagesToDelete((prev) => [...prev, imageId]);
                    setFundraiser((prev) => {
                      if (!prev) return prev;
                      return {
                        ...prev,
                        albumImages: prev.albumImages.filter(
                          (img) => img.image_id !== imageId
                        ),
                      };
                    });
                    if (currentImageIndex >= fundraiser.albumImages.length - 1) {
                      setCurrentImageIndex(
                        Math.max(0, fundraiser.albumImages.length - 2)
                      );
                    }
                  }}
                  onUpload={(e) => {
                    const files = e.target.files;
                    if (!files) return;
                    const fileArray = Array.from(files);
                    setNewImages((prev) => [...prev, ...fileArray]);
                    e.target.value = "";
                  }}
                  newImages={newImages}
                  onRemoveNewImage={(index) =>
                    setNewImages((prev) => prev.filter((_, i) => i !== index))
                  }
                />
              </div>

              {/* Description */}
              <div className="flex flex-col">
                <label className="font-semibold text-gray-800 mb-2">
                  Description
                </label>
                <textarea
                  value={fundraiser.description}
                  onChange={(e) =>
                    setFundraiser((prev) =>
                      prev ? { ...prev, description: e.target.value } : prev
                    )
                  }
                  className="w-full border-2 border-gray-300 rounded-lg p-3 h-32 resize-none focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-[#8B0000] transition-all"
                  placeholder="Describe your fundraiser..."
                />
              </div>

              {/* Updates */}
              <UpdatesList
                updates={updates}
                isEditMode={isEditMode}
                onEdit={handleStartEditUpdate}
                onDelete={handleDeleteUpdate}
              />

              {/* Add Update Button */}
              <div className="flex justify-start">
                <button
                  onClick={() => setShowAddUpdateModal(true)}
                  className="bg-gradient-to-r from-[#8B0000] to-[#A91D1D] text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:shadow-lg hover:scale-105 transition-all shadow font-semibold"
                  title="Add new update"
                >
                  <span className="text-xl font-light">+</span>
                  Add Update
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-300 px-6 py-4 flex justify-between items-center rounded-b-2xl">
              <button
                onClick={() => onDelete(fundraiser)}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 hover:shadow-lg flex items-center gap-2 transition-all font-semibold"
              >
                <img src={Trash} alt="Delete" className="w-4 h-4 brightness-0 invert" />
                Delete Fundraiser
              </button>
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    onCancel();
                  }}
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 hover:shadow-lg transition-all font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-gradient-to-r from-[#8B0000] to-[#A91D1D] text-white rounded-lg hover:shadow-lg hover:scale-105 flex items-center gap-2 transition-all font-semibold"
                >
                  <img src={Save} alt="Save" className="w-4 h-4 brightness-0 invert" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Mode */}
      {!isEditMode && (
        <section className="bg-white rounded-xl shadow border border-gray-200 p-6 w-[1511px] mx-auto mt-10">
          <div className="p-4 flex flex-col space-y-[15px]">
            {/* Title & Profile Row */}
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 w-[68%]">
                <div className="w-[80px] h-[80px] rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-4xl">
                  <img
                    src={fundraiser.image || Photo}
                    alt="User Profile"
                    className="w-[60px] h-[63px] object-cover rounded-full"
                  />
                </div>
                <div className="flex flex-col w-full">
                  <label className="font-medium text-gray-700 mb-1">
                    Fundraiser Title
                  </label>
                  <input
                    type="text"
                    value={fundraiser.title}
                    disabled
                    className="w-full border rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-[#911515] h-[40px] bg-gray-50"
                  />
                </div>
              </div>

              <div className="flex flex-col w-[334px] h-[40px] ml-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 text-gray-700">
                      <input
                        type="radio"
                        name="fundType"
                        checked={fundraiser.goalType === "money"}
                        disabled
                      />
                      Goal Based
                    </label>
                    <label className="flex items-center gap-2 text-gray-700">
                      <input
                        type="radio"
                        name="fundType"
                        checked={fundraiser.goalType === "date"}
                        disabled
                      />
                      Duration Based
                    </label>
                  </div>
                </div>
                {fundraiser.goalType === "money" ? (
                  <input
                    type="number"
                    value={fundraiser.goalMoney ?? ""}
                    disabled
                    placeholder="Target Amount (₱)"
                    className="border rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-[#911515] h-[40px] bg-gray-50"
                  />
                ) : (
                  <input
                    type="date"
                    value={fundraiser.goalDate ?? ""}
                    disabled
                    className="border rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-[#911515] h-[40px] bg-gray-50"
                  />
                )}
              </div>
            </div>

            {/* Image + Description */}
            <div className="flex gap-6">
              <ImageCarousel
                images={fundraiser.albumImages}
                currentIndex={currentImageIndex}
                isEditMode={false}
                onPrev={() =>
                  setCurrentImageIndex((prev) =>
                    prev === 0 ? fundraiser.albumImages.length - 1 : prev - 1
                  )
                }
                onNext={() =>
                  setCurrentImageIndex((prev) =>
                    prev === fundraiser.albumImages.length - 1 ? 0 : prev + 1
                  )
                }
                onDelete={() => {}}
                onUpload={() => {}}
                newImages={[]}
                onRemoveNewImage={() => {}}
              />

              <div className="w-[828px]">
                <label className="font-semibold text-gray-700 mb-1 block">
                  Description
                </label>
                <textarea
                  value={fundraiser.description}
                  disabled
                  className="w-full border rounded-lg p-3 h-48 resize-none focus:outline-none focus:ring-1 focus:ring-[#911515] bg-gray-50"
                />
              </div>
            </div>

            {/* Updates */}
            <UpdatesList
              updates={updates}
              isEditMode={false}
              onEdit={handleStartEditUpdate}
              onDelete={handleDeleteUpdate}
            />

            {/* Action Buttons */}
            <div className="flex justify-end gap-[15px]">
              <button
                onClick={onClose}
                className="text-[16px] w-[113px] h-[37px] bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center justify-center gap-2"
              >
                Close
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Add Update Modal */}
      <AddUpdateModal
        isOpen={showAddUpdateModal}
        newUpdate={newUpdate}
        onTitleChange={(title) => setNewUpdate((prev) => ({ ...prev, title }))}
        onDateChange={(date) => setNewUpdate((prev) => ({ ...prev, date }))}
        onDescriptionChange={(description) =>
          setNewUpdate((prev) => ({ ...prev, description }))
        }
        onImagesChange={(images) => setNewUpdate((prev) => ({ ...prev, images }))}
        onClose={() => {
          setShowAddUpdateModal(false);
          setNewUpdate({ title: "", date: "", description: "", images: [] });
        }}
        onCreate={handleCreateUpdate}
        isCreating={isCreatingUpdate}
      />

      {/* Edit Update Modal */}
      <EditUpdateModal
        isOpen={showEditUpdateModal}
        editingData={editingUpdateData}
        updateImages={updateImages}
        newImages={newUpdateImages}
        imagesToDelete={updateImagesToDelete}
        onTitleChange={(title) =>
          setEditingUpdateData((prev) => ({ ...prev, title }))
        }
        onContentChange={(content) =>
          setEditingUpdateData((prev) => ({ ...prev, content }))
        }
        onMarkImageForDeletion={(imageId) => {
          if (!updateImagesToDelete.includes(imageId)) {
            setUpdateImagesToDelete((prev) => [...prev, imageId]);
          }
        }}
        onAddNewImages={(files) =>
          setNewUpdateImages((prev) => [...prev, ...files])
        }
        onRemoveNewImage={(index) =>
          setNewUpdateImages((prev) => prev.filter((_, i) => i !== index))
        }
        onClose={() => {
          setEditingUpdateId(null);
          setEditingUpdateData({ title: "", content: "" });
          setUpdateImages([]);
          setNewUpdateImages([]);
          setUpdateImagesToDelete([]);
          setShowEditUpdateModal(false);
        }}
        onSave={() => handleUpdateSave(editingUpdateId!)}
        isSaving={isSavingUpdate}
      />
    </>
  );
};

export default FundraiserDetail;
