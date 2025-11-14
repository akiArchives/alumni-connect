import React, { useEffect, useRef, useState } from "react";
import Navbar from "../Header";
import Photo from "../../assets/User-Photo.svg";
import Edit from "../../assets/Edit.svg";
import Eye from "../../assets/Eye.svg";
import Trash from "../../assets/Trash.svg";
import Save from "../../assets/Save.svg";
import type {
  Fundraiser as ApiFundraiser,
  FundraiserImage,
} from "../../types/fundraiser";
import {
  getFundraisers,
  updateFundraiser,
  deleteFundraiser,
  getFundraiser,
  uploadFundraiserImages,
  deleteFundraiserImage,
} from "../../services/api";
import { useNavigate } from "react-router-dom";

interface FundraiserUI {
  id: string;
  title: string;
  status: "Active" | "Completed";
  goal: string;
  raised: string;
  donors: number;
  endDate: string;
  description: string;
  goalType: "money" | "date";
  goalMoney: number | null;
  goalDate: string | null;
  image: string | null;
  albumImages: FundraiserImage[];
}

const mapApiFundraiserToUI = (f: ApiFundraiser): FundraiserUI => ({
  id: String(f.fundraiser_id),
  title: f.title,
  status: f.fundraiser_status === "active" ? "Active" : "Completed",
  goal: f.goal_money
    ? `PHP ${f.goal_money.toLocaleString()}`
    : f.goal_date || "-",
  raised: `PHP ${f.money_raised.toLocaleString()}`,
  donors: 0,
  endDate: f.goal_date || "",
  description: f.description,
  goalType: f.goal_money ? "money" : "date",
  goalMoney: f.goal_money,
  goalDate: f.goal_date,
  image: f.image,
  albumImages: f.album_images || [],
});

