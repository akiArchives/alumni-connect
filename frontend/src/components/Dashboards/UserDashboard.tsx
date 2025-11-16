import React, { useEffect, useState } from "react";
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
import type { Update, UpdateImage } from "../../types/update";
import {
  getFundraisers,
  updateFundraiser,
  deleteFundraiser,
  getFundraiser,
  uploadFundraiserImages,
  deleteFundraiserImage,
  getFundraiserUpdates,
  updateUpdate,
  createUpdate,
  deleteUpdate,
  getUpdateImages,
  uploadUpdateImages,
  deleteUpdateImage,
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

// Mapping function from API to UI
const mapApiFundraiserToUI = (f: ApiFundraiser): FundraiserUI => ({
  id: String(f.fundraiser_id),
  title: f.title,
  status: f.fundraiser_status === "active" ? "Active" : "Completed",
  goal: f.goal_money
    ? `PHP ${f.goal_money.toLocaleString()}`
    : f.goal_date || "-",
  raised: `PHP ${f.money_raised.toLocaleString()}`,
  donors: 0, // Add if backend supports donors later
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

  // State for managing updates from API
  const [updates, setUpdates] = useState<Update[]>([]);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [editingUpdateData, setEditingUpdateData] = useState<{
    title: string;
    content: string;
  }>({ title: "", content: "" });

  // State for add update modal
  const [showAddUpdateModal, setShowAddUpdateModal] = useState(false);
  const [newUpdate, setNewUpdate] = useState({
    title: "",
    date: "",
    description: "",
    images: [] as File[],
  });

  // State for edit update modal
  const [showEditUpdateModal, setShowEditUpdateModal] = useState(false);
  const [updateImages, setUpdateImages] = useState<UpdateImage[]>([]);
  const [newUpdateImages, setNewUpdateImages] = useState<File[]>([]);
  const [updateImagesToDelete, setUpdateImagesToDelete] = useState<string[]>(
    []
  );

  // Loading states for preventing duplicate saves
  const [isSavingUpdate, setIsSavingUpdate] = useState(false);
  const [isCreatingUpdate, setIsCreatingUpdate] = useState(false);

  // State for carousel
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // State for image upload
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]); // Store image IDs to delete

  // Fetching fundraisers
  useEffect(() => {
    const fetchFundraisers = async () => {
      try {
        console.log("=== FETCHING FUNDRAISERS ===");
        const apiFundraisers = await getFundraisers();
        console.log(
          "Fundraisers from API:",
          JSON.stringify(apiFundraisers, null, 2)
        );
        console.log("Number of fundraisers:", apiFundraisers.length);

        const mapped = apiFundraisers.map(mapApiFundraiserToUI);
        console.log("Mapped fundraisers:", JSON.stringify(mapped, null, 2));

        setFundraisers(mapped);
      } catch (err) {
        console.error("Failed to fetch fundraisers:", err);
      }
    };
    fetchFundraisers();
  }, []);

  // Fetch updates when a fundraiser is selected
  useEffect(() => {
    const fetchUpdates = async () => {
      if (!selectedFundraiser) {
        setUpdates([]);
        return;
      }

      try {
        console.log(
          "=== FETCHING UPDATES FOR FUNDRAISER ===",
          selectedFundraiser.id
        );
        const fetchedUpdates = await getFundraiserUpdates(
          selectedFundraiser.id
        );
        console.log("Updates from API:", fetchedUpdates);
        setUpdates(fetchedUpdates);
      } catch (err) {
        console.error("Failed to fetch updates:", err);
        setUpdates([]);
      }
    };
    fetchUpdates();
  }, [selectedFundraiser]);

  // Viewing
  const handleView = (f: FundraiserUI) => {
    setSelectedFundraiser(f);
    setIsEditMode(false);
    setCurrentImageIndex(0); // Reset carousel to first image
    setNewImages([]); // Clear any pending uploads
    setImagesToDelete([]); // Clear deletion list
  };
  // Editing
  const handleEdit = (f: FundraiserUI) => {
    setSelectedFundraiser(f);
    setEditSnapshot(f); // Save snapshot for potential cancel
    setIsEditMode(true);
    setCurrentImageIndex(0); // Reset carousel to first image
    setNewImages([]); // Clear any pending uploads
    setImagesToDelete([]); // Clear deletion list
  };

  // Deleting
  const handleDelete = async (f: FundraiserUI) => {
    if (!window.confirm(`Are you sure you want to delete "${f.title}"?`))
      return;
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
  // Saving
  // Saving
  // Saving
  const handleSave = async () => {
    if (!selectedFundraiser) return;

    try {
      const title = selectedFundraiser.title?.trim() || "";
      const description = selectedFundraiser.description?.trim() || "";

      if (!title || !description) {
        alert("Title and description are required.");
        return;
      }

      // Validate that we have a valid goal
      if (
        selectedFundraiser.goalType === "money" &&
        !selectedFundraiser.goalMoney
      ) {
        alert("Goal amount is required for money-based fundraisers.");
        return;
      }

      if (
        selectedFundraiser.goalType === "date" &&
        !selectedFundraiser.goalDate
      ) {
        alert("Goal date is required for date-based fundraisers.");
        return;
      }

      const payload: Record<string, unknown> = {
        title,
        description,
        image: selectedFundraiser.image || null,
        fundraiser_status: selectedFundraiser.status.toLowerCase(),
      };

      // Only include the goal field that matches the goal type
      if (selectedFundraiser.goalType === "money") {
        payload.goal_money = selectedFundraiser.goalMoney;
      } else {
        payload.goal_date = selectedFundraiser.goalDate;
      }

      console.log("=== SAVE DEBUG ===");
      console.log("Fundraiser ID:", selectedFundraiser.id);
      console.log("Payload being sent:", JSON.stringify(payload, null, 2));

      // Step 1: Update fundraiser basic info
      const response = await updateFundraiser(selectedFundraiser.id, payload);
      console.log("Backend response:", JSON.stringify(response, null, 2));

      // Step 2: Delete marked images
      if (imagesToDelete.length > 0) {
        console.log("Deleting images:", imagesToDelete);
        const deleteErrors = [];
        for (const imageId of imagesToDelete) {
          try {
            await deleteFundraiserImage(imageId);
            console.log(`Deleted image: ${imageId}`);
          } catch (err) {
            console.error(`Failed to delete image ${imageId}:`, err);
            if (err instanceof Error && err.message.includes("404")) {
              // Image already deleted or doesn't exist, skip silently
              console.log(`Image ${imageId} not found, skipping...`);
            } else if (err instanceof Error && err.message.includes("401")) {
              // Authentication error
              deleteErrors.push(imageId);
              console.error(`Unauthorized to delete image ${imageId}`);
            } else {
              deleteErrors.push(imageId);
            }
          }
        }

        if (deleteErrors.length > 0) {
          console.warn(`Failed to delete ${deleteErrors.length} image(s)`);
        }
      }

      // Step 3: Upload new images
      if (newImages.length > 0) {
        console.log("Uploading new images:", newImages.length);
        try {
          const uploadResult = await uploadFundraiserImages(
            selectedFundraiser.id,
            newImages
          );
          console.log("Images uploaded successfully:", uploadResult);
        } catch (err) {
          console.error("Failed to upload images:", err);
          if (err instanceof Error && err.message.includes("405")) {
            alert(
              "Image upload failed: Server endpoint not available. Please restart the backend server."
            );
            return; // Don't continue if endpoint doesn't exist
          } else if (err instanceof Error && err.message.includes("401")) {
            alert(
              "Authentication error: Please log out and log back in, then try again."
            );
            return; // Don't continue if not authenticated
          } else {
            alert("Fundraiser updated, but some images failed to upload.");
          }
        }
      }

      // Step 4: Fetch the updated fundraiser with new images
      const verifyFundraiser = await getFundraiser(selectedFundraiser.id);
      console.log(
        "Verified fundraiser after update:",
        JSON.stringify(verifyFundraiser, null, 2)
      );

      // Create properly formatted fundraiser for the UI
      const updatedFundraiser: FundraiserUI = {
        ...selectedFundraiser,
        goal:
          selectedFundraiser.goalType === "money" &&
          selectedFundraiser.goalMoney
            ? `PHP ${selectedFundraiser.goalMoney.toLocaleString()}`
            : selectedFundraiser.goalDate || "-",
        endDate: selectedFundraiser.goalDate || "",
        // Keep the album images from the verified response if available
        albumImages:
          verifyFundraiser.album_images || selectedFundraiser.albumImages,
      };

      // Update the fundraisers array with the properly formatted fundraiser
      setFundraisers((prev) => {
        const updated = prev.map((f) =>
          f.id === selectedFundraiser.id ? updatedFundraiser : f
        );
        console.log(
          "Updated fundraisers list:",
          JSON.stringify(updated, null, 2)
        );
        return updated;
      });

      setSelectedFundraiser(updatedFundraiser);
      setEditSnapshot(null);
      setIsEditMode(false);
      setNewImages([]); // Clear uploaded images
      setImagesToDelete([]); // Clear deletion list
      setCurrentImageIndex(0); // Reset carousel

      alert("Fundraiser updated successfully!");
    } catch (err: unknown) {
      console.error("Failed to update fundraiser:", err);

      if (err instanceof Error) {
        alert(`Failed to update fundraiser: ${err.message}`);
      } else {
        alert("Failed to update fundraiser: unknown error");
      }
    }
  };
  // Handle update save
  const handleUpdateSave = async (updateId: string) => {
    if (!selectedFundraiser || isSavingUpdate) return;

    setIsSavingUpdate(true);
    try {
      console.log("Saving update:", updateId, editingUpdateData);

      // Step 1: Update title and content
      await updateUpdate(updateId, editingUpdateData);

      // Step 2: Delete marked images
      if (updateImagesToDelete.length > 0) {
        console.log("Deleting images:", updateImagesToDelete);
        for (const imageId of updateImagesToDelete) {
          try {
            await deleteUpdateImage(imageId);
            console.log(`Deleted image: ${imageId}`);
          } catch (err) {
            console.error(`Failed to delete image ${imageId}:`, err);
          }
        }
      }

      // Step 3: Upload new images
      if (newUpdateImages.length > 0) {
        console.log("Uploading new images:", newUpdateImages.length);
        try {
          const uploadResult = await uploadUpdateImages(
            updateId,
            newUpdateImages
          );
          console.log("Images uploaded successfully:", uploadResult);
        } catch (err) {
          console.error("Failed to upload images:", err);
          if (err instanceof Error) {
            alert(`Failed to upload images: ${err.message}`);
          } else {
            alert("Update saved, but some images failed to upload.");
          }
        }
      }

      // Refresh updates
      const fetchedUpdates = await getFundraiserUpdates(selectedFundraiser.id);
      setUpdates(fetchedUpdates);

      setEditingUpdateId(null);
      setEditingUpdateData({ title: "", content: "" });
      setUpdateImages([]);
      setNewUpdateImages([]);
      setUpdateImagesToDelete([]);
      setShowEditUpdateModal(false);
      alert("Update saved successfully!");
    } catch (err) {
      console.error("Failed to save update:", err);
      alert("Failed to save update");
    } finally {
      setIsSavingUpdate(false);
    }
  }; // Handle starting to edit an update
  const handleStartEditUpdate = async (update: Update) => {
    setEditingUpdateId(update.update_id);
    setEditingUpdateData({
      title: update.title,
      content: update.content,
    });

    // Fetch existing images for this update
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

  // Handle canceling update edit
  const handleCancelUpdateEdit = () => {
    setEditingUpdateId(null);
    setEditingUpdateData({ title: "", content: "" });
    setUpdateImages([]);
    setNewUpdateImages([]);
    setUpdateImagesToDelete([]);
    setShowEditUpdateModal(false);
  };

  // Handle creating a new update
  const handleCreateUpdate = async () => {
    if (!selectedFundraiser || isCreatingUpdate) return;

    setIsCreatingUpdate(true);
    try {
      const title = newUpdate.title.trim();
      const content = newUpdate.description.trim();

      if (!title || !content) {
        alert("Title and description are required.");
        setIsCreatingUpdate(false);
        return;
      }

      console.log("Creating update:", { title, content });
      const createdUpdate = await createUpdate(selectedFundraiser.id, {
        title,
        content,
      });
      console.log("Created update:", createdUpdate);

      // Get the created update ID from the response
      const createdUpdateId = createdUpdate.update_id;

      // Upload images if any
      if (newUpdate.images.length > 0) {
        console.log(
          "Uploading images for new update:",
          newUpdate.images.length
        );
        try {
          const uploadResult = await uploadUpdateImages(
            createdUpdateId,
            newUpdate.images
          );
          console.log("Images uploaded successfully:", uploadResult);
        } catch (err) {
          console.error("Failed to upload images:", err);
          if (err instanceof Error && err.message.includes("401")) {
            alert(
              "Authentication error: Please log out and log back in, then try again."
            );
          } else {
            alert("Update created, but some images failed to upload.");
          }
        }
      }

      // Refresh updates
      const fetchedUpdates = await getFundraiserUpdates(selectedFundraiser.id);
      setUpdates(fetchedUpdates);

      // Close modal and reset form
      setShowAddUpdateModal(false);
      setNewUpdate({
        title: "",
        date: "",
        description: "",
        images: [],
      });

      alert("Update created successfully!");
    } catch (err) {
      console.error("Failed to create update:", err);
      alert("Failed to create update");
    } finally {
      setIsCreatingUpdate(false);
    }
  };

  // Handle deleting an update
  const handleDeleteUpdate = async (updateId: string, updateTitle: string) => {
    if (!selectedFundraiser) return;

    if (!window.confirm(`Are you sure you want to delete "${updateTitle}"?`)) {
      return;
    }

    try {
      console.log("Deleting update:", updateId);
      await deleteUpdate(updateId);

      // Refresh updates
      const fetchedUpdates = await getFundraiserUpdates(selectedFundraiser.id);
      setUpdates(fetchedUpdates);

      alert("Update deleted successfully!");
    } catch (err) {
      console.error("Failed to delete update:", err);
      alert("Failed to delete update");
    }
  };

  // This is for the Goal-Based and Time-Based Radio Buttons
  const handleGoalTypeChange = (type: "money" | "date") => {
    if (!selectedFundraiser) return;

    setSelectedFundraiser((prev) => {
      if (!prev) return prev;
      return { ...prev, goalType: type };
    });
  };

  // Carousel navigation functions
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

  // Handle file selection for new images
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    setNewImages((prev) => [...prev, ...fileArray]);

    // Reset input so same file can be selected again
    e.target.value = "";
  };

  // Remove a newly added image (before save)
  const handleRemoveNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Mark an existing image for deletion
  const handleDeleteExistingImage = (imageId: string) => {
    if (!selectedFundraiser) return;

    setImagesToDelete((prev) => [...prev, imageId]);

    // Also update the current fundraiser to hide the deleted image from UI
    setSelectedFundraiser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        albumImages: prev.albumImages.filter((img) => img.image_id !== imageId),
      };
    });

    // Adjust current index if needed
    if (currentImageIndex >= selectedFundraiser.albumImages.length - 1) {
      setCurrentImageIndex(
        Math.max(0, selectedFundraiser.albumImages.length - 2)
      );
    }
  };

  // Statistic Cards
  const totalRaised = fundraisers.reduce((acc, f) => {
    const num = Number(f.raised.replace(/[^\d]/g, "")) || 0;
    return acc + num;
  }, 0);
  const activeCampaigns = fundraisers.filter(
    (f) => f.status === "Active"
  ).length;
  const completedCampaigns = fundraisers.filter(
    (f) => f.status === "Completed"
  ).length;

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
          <h2 className="font-semibold text-gray-700 text-lg mb-4">
            Fundraisers
          </h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left py-3 px-2 font-medium text-gray-600">
                  Fundraiser Title
                </th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">
                  Status
                </th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">
                  Goal
                </th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">
                  Raised
                </th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">
                  Donors
                </th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">
                  End Date
                </th>
                <th className="text-center py-3 px-2 font-medium text-gray-600">
                  Actions
                </th>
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
                  <td className="py-2 px-2">{f.title}</td>
                  <td className="py-2 px-2">{f.status}</td>
                  <td className="py-2 px-2">
                    {f.goalType === "money" && f.goalMoney
                      ? `PHP ${f.goalMoney.toLocaleString()}`
                      : "-"}
                  </td>
                  <td className="py-2 px-2">{f.raised}</td>
                  <td className="py-2 px-2">{f.donors}</td>
                  <td className="py-2 px-2">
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
                        className="bg-white p-1 rounded hover:bg-gray-100"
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
                        className="bg-white p-1 rounded hover:bg-gray-100"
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
              onClick={() => navigate("/fundraiserform")} // Placeholder action (Just reroute this to create fundraiser page)
              className="bg-[#911515] text-white text-sm px-4 py-2 rounded-lg hover:bg-red-800"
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
                      disabled={!isEditMode}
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
                          disabled={!isEditMode}
                          onChange={() => handleGoalTypeChange("money")}
                        />
                        Goal Based
                      </label>
                      <label className="flex items-center gap-2 text-gray-700">
                        <input
                          type="radio"
                          name="fundType"
                          checked={selectedFundraiser.goalType === "date"}
                          disabled={!isEditMode}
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
                      disabled={!isEditMode}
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
                      disabled={!isEditMode}
                      className="border rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-[#911515] h-[40px]"
                    />
                  )}
                </div>
              </div>

              {/* Image + Description (CLOUDINARY PUT HERE) */}
              <div className="flex gap-6">
                <div className="w-[593px] h-[236px] border rounded-lg bg-gray-100 flex flex-col relative">
                  {/* Carousel Container */}
                  <div className="flex-1 flex items-center justify-between px-4 relative overflow-hidden">
                    {selectedFundraiser.albumImages.length > 0 ? (
                      <>
                        {/* Display current image */}
                        <img
                          src={
                            selectedFundraiser.albumImages[
                              currentImageIndex
                            ].file_path.startsWith("http")
                              ? selectedFundraiser.albumImages[
                                  currentImageIndex
                                ].file_path
                              : `${import.meta.env.VITE_API_URL || ""}/api/${
                                  selectedFundraiser.albumImages[
                                    currentImageIndex
                                  ].file_path
                                }`
                          }
                          alt={
                            selectedFundraiser.albumImages[currentImageIndex]
                              .original_filename || "Fundraiser image"
                          }
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            console.error(
                              "Image failed to load:",
                              selectedFundraiser.albumImages[currentImageIndex]
                                .file_path
                            );
                            e.currentTarget.src = Photo;
                          }}
                        />

                        {/* Delete button for current image (only in edit mode) */}
                        {isEditMode && (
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

                        {/* Navigation buttons - only show if more than 1 image */}
                        {selectedFundraiser.albumImages.length > 1 && (
                          <>
                            <button
                              onClick={handlePrevImage}
                              className="relative z-10 text-2xl text-gray-600 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition-all px-4 py-2"
                            >
                              ‹
                            </button>

                            {/* Image counter */}
                            <div className="absolute bottom-2 right-2 z-10 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
                              {currentImageIndex + 1} /{" "}
                              {selectedFundraiser.albumImages.length}
                            </div>

                            <button
                              onClick={handleNextImage}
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
                            onChange={handleImageUpload}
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
                                onClick={() => handleRemoveNewImage(index)}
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
                    disabled={!isEditMode}
                    className="w-full border rounded-lg p-3 h-48 resize-none focus:outline-none focus:ring-1 focus:ring-[#911515]"
                  />
                </div>
              </div>

              {/* Updates - INTEGRATED EDITABLE VERSION */}
              <div className="space-y-[15px] max-h-[300px] overflow-y-auto pr-2">
                {updates.length > 0 ? (
                  updates.map((update) => {
                    return (
                      <div
                        key={update.update_id}
                        className="border rounded-lg p-3 bg-white hover:bg-gray-50"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <div>
                              <p className="font-semibold text-gray-800">
                                {update.title}
                              </p>
                              <p className="text-sm text-gray-500">
                                {new Date(update.created_at).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  }
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            {isEditMode && (
                              <>
                                <button
                                  onClick={() => handleStartEditUpdate(update)}
                                  className="bg-white p-2 text-gray-600 hover:text-black cursor-pointer"
                                  title="Edit"
                                >
                                  <img
                                    src={Edit}
                                    alt="Edit Update"
                                    className="w-[20px] h-[20px]"
                                  />
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteUpdate(
                                      update.update_id,
                                      update.title
                                    )
                                  }
                                  className="bg-red-500 p-2 text-white hover:bg-red-600 cursor-pointer rounded"
                                  title="Delete"
                                >
                                  <img
                                    src={Trash}
                                    alt="Delete Update"
                                    className="w-[20px] h-[20px] brightness-0 invert"
                                  />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Description field */}
                        <div className="mt-2">
                          <p className="text-sm text-gray-600">
                            {update.content}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    No updates yet for this fundraiser.
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center gap-[15px]">
                {/* Plus button for adding new updates - left aligned */}
                {isEditMode && (
                  <button
                    onClick={() => setShowAddUpdateModal(true)}
                    className="bg-[#911515] text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-red-800 transition-all shadow-lg text-2xl font-light"
                    title="Add new update"
                  >
                    +
                  </button>
                )}

                {/* Right-aligned action buttons */}
                <div className="flex gap-[15px] ml-auto">
                  {isEditMode ? (
                    <>
                      <button
                        onClick={() => {
                          // Restore the original fundraiser from snapshot
                          if (editSnapshot) {
                            setSelectedFundraiser(editSnapshot);
                          }
                          setIsEditMode(false);
                          setEditSnapshot(null);
                          setNewImages([]); // Clear any pending uploads
                          setImagesToDelete([]); // Clear deletion list
                          setCurrentImageIndex(0); // Reset carousel
                        }}
                        className="text-[16px] w-[113px] h-[37px] bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center justify-center gap-2"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() =>
                          selectedFundraiser && handleDelete(selectedFundraiser)
                        }
                        className="text-[16px] w-[113px] h-[37px] bg-black text-white rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2"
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
                        className="text-[16px] w-[113px] h-[37px] bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center justify-center gap-2"
                      >
                        <img
                          src={Save}
                          alt="Save Changes"
                          className="w-4 h-4"
                        />{" "}
                        Save
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedFundraiser(null);
                        setEditSnapshot(null);
                      }}
                      className="text-[16px] w-[113px] h-[37px] bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center justify-center gap-2"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center mt-20">
              Click a fundraiser to view or edit it.
            </p>
          )}
        </section>

        {/* Add Update Modal */}
        {showAddUpdateModal && (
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
                    onChange={(e) =>
                      setNewUpdate((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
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
                    onChange={(e) =>
                      setNewUpdate((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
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
                    onChange={(e) =>
                      setNewUpdate((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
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
                        setNewUpdate((prev) => ({
                          ...prev,
                          images: Array.from(e.target.files || []),
                        }));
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
                    onClick={() => {
                      setShowAddUpdateModal(false);
                      setNewUpdate({
                        title: "",
                        date: "",
                        description: "",
                        images: [],
                      });
                    }}
                    disabled={isCreatingUpdate}
                    className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateUpdate}
                    disabled={isCreatingUpdate}
                    className="px-6 py-2 bg-[#911515] text-white rounded-lg hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreatingUpdate ? "Creating..." : "Create Update"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Update Modal */}
        {showEditUpdateModal && (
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
                    value={editingUpdateData.title}
                    onChange={(e) =>
                      setEditingUpdateData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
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
                    value={editingUpdateData.content}
                    onChange={(e) =>
                      setEditingUpdateData((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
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
                              if (
                                !updateImagesToDelete.includes(image.image_id)
                              ) {
                                setUpdateImagesToDelete((prev) => [
                                  ...prev,
                                  image.image_id,
                                ]);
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
                          {updateImagesToDelete.includes(image.image_id) && (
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
                      console.log("File input changed", e.target.files);
                      if (e.target.files && e.target.files.length > 0) {
                        const filesArray = Array.from(e.target.files);
                        console.log("Files selected:", filesArray);
                        setNewUpdateImages((prev) => {
                          const updated = [...prev, ...filesArray];
                          console.log("Updated newUpdateImages:", updated);
                          return updated;
                        });
                      }
                      e.target.value = "";
                    }}
                    className="w-full border rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#911515]"
                  />
                  {newUpdateImages.length > 0 && (
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {newUpdateImages.map((file, index) => (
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
                            onClick={() => {
                              setNewUpdateImages((prev) =>
                                prev.filter((_, i) => i !== index)
                              );
                            }}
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
                    onClick={handleCancelUpdateEdit}
                    disabled={isSavingUpdate}
                    className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleUpdateSave(editingUpdateId!)}
                    disabled={isSavingUpdate}
                    className="px-6 py-2 bg-[#911515] text-white rounded-lg hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSavingUpdate ? "Saving..." : "Save Update"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default UserDashboard;
