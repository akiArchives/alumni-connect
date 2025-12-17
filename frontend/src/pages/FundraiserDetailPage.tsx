import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import "./FundraiserDetails.css";
import {
  getFundraiser,
  getFundraiserUpdates,
  getFundraiserDonations,
  deleteFundraiser,
} from "../services/api";
import { API_URL } from "../services/config";
import type { Fundraiser, Donation } from "../types/fundraiser";
import type { Update } from "../types/update";
import Header from "../components/Header";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
import ApproveFundraiser from "./ApproveFundraiser";
import FundraiserDetail from "../components/User Dashboard/FundraiserDetail";
import type { FundraiserUI } from "../components/User Dashboard/types";

// Helper function to get proper image URL
const getImageUrl = (filePath: string): string => {
  if (!filePath) return "";
  if (filePath.startsWith("http")) return filePath;
  return `${API_URL}/api/uploads/${filePath}`;
};

function FundraiserDetailPage() {
  const params = useParams();
  const id = params.id;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("about");
  const [currentImage, setCurrentImage] = useState(0);
  const [updateImageIndexes, setUpdateImageIndexes] = useState<
    Record<string, number>
  >({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fundraiser, setFundraiser] = useState<Fundraiser | null>(null);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [fundraiserToEdit, setFundraiserToEdit] = useState<Fundraiser | null>(
    null
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleEditClick = (fundraiser: Fundraiser) => {
    setFundraiserToEdit(fundraiser);
    setIsEditModalOpen(true);
  };

  const handleEditClose = () => {
    setFundraiserToEdit(null);
    setIsEditModalOpen(false);
  };

  useEffect(() => {
    const fetchFundraiserData = async () => {
      if (!id) return;

      setLoading(true);
      setError(null);
      try {
        const fundraiserData = await getFundraiser(id);
        setFundraiser(fundraiserData);
        const updatesData = await getFundraiserUpdates(id);
        setUpdates(updatesData);

        try {
          const donationsData = await getFundraiserDonations(id);
          setDonations(donationsData);
        } catch (donationErr) {
          console.warn("Failed to fetch donations:", donationErr);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    };

    fetchFundraiserData();
  }, [id]);

  // derive values from fetched fundraiser
  const title = fundraiser?.title ?? "";
  const description = fundraiser?.description ?? "";
  const raised = fundraiser?.money_raised ?? 0;
  const goal = fundraiser?.goal_money ?? 1;
  const donatorCount = fundraiser?.donator_count ?? 0;
  const createdBy = fundraiser?.organizer_name ?? "Unknown";
  const anonymousDonations = fundraiser?.anonymous_donations_count ?? 0;
  const anonymousAmount = fundraiser?.anonymous_donations_amount ?? 0;

  // Build topDonations array from fundraiser API data
  const displayDonations: Donation[] = [
    fundraiser?.top_donation,
    fundraiser?.first_donation,
    fundraiser?.recent_donation,
  ].filter((donation): donation is Donation => !!donation);

  const isGoalBased = !!fundraiser?.goal_money;
  const isDurationBased = !isGoalBased && !!fundraiser?.goal_date;

  let progressPercent = 0;
  if (isDurationBased && fundraiser?.time_created && fundraiser?.goal_date) {
    const startDate = new Date(fundraiser.time_created).getTime();
    const endDate = new Date(fundraiser.goal_date).getTime();
    const now = new Date().getTime();

    if (now >= endDate) {
      progressPercent = 100;
    } else if (now > startDate) {
      const totalDuration = endDate - startDate;
      const elapsed = now - startDate;
      progressPercent = (elapsed / totalDuration) * 100;
    }
  } else if (isGoalBased) {
    progressPercent = goal ? (raised / goal) * 100 : 0;
  }

  const isFinished =
    (isGoalBased && raised >= goal) ||
    (!!fundraiser?.goal_date &&
      new Date().getTime() >= new Date(fundraiser.goal_date).getTime());

  // Debugging: Check if fundraiser is finished
  console.log("Fundraiser Completion Check:", {
    isFinished,
    currentDate: new Date().toLocaleString(),
    goalDate: fundraiser?.goal_date
      ? new Date(fundraiser.goal_date).toLocaleString()
      : "No Date",
    raised,
    goal,
    isGoalBased,
  });

  const albumImages = fundraiser?.album_images ?? [];

  const handleNextImage = useCallback(() => {
    if (albumImages.length === 0) return;
    setCurrentImage((prev) => (prev + 1) % albumImages.length);
  }, [albumImages.length]);

  const handlePrevImage = useCallback(() => {
    if (albumImages.length === 0) return;
    setCurrentImage(
      (prev) => (prev - 1 + albumImages.length) % albumImages.length
    );
  }, [albumImages.length]);

  const handleUpdateNextImage = useCallback(
    (updateId: string, imagesLength: number) => {
      if (imagesLength === 0) return;
      setUpdateImageIndexes((prev) => ({
        ...prev,
        [updateId]: ((prev[updateId] ?? 0) + 1) % imagesLength,
      }));
    },
    []
  );

  const handleUpdatePrevImage = useCallback(
    (updateId: string, imagesLength: number) => {
      if (imagesLength === 0) return;
      setUpdateImageIndexes((prev) => ({
        ...prev,
        [updateId]: ((prev[updateId] ?? 0) - 1 + imagesLength) % imagesLength,
      }));
    },
    []
  );

  const handleEditSave = async () => {
    if (!id) return;
    // Refetch data after save
    const fundraiserData = await getFundraiser(id);
    setFundraiser(fundraiserData);
    const updatesData = await getFundraiserUpdates(id);
    setUpdates(updatesData);
    // Close the modal
    setIsEditModalOpen(false);
  };

  const handleEditDelete = async (f: FundraiserUI) => {
    if (!window.confirm(`Are you sure you want to delete "${f.title}"?`))
      return;
    try {
      await deleteFundraiser(f.id);
      navigate("/fundraisers");
    } catch (err) {
      console.error("Failed to delete fundraiser:", err);
      alert("Failed to delete fundraiser");
    }
  };

  if (fundraiser?.approval_status == "unapproved" && user?.status !== "admin") {
    return <Navigate to={"/home"} replace />;
  }

  // Determine if the current user is the creator
  // Checks against organizer_id and falls back to user_id just in case
  const isCreator =
    user &&
    fundraiser &&
    // Fallback: Check email match since IDs seem inconsistent (id_num vs internal ID)
    user.email &&
    user.email === fundraiser.organizer_email;

  return (
    <>
      <div className="fixed top-0 w-full z-50 ">
        <Header />
      </div>
      {loading ? (
        <div className="fundraiser-page animate-pulse">
          <div className="fundraiser-header-section pt-10">
            <div className="h-8 w-3/4 max-w-lg bg-gray-200 rounded"></div>
          </div>

          <div className="fundraiser-content">
            <div className="fundraiser-left">
              <div className="w-full aspect-video bg-gray-200 rounded-lg border-2 border-gray-200"></div>
              <div className="fundraiser-metadata">
                <div className="metadata-item1">
                  <div className="w-6 h-6 rounded-full bg-gray-200"></div>
                  <div className="h-4 w-32 bg-gray-200 rounded ml-2"></div>
                </div>
                <div className="metadata-item2">
                  <div className="h-4 w-24 bg-gray-200 rounded"></div>
                </div>
                <div className="metadata-item3">
                  <div className="h-4 w-24 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>

            <div className="fundraiser-right">
              <div className="amount-raised">
                <div className="h-8 w-3/4 bg-gray-200 rounded"></div>
                <div className="h-4 w-full bg-gray-200 rounded"></div>
              </div>

              <div className="donator-count">
                <div className="h-8 w-1/4 bg-gray-200 rounded"></div>
                <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
              </div>

              <div className="donation-history">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="donation-item">
                    <div className="w-[37px] h-[37px] rounded-full bg-gray-200 shrink-0"></div>
                    <div className="donation-info w-full">
                      <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
                      <div className="h-3 w-1/3 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="donate-section">
                <div className="h-2 w-full bg-gray-200 rounded"></div>
                <div className="h-[56px] w-full bg-gray-200 rounded-[80px]"></div>
              </div>
            </div>
          </div>

          <div className="fundraiser-nav">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-6 w-20 bg-gray-200 rounded"></div>
            ))}
          </div>

          <div className="fundraiser-description">
            <div className="description-section">
              <div className="h-8 w-48 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-gray-200 rounded"></div>
                <div className="h-4 w-full bg-gray-200 rounded"></div>
                <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      ) : error ? (
        <div className="min-h-screen flex items-center justify-center text-red-600">
          Error: {error}
        </div>
      ) : (
        <div className="fundraiser-page">
          <div className="fundraiser-header-section pt-10">
            <div className="flex items-center gap-4 justify-center flex-wrap">
              <h1 className="fundraiser-title">{title}</h1>
              {isFinished && (
                <span className="status-badge finished">
                  {isGoalBased && raised >= goal ? "Goal Reached" : "Ended"}
                </span>
              )}
              {user?.is_admin && fundraiser && (
                <ApproveFundraiser
                  fundraiser={fundraiser}
                  onApproved={setFundraiser}
                />
              )}
            </div>
          </div>

          <div className="fundraiser-content">
            <div className="fundraiser-left">
              <div className="image-carousel">
                <button
                  className="carousel-btn carousel-prev"
                  onClick={handlePrevImage}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M14.25 9H3.75"
                      stroke="#111111"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9 14.25L3.75 9L9 3.75"
                      stroke="#111111"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <div className="carousel-content">
                  {albumImages.length > 0 ? (
                    <img
                      src={getImageUrl(albumImages[currentImage].file_path)}
                      alt={`Fundraiser image ${currentImage + 1}`}
                      className="carousel-image"
                    />
                  ) : (
                    <svg
                      className="carousel-placeholder"
                      width="55"
                      height="50"
                      viewBox="0 0 55 50"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M34.9527 2L35.8188 1.5L34.9527 0L34.0867 1.5L34.9527 2ZM53.0642 33.37V34.37H54.7963L53.9303 32.87L53.0642 33.37ZM16.8412 33.37L15.9752 32.87L15.1092 34.37H16.8412V33.37ZM34.9527 2L34.0867 2.5L52.1982 33.87L53.0642 33.37L53.9303 32.87L35.8188 1.5L34.9527 2ZM24.8214 19.548L25.6874 20.048L35.8188 2.5L34.9527 2L34.0867 1.5L23.9553 19.048L24.8214 19.548ZM16.685 17.2754V18.2754C19.4757 18.2754 22.0818 19.0529 24.3019 20.4025L24.8214 19.548L25.3408 18.6936C22.8165 17.1589 19.8524 16.2754 16.685 16.2754V17.2754ZM1 32.9604H2C2 24.8501 8.57471 18.2754 16.685 18.2754V17.2754V16.2754C7.47014 16.2754 0 23.7455 0 32.9604H1ZM16.685 48.6454V47.6454C8.57471 47.6454 2 41.0707 2 32.9604H1H0C0 42.1753 7.47014 49.6454 16.685 49.6454V48.6454ZM32.3648 33.37L31.3651 33.3444C31.1618 41.277 24.667 47.6454 16.685 47.6454V48.6454V49.6454C25.7544 49.6454 33.1334 42.4097 33.3645 33.3957L32.3648 33.37ZM53.0642 33.37V32.37H32.3648V33.37V34.37H53.0642V33.37ZM32.3648 33.37V32.37H16.8412V33.37V34.37H32.3648V33.37ZM16.8412 33.37L17.7073 33.87L25.6874 20.048L24.8214 19.548L23.9553 19.048L15.9752 32.87L16.8412 33.37ZM24.8214 19.548L24.3019 20.4025C28.5417 22.98 31.3701 27.6404 31.3701 32.9604H32.3701H33.37C33.37 26.9134 30.1525 21.6187 25.3408 18.6936L24.8214 19.548ZM32.3701 32.9604H31.3701C31.3701 33.0888 31.3684 33.2168 31.3651 33.3444L32.3648 33.37L33.3645 33.3957C33.3682 33.251 33.37 33.1059 33.37 32.9604H32.3701Z"
                        fill="#AAAAAA"
                      />
                    </svg>
                  )}
                </div>
                <button
                  className="carousel-btn carousel-next"
                  onClick={handleNextImage}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3.75 9H14.25"
                      stroke="#111111"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9 3.75L14.25 9L9 14.25"
                      stroke="#111111"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <div className="carousel-indicators">
                  {albumImages.map((_, index) => (
                    <span
                      key={index}
                      className={`indicator ${
                        currentImage === index ? "active" : ""
                      }`}
                      onClick={() => setCurrentImage(index)}
                    ></span>
                  ))}
                </div>
              </div>

              <div className="fundraiser-metadata">
                <div className="metadata-item1">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z"
                      fill="#282828"
                    />
                  </svg>
                  <p>
                    Created by <span className="creator-name">{createdBy}</span>
                  </p>
                </div>
                <div className="metadata-item2">
                  <p className="metadata-value">{anonymousDonations}</p>
                  <p>Anonymous Donations</p>
                </div>
                <div className="metadata-item3">
                  <p className="metadata-value">
                    PHP {anonymousAmount.toLocaleString()}
                  </p>
                  <p>Raised Anonymously</p>
                </div>
              </div>
            </div>

            <div className="fundraiser-right">
              <div className="amount-raised">
                <h2 className="amount">PHP {raised.toLocaleString()}</h2>
                {isGoalBased ? (
                  <p className="amount-subtitle">
                    Total raised out of PHP {goal.toLocaleString()} goal
                  </p>
                ) : isDurationBased && fundraiser.goal_date ? (
                  <p className="amount-subtitle">
                    Fundraiser ends on{" "}
                    {new Date(fundraiser.goal_date).toLocaleDateString()}
                  </p>
                ) : (
                  <p className="amount-subtitle">Total amount raised so far</p>
                )}
              </div>

              <div className="donator-count">
                <h2 className="count">{donatorCount}</h2>
                <p className="count-subtitle">Donators</p>
              </div>

              <div className="donation-history">
                {displayDonations.length > 0 ? (
                  displayDonations.map((donation, index) => {
                    const uniqueKey = `${donation.name}-${donation.amount}-${donation.label}-${index}`;
                    const displayName =
                      donation.is_anonymous && !isCreator
                        ? "Anonymous"
                        : donation.name;
                    const displayAmount =
                      donation.hide_amount && !isCreator
                        ? "Amount Hidden"
                        : `PHP ${donation.amount.toLocaleString()}`;

                    return (
                      <div key={uniqueKey} className="donation-item">
                        <svg
                          width="37"
                          height="37"
                          viewBox="0 0 44 44"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M30.25 23.3749C35.915 18.2233 41.25 13.4016 41.25 9.25825C41.25 5.86659 38.5917 3.20825 35.2 3.20825C33.2933 3.20825 31.4417 4.10659 30.25 5.49992C29.04 4.10659 27.2067 3.20825 25.3 3.20825C21.9083 3.20825 19.25 5.86659 19.25 9.25825C19.25 13.4016 24.585 18.2233 30.25 23.3749ZM25.3 6.87492C26.1067 6.87492 26.9317 7.25992 27.4633 7.88325L30.25 11.1649L33.0367 7.88325C33.5683 7.25992 34.3933 6.87492 35.2 6.87492C36.5567 6.87492 37.5833 7.90159 37.5833 9.25825C37.5833 11.3116 33.8433 15.0699 30.25 18.4066C26.6567 15.0699 22.9167 11.2933 22.9167 9.25825C22.9167 7.90159 23.9433 6.87492 25.3 6.87492Z"
                            fill="#282828"
                          />
                          <path
                            d="M35.75 28.8749H32.0833C32.0833 26.6749 30.7083 24.6949 28.655 23.9249L17.3617 19.7083H2.75V39.8749H13.75V37.2349L26.5833 40.7916L41.25 36.2083V34.3749C41.25 31.3316 38.7933 28.8749 35.75 28.8749ZM6.41667 36.2083V23.3749H10.0833V36.2083H6.41667ZM26.5283 36.9599L13.75 33.4216V23.3749H16.7017L27.3717 27.3533C27.995 27.5916 28.4167 28.1966 28.4167 28.8749C28.4167 28.8749 24.7683 28.7833 24.2 28.5999L19.8367 27.1516L18.6817 30.6349L23.045 32.0833C23.98 32.3949 24.9517 32.5599 25.9417 32.5599H35.75C36.465 32.5599 37.1067 32.9816 37.4 33.5866L26.5283 36.9599Z"
                            fill="#282828"
                          />
                        </svg>
                        <div className="donation-info">
                          <p className="donor-name">{displayName}</p>
                          <p className="donation-amount">
                            <span className="amount-bold">{displayAmount}</span>{" "}
                            {donation.label}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="no-donations-message">
                    Be the first to donate!
                  </p>
                )}
              </div>

              <div className="donate-section">
                <div className="progress-bar-container">
                  <div
                    className={`progress-bar ${
                      isDurationBased ? "duration" : ""
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                {isCreator ? (
                  <button
                    className="edit-button flex items-center justify-center gap-2"
                    onClick={() =>
                      !isFinished && fundraiser && handleEditClick(fundraiser)
                    }
                    disabled={isFinished}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.4374 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Edit Fundraiser
                  </button>
                ) : (
                  <button
                    className="donate-button"
                    onClick={() =>
                      !isFinished && navigate(`/fundraiser/${id}/donate`)
                    }
                    disabled={isFinished || user?.is_admin}
                  >
                    Donate Now
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="fundraiser-nav">
            <button
              className={`nav-tab ${activeTab === "about" ? "active" : ""}`}
              onClick={() => setActiveTab("about")}
            >
              About
            </button>
            <button
              className={`nav-tab ${activeTab === "updates" ? "active" : ""}`}
              onClick={() => setActiveTab("updates")}
            >
              Updates
            </button>
            <button
              className={`nav-tab ${activeTab === "donators" ? "active" : ""}`}
              onClick={() => setActiveTab("donators")}
            >
              Donators
            </button>
          </div>

          <div className="fundraiser-description">
            {activeTab === "about" && (
              <>
                <div className="description-section">
                  <h3 className="description-heading">DESCRIPTION</h3>
                  <p className="description-text">{description}</p>
                </div>
              </>
            )}

            {activeTab === "updates" && (
              <div className="updates-content">
                {updates.length > 0 ? (
                  updates.map((update) => {
                    const updateImages = update.images ?? [];
                    const currentUpdateImageIndex =
                      updateImageIndexes[update.update_id] ?? 0;
                    return (
                      <div key={update.update_id} className="update-card">
                        <div className="update-header">
                          <h3 className="update-title">{update.title}</h3>
                          <p className="update-date">
                            {new Date(update.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="update-divider"></div>
                        {updateImages.length > 0 && (
                          <div className="update-carousel">
                            <button
                              className="carousel-btn carousel-prev"
                              onClick={() =>
                                handleUpdatePrevImage(
                                  update.update_id,
                                  updateImages.length
                                )
                              }
                            >
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 18 18"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M14.25 9H3.75"
                                  stroke="#111111"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M9 14.25L3.75 9L9 3.75"
                                  stroke="#111111"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                            <div className="update-carousel-content">
                              <img
                                src={getImageUrl(
                                  updateImages[currentUpdateImageIndex]
                                    .file_path
                                )}
                                alt={`Update image ${
                                  currentUpdateImageIndex + 1
                                }`}
                                className="carousel-image"
                              />
                            </div>
                            <button
                              className="carousel-btn carousel-next"
                              onClick={() =>
                                handleUpdateNextImage(
                                  update.update_id,
                                  updateImages.length
                                )
                              }
                            >
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 18 18"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M3.75 9H14.25"
                                  stroke="#111111"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M9 3.75L14.25 9L9 14.25"
                                  stroke="#111111"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                            <div className="update-carousel-indicators">
                              {updateImages.map((_, index) => (
                                <span
                                  key={index}
                                  className={`indicator ${
                                    currentUpdateImageIndex === index
                                      ? "active"
                                      : ""
                                  }`}
                                  onClick={() =>
                                    setUpdateImageIndexes((prev) => ({
                                      ...prev,
                                      [update.update_id]: index,
                                    }))
                                  }
                                ></span>
                              ))}
                            </div>
                          </div>
                        )}
                        <p className="update-text">{update.content}</p>
                      </div>
                    );
                  })
                ) : (
                  <p>No updates for this fundraiser yet.</p>
                )}
              </div>
            )}

            {activeTab === "donators" && (
              <div className="donators-content">
                <h3 className="donators-heading">DONATORS</h3>
                {donations.length > 0 ? (
                  <div className="donations-list flex flex-col gap-4">
                    {donations.map((donation, index) => {
                      const displayName =
                        donation.is_anonymous && !isCreator
                          ? "Anonymous"
                          : donation.name;
                      const displayAmount =
                        donation.hide_amount && !isCreator
                          ? "Amount Hidden"
                          : `PHP ${donation.amount.toLocaleString()}`;
                      return (
                        <div key={index} className="donation-item">
                          <svg
                            width="37"
                            height="37"
                            viewBox="0 0 44 44"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M30.25 23.3749C35.915 18.2233 41.25 13.4016 41.25 9.25825C41.25 5.86659 38.5917 3.20825 35.2 3.20825C33.2933 3.20825 31.4417 4.10659 30.25 5.49992C29.04 4.10659 27.2067 3.20825 25.3 3.20825C21.9083 3.20825 19.25 5.86659 19.25 9.25825C19.25 13.4016 24.585 18.2233 30.25 23.3749ZM25.3 6.87492C26.1067 6.87492 26.9317 7.25992 27.4633 7.88325L30.25 11.1649L33.0367 7.88325C33.5683 7.25992 34.3933 6.87492 35.2 6.87492C36.5567 6.87492 37.5833 7.90159 37.5833 9.25825C37.5833 11.3116 33.8433 15.0699 30.25 18.4066C26.6567 15.0699 22.9167 11.2933 22.9167 9.25825C22.9167 7.90159 23.9433 6.87492 25.3 6.87492Z"
                              fill="#282828"
                            />
                            <path
                              d="M35.75 28.8749H32.0833C32.0833 26.6749 30.7083 24.6949 28.655 23.9249L17.3617 19.7083H2.75V39.8749H13.75V37.2349L26.5833 40.7916L41.25 36.2083V34.3749C41.25 31.3316 38.7933 28.8749 35.75 28.8749ZM6.41667 36.2083V23.3749H10.0833V36.2083H6.41667ZM26.5283 36.9599L13.75 33.4216V23.3749H16.7017L27.3717 27.3533C27.995 27.5916 28.4167 28.1966 28.4167 28.8749C28.4167 28.8749 24.7683 28.7833 24.2 28.5999L19.8367 27.1516L18.6817 30.6349L23.045 32.0833C23.98 32.3949 24.9517 32.5599 25.9417 32.5599H35.75C36.465 32.5599 37.1067 32.9816 37.4 33.5866L26.5283 36.9599Z"
                              fill="#282828"
                            />
                          </svg>
                          <div className="donation-info">
                            <p className="donor-name">{displayName}</p>
                            <p className="donation-amount">
                              <span className="amount-bold">
                                {displayAmount}
                              </span>{" "}
                              {donation.label}
                            </p>
                            {donation.message && (
                              <p className="donation-message">
                                "{donation.message}"
                              </p>
                            )}
                            {donation.created_at && (
                              <p className="donation-date">
                                {new Date(
                                  donation.created_at
                                ).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p>No donations yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {isEditModalOpen && fundraiserToEdit && (
        <FundraiserDetail
          fundraiser={{
            id: fundraiserToEdit.fundraiser_id,
            title: fundraiserToEdit.title,
            status:
              fundraiserToEdit.fundraiser_status === "active"
                ? "Active"
                : "Completed",
            goalType: fundraiserToEdit.goal_money !== null ? "money" : "date",
            goalMoney: fundraiserToEdit.goal_money || null,
            goalDate: fundraiserToEdit.goal_date || null,
            raised: `PHP ${fundraiserToEdit.money_raised.toLocaleString()}`,
            donors: fundraiserToEdit.donator_count || 0,
            image: fundraiserToEdit.image,
            description: fundraiserToEdit.description,
            albumImages: fundraiserToEdit.album_images || [],
            approval_status: fundraiserToEdit.approval_status,
            moneyRaised: fundraiserToEdit.money_raised,
            goal: fundraiserToEdit.goal_money
              ? `PHP ${fundraiserToEdit.goal_money.toLocaleString()}`
              : fundraiserToEdit.goal_date || "-",
            endDate: fundraiserToEdit.goal_date || "",
          }}
          onSave={() => handleEditSave()}
          onDelete={handleEditDelete}
          onCancel={handleEditClose}
        />
      )}
    </>
  );
}

export default FundraiserDetailPage;