const UserDashboard: React.FC = () => {
  const [fundraisers, setFundraisers] = useState<FundraiserUI[]>([]);
  const [selectedFundraiser, setSelectedFundraiser] =
    useState<FundraiserUI | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editSnapshot, setEditSnapshot] = useState<FundraiserUI | null>(null);

  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Ref to block overlapping submissions even if state lag or React Strict Mode double invokes effects
  const inFlightRef = useRef(false);

  // Optional: if you want to cancel network requests when user navigates away mid-save
  // const abortControllerRef = useRef<AbortController | null>(null);

  // Editable "updates" mock
  const [editingUpdateId, setEditingUpdateId] = useState<number | null>(null);
  const [updateTitles, setUpdateTitles] = useState<{ [key: number]: string }>({
    1: "Update Title 1",
    2: "Update Title 2",
    3: "Update Title 3",
  });

  // Carousel state
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Image management
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);

  useEffect(() => {
    const fetchFundraisers = async () => {
      try {
        const apiFundraisers = await getFundraisers();
        const mapped = apiFundraisers.map(mapApiFundraiserToUI);
        setFundraisers(mapped);
      } catch (err) {
        console.error("Failed to fetch fundraisers:", err);
      }
    };
    fetchFundraisers();
  }, []);

  const handleView = (f: FundraiserUI) => {
    if (isSubmitting) return; // Prevent switching while saving
    setSelectedFundraiser(f);
    setIsEditMode(false);
    setCurrentImageIndex(0);
    setNewImages([]);
    setImagesToDelete([]);
    setEditSnapshot(null);
  };

  const handleEdit = (f: FundraiserUI) => {
    if (isSubmitting) return;
    setSelectedFundraiser(f);
    setEditSnapshot(f);
    setIsEditMode(true);
    setCurrentImageIndex(0);
    setNewImages([]);
    setImagesToDelete([]);
  };

  const handleDelete = async (f: FundraiserUI) => {
    if (isSubmitting) return; // Block deletion during a save
    if (!window.confirm(`Are you sure you want to delete "${f.title}"?`)) return;
    try {
      await deleteFundraiser(f.id);
      setFundraisers((prev) => prev.filter((item) => item.id !== f.id));
      if (selectedFundraiser?.id === f.id) setSelectedFundraiser(null);
      alert("Fundraiser deleted successfully!");
    } catch (err) {
      console.error("Failed to delete fundraiser:", err);
      alert("Failed to delete fundraiser");
    }
  };

  const validateSelected = (f: FundraiserUI): string | null => {
    const title = f.title?.trim();
    const description = f.description?.trim();
    if (!title) return "Title is required.";
    if (!description) return "Description is required.";
    if (f.goalType === "money" && (!f.goalMoney || f.goalMoney <= 0))
      return "Goal amount must be a positive number.";
    if (f.goalType === "date" && !f.goalDate)
      return "Goal date is required for duration-based fundraisers.";
    return null;
  };

  const handleSave = async () => {
    if (!selectedFundraiser) return;
    if (isSubmitting || inFlightRef.current) {
      // Already in progress
      return;
    }

    // 1. Run validation BEFORE setting submission flags
    const validationError = validateSelected(selectedFundraiser);
    if (validationError) {
      alert(validationError);
      return;
    }

    setIsSubmitting(true);
    inFlightRef.current = true;
    // abortControllerRef.current = new AbortController();

    try {
      const payload: Record<string, unknown> = {
        title: selectedFundraiser.title.trim(),
        description: selectedFundraiser.description.trim(),
        image: selectedFundraiser.image || null,
        fundraiser_status: selectedFundraiser.status.toLowerCase(),
      };

      if (selectedFundraiser.goalType === "money") {
        payload.goal_money = selectedFundraiser.goalMoney;
        payload.goal_date = null;
      } else {
        payload.goal_date = selectedFundraiser.goalDate;
        payload.goal_money = null;
      }

      console.log("Submitting fundraiser update:", payload);

      // Step 1: Update base fundraiser data
      const response = await updateFundraiser(selectedFundraiser.id, payload);
      console.log("Update response:", response);

      // Step 2: Delete images
      if (imagesToDelete.length > 0) {
        const deleteErrors: string[] = [];
        for (const imageId of imagesToDelete) {
          try {
            await deleteFundraiserImage(imageId);
          } catch (err) {
            console.error(`Failed to delete image ${imageId}:`, err);
            deleteErrors.push(imageId);
          }
        }
        if (deleteErrors.length > 0) {
          console.warn("Some images failed to delete:", deleteErrors);
        }
      }

      // Step 3: Upload new images
      if (newImages.length > 0) {
        try {
          await uploadFundraiserImages(selectedFundraiser.id, newImages);
        } catch (err) {
          console.error("Image upload error:", err);
          alert(
            "Fundraiser updated, but one or more images failed to upload."
          );
        }
      }

      // Step 4: Refetch to ensure we have the newest album images
      const verifyFundraiser = await getFundraiser(selectedFundraiser.id);
      console.log("Verified fundraiser:", verifyFundraiser);

      const updatedFundraiser: FundraiserUI = {
        ...selectedFundraiser,
        goal:
          selectedFundraiser.goalType === "money" &&
          selectedFundraiser.goalMoney
            ? `PHP ${selectedFundraiser.goalMoney.toLocaleString()}`
            : selectedFundraiser.goalDate || "-",
        endDate: selectedFundraiser.goalDate || "",
        albumImages: verifyFundraiser.album_images || selectedFundraiser.albumImages,
      };

      setFundraisers((prev) =>
        prev.map((f) => (f.id === updatedFundraiser.id ? updatedFundraiser : f))
      );
      setSelectedFundraiser(updatedFundraiser);

      // Cleanup only after successful save
      setIsEditMode(false);
      setEditSnapshot(null);
      setNewImages([]);
      setImagesToDelete([]);
      setCurrentImageIndex(0);

      alert("Fundraiser updated successfully!");
    } catch (err: unknown) {
      console.error("Failed to update fundraiser:", err);
      if (err instanceof Error) {
        alert(`Failed to update fundraiser: ${err.message}`);
      } else {
        alert("Failed to update fundraiser due to an unknown error.");
      }
    } finally {
      // Always release flags
      inFlightRef.current = false;
      setIsSubmitting(false);
      // abortControllerRef.current = null;
    }
  };

  const handleUpdateSave = (num: number) => {
    setEditingUpdateId(null);
    console.log(`Saved: ${updateTitles[num]}`);
  };

  const handleGoalTypeChange = (type: "money" | "date") => {
    if (!selectedFundraiser || isSubmitting) return;
    setSelectedFundraiser((prev) => (prev ? { ...prev, goalType: type } : prev));
  };

  const handlePrevImage = () => {
    if (!selectedFundraiser || selectedFundraiser.albumImages.length === 0)
      return;
    setCurrentImageIndex((prev) =>
      prev === 0 ? selectedFundraiser.albumImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (!selectedFundraiser || selectedFundraiser.albumImages.length === 0)
      return;
    setCurrentImageIndex((prev) =>
      prev === selectedFundraiser.albumImages.length - 1 ? 0 : prev + 1
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditMode || isSubmitting) return;
    const files = e.target.files;
    if (!files) return;
    const fileArray = Array.from(files);
    setNewImages((prev) => [...prev, ...fileArray]);
    e.target.value = "";
  };

  const handleRemoveNewImage = (index: number) => {
    if (isSubmitting) return;
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDeleteExistingImage = (imageId: string) => {
    if (!selectedFundraiser || isSubmitting) return;
    setImagesToDelete((prev) => [...prev, imageId]);
    setSelectedFundraiser((prev) =>
      prev
        ? {
            ...prev,
            albumImages: prev.albumImages.filter(
              (img) => img.image_id !== imageId
            ),
          }
        : prev
    );
    if (currentImageIndex >= selectedFundraiser.albumImages.length - 1) {
      setCurrentImageIndex(
        Math.max(0, selectedFundraiser.albumImages.length - 2)
      );
    }
  };

  // Stats
  const totalRaised = fundraisers.reduce((acc, f) => {
    const num = Number(f.raised.replace(/[^\d]/g, "")) || 0;
    return acc + num;
  }, 0);
  const activeCampaigns = fundraisers.filter((f) => f.status === "Active").length;
  const completedCampaigns = fundraisers.filter((f) => f.status === "Completed").length;

  return (
    <div className="[all:unset] min-h-screen flex flex-col bg-gray-100">
      <Navbar />
      <main className="px-10 py-8 overflow-y-auto">
        {/* Heading */}
        <div className="w-[1511px] mx-auto mb-6">
          <h1 className="text-2xl font-bold text-[#8B0000]">User Dashboard</h1>
        </div>

        {/* Statistic Cards */}
        <div className="w-[1511px] mx-auto mb-8 flex gap-[15px]">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
            <h3 className="text-gray-600 text-sm">Total Fundraisers Started</h3>
            <p className="text-2xl font-semibold text-gray-900 mt-2">
              {fundraisers.length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
            <h3 className="text-gray-600 text-sm">Total Amount Raised</h3>
            <p className="text-2xl font-semibold text-gray-900 mt-2">
              PHP {totalRaised.toLocaleString()}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
            <h3 className="text-gray-600 text-sm">Active Campaigns</h3>
            <p className="text-2xl font-semibold text-gray-900 mt-2">
              {activeCampaigns}
            </p>
          </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex-1">
              <h3 className="text-gray-600 text-sm">Completed Campaigns</h3>
              <p className="text-2xl font-semibold text-gray-900 mt-2">
                {completedCampaigns}
              </p>
            </div>
        </div>

        {/* Fundraiser Table */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 w-[1511px] mx-auto mb-8">
          <h2 className="font-semibold text-gray-700 text-lg mb-4">Fundraisers</h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left py-3 px-2 font-medium text-gray-600">Fundraiser Title</th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">Status</th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">Goal</th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">Raised</th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">Donors</th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">End Date</th>
                <th className="text-center py-3 px-2 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fundraisers.map((f) => (
                <tr
                  key={f.id}
                  className={`border-b hover:bg-gray-100 cursor-pointer ${
                    selectedFundraiser?.id === f.id ? "bg-gray-100" : ""
                  }`}
                >
                  <td className="py-2 px-2" onClick={() => handleView(f)}>{f.title}</td>
                  <td className="py-2 px-2" onClick={() => handleView(f)}>{f.status}</td>
                  <td className="py-2 px-2" onClick={() => handleView(f)}>
                    {f.goalType === "money" && f.goalMoney
                      ? `PHP ${f.goalMoney.toLocaleString()}`
                      : "-"}
                  </td>
                  <td className="py-2 px-2" onClick={() => handleView(f)}>{f.raised}</td>
                  <td className="py-2 px-2" onClick={() => handleView(f)}>{f.donors}</td>
                  <td className="py-2 px-2" onClick={() => handleView(f)}>
                    {f.goalType === "date" && f.goalDate
                      ? f.goalDate.split("T")[0]
                      : "-"}
                  </td>
                  <td className="py-2 text-center text-gray-500">
                    <div className="flex justify-center items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleView(f);
                        }}
                        disabled={isSubmitting}
                        className={`bg-white p-1 rounded hover:bg-gray-100 ${
                          isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        <img
                          src={Eye}
                          alt="View Fundraiser"
                          className="w-[16px] h-[16px] cursor-pointer"
                        />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(f);
                        }}
                        disabled={isSubmitting}
                        className={`bg-white p-1 rounded hover:bg-gray-100 ${
                          isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        <img
                          src={Edit}
                          alt="Edit Fundraiser"
                          className="w-[16px] h-[16px] cursor-pointer"
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-start mt-4">
            <button
              onClick={() => navigate("/fundraiserform")}
              disabled={isSubmitting}
              className={`bg-[#911515] text-white text-sm px-4 py-2 rounded-lg hover:bg-red-800 ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              + Start New Fundraiser
            </button>
          </div>
        </section>

        {/* Edit/View Fundraiser */}
        <section className="bg-white rounded-xl shadow border border-gray-200 p-6 w-[1511px] mx-auto mt-10">
          {selectedFundraiser ? (
            <div className="p-4 flex flex-col space-y-[15px]">
              {/* Title & Profile Row */}
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 w-[68%]">
                  <div className="w-[80px] h-[80px] rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-4xl">
                    <img
                      src={selectedFundraiser.image || Photo}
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
                      value={selectedFundraiser.title}
                      onChange={(e) =>
                        setSelectedFundraiser((prev) =>
                          prev ? { ...prev, title: e.target.value } : prev
                        )
                      }
                      disabled={!isEditMode || isSubmitting}
                      className="w-full border rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-[#911515] h-[40px]"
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
                          checked={selectedFundraiser.goalType === "money"}
                          disabled={!isEditMode || isSubmitting}
                          onChange={() => handleGoalTypeChange("money")}
                        />
                        Goal Based
                      </label>
                      <label className="flex items-center gap-2 text-gray-700">
                        <input
                          type="radio"
                          name="fundType"
                          checked={selectedFundraiser.goalType === "date"}
                          disabled={!isEditMode || isSubmitting}
                          onChange={() => handleGoalTypeChange("date")}
                        />
                        Duration Based
                      </label>
                    </div>
                  </div>
                  {selectedFundraiser.goalType === "money" ? (
                    <input
                      type="number"
                      value={selectedFundraiser.goalMoney ?? ""}
                      onChange={(e) =>
                        setSelectedFundraiser((prev) =>
                          prev
                            ? { ...prev, goalMoney: Number(e.target.value) }
                            : prev
                        )
                      }
                      disabled={!isEditMode || isSubmitting}
                      placeholder="Target Amount (₱)"
                      className="border rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-[#911515] h-[40px]"
                    />
                  ) : (
                    <input
                      type="date"
                      value={selectedFundraiser.goalDate ?? ""}
                      onChange={(e) =>
                        setSelectedFundraiser((prev) =>
                          prev ? { ...prev, goalDate: e.target.value } : prev
                        )
                      }
                      disabled={!isEditMode || isSubmitting}
                      className="border rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-[#911515] h-[40px]"
                    />
                  )}
                </div>
              </div>

              {/* Image + Description */}
              <div className="flex gap-6">
                <div className="w-[593px] h-[236px] border rounded-lg bg-gray-100 flex flex-col">
                  <div className="flex-1 flex items-center justify-between px-4 relative overflow-hidden">
                    {selectedFundraiser.albumImages.length > 0 ? (
                      <>
                        <img
                          src={
                            selectedFundraiser.albumImages[currentImageIndex]
                              .file_path
                          }
                          alt={
                            selectedFundraiser.albumImages[currentImageIndex]
                              .original_filename
                          }
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        {isEditMode && !isSubmitting && (
                          <button
                            onClick={() =>
                              handleDeleteExistingImage(
                                selectedFundraiser.albumImages[
                                  currentImageIndex
                                ].image_id
                              )
                            }
                            className="absolute top-2 right-2 z-10 bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-all"
                            title="Delete this image"
                          >
                            <img src={Trash} alt="Delete" className="w-4 h-4" />
                          </button>
                        )}
                        {selectedFundraiser.albumImages.length > 1 && (
                          <>
                            <button
                              onClick={handlePrevImage}
                              disabled={isSubmitting}
                              className="relative z-10 text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition-all px-4 py-2 disabled:opacity-50"
                            >
                              ‹
                            </button>
                            <div className="absolute bottom-2 right-2 z-10 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
                              {currentImageIndex + 1} /{" "}
                              {selectedFundraiser.albumImages.length}
                            </div>
                            <button
                              onClick={handleNextImage}
                              disabled={isSubmitting}
                              className="relative z-10 text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition-all px-4 py-2 disabled:opacity-50"
                            >
                              ›
                            </button>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          className="text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm px-4 py-2 opacity-50"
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
                          className="text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm px-4 py-2 opacity-50"
                          disabled
                        >
                          ›
                        </button>
                      </>
                    )}
                  </div>

                  {isEditMode && (
                    <div className="border-t border-gray-300 p-2">
                      <div className="flex items-center gap-2">
                        <label className="flex-1 cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageUpload}
                            disabled={isSubmitting}
                            className="hidden"
                          />
                          <div
                            className={`bg-[#911515] text-white text-xs px-3 py-2 rounded-lg hover:bg-red-800 text-center ${
                              isSubmitting
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            + Add Images
                          </div>
                        </label>
                        {newImages.length > 0 && (
                          <span className="text-xs text-gray-600">
                            {newImages.length} new image
                            {newImages.length > 1 ? "s" : ""} to upload
                          </span>
                        )}
                      </div>

                      {newImages.length > 0 && (
                        <div className="mt-2 flex gap-2 overflow-x-auto">
                          {newImages.map((file, index) => (
                            <div key={index} className="relative flex-shrink-0">
                              <img
                                src={URL.createObjectURL(file)}
                                alt={`Preview ${index + 1}`}
                                className="w-16 h-16 object-cover rounded border"
                              />
                              {!isSubmitting && (
                                <button
                                  onClick={() => handleRemoveNewImage(index)}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                                  title="Remove"
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="w-[828px]">
                  <label className="font-semibold text-gray-700 mb-1 block">
                    Description
                  </label>
                  <textarea
                    value={selectedFundraiser.description}
                    onChange={(e) =>
                      setSelectedFundraiser((prev) =>
                        prev ? { ...prev, description: e.target.value } : prev
                      )
                    }
                    disabled={!isEditMode || isSubmitting}
                    className="w-full border rounded-lg p-3 h-48 resize-none focus:outline-none focus:ring-1 focus:ring-[#911515]"
                  />
                </div>
              </div>

              {/* Updates */}
              <div className="space-y-[15px]">
                {[3, 2, 1].map((num) => {
                  const isEditingUpdate = editingUpdateId === num;
                  return (
                    <div
                      key={num}
                      className="border rounded-lg p-3 flex justify-between items-center bg-white hover:bg-gray-50 w-[1451px] h-[61px]"
                    >
                      <div>
                        {isEditingUpdate ? (
                          <input
                            type="text"
                            value={updateTitles[num]}
                            onChange={(e) =>
                              setUpdateTitles((prev) => ({
                                ...prev,
                                [num]: e.target.value,
                              }))
                            }
                            className="font-semibold text-gray-800 border-b border-gray-300 focus:outline-none focus:border-[#911515]"
                            autoFocus
                          />
                        ) : (
                          <p className="font-semibold text-gray-800">
                            {updateTitles[num]}
                          </p>
                        )}
                        <p className="text-sm text-gray-500">
                          September {20 + num}, 2025
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        {isEditingUpdate ? (
                          <button
                            onClick={() => handleUpdateSave(num)}
                            disabled={isSubmitting}
                            className={`bg-white p-2 text-green-600 hover:text-green-800 cursor-pointer ${
                              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            title="Save"
                          >
                            <img
                              src={Save}
                              alt="Save"
                              className="w-[20px] h-[20px]"
                            />
                          </button>
                        ) : (
                          <button
                            onClick={() => setEditingUpdateId(num)}
                            disabled={isSubmitting}
                            className={`bg-white p-2 text-gray-600 hover:text-black cursor-pointer ${
                              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            title="Edit"
                          >
                            <img
                              src={Edit}
                              alt="Edit Update"
                              className="w-[20px] h-[20px]"
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-[15px]">
                {isEditMode ? (
                  <>
                    <button
                      onClick={() => {
                        if (isSubmitting) return;
                        if (editSnapshot) {
                          setSelectedFundraiser(editSnapshot);
                        }
                        setIsEditMode(false);
                        setEditSnapshot(null);
                        setNewImages([]);
                        setImagesToDelete([]);
                        setCurrentImageIndex(0);
                      }}
                      disabled={isSubmitting}
                      className={`text-[16px] w-[113px] h-[37px] bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center justify-center gap-2 ${
                        isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() =>
                        selectedFundraiser && handleDelete(selectedFundraiser)
                      }
                      disabled={isSubmitting}
                      className={`text-[16px] w-[113px] h-[37px] bg-black text-white rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2 ${
                        isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <img
                        src={Trash}
                        alt="Delete Fundraiser"
                        className="w-4 h-4"
                      />{" "}
                      Delete
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSubmitting}
                      className={`text-[16px] w-[140px] h-[37px] bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center justify-center gap-2 ${
                        isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <img
                            src={Save}
                            alt="Save Changes"
                            className="w-4 h-4"
                          />{" "}
                          Save
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      if (isSubmitting) return;
                      setSelectedFundraiser(null);
                      setEditSnapshot(null);
                    }}
                    disabled={isSubmitting}
                    className={`text-[16px] w-[113px] h-[37px] bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center justify-center gap-2 ${
                      isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center mt-20">
              Click a fundraiser to view or edit it.
            </p>
          )}
        </section>
      </main>
    </div>
  );
};

export default UserDashboard;