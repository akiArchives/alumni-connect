import { getFundraiser, approveFundraiser } from "../../services/api"
import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { useToast } from "../../utils/toast_context"

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    approvalStatus: string
    fundraiserId: string
}

interface FundraiserInfoProps {
    title: string;
    status: "unapproved" | "approved";
    organizer_name: string;
    goal_money: number;
    goal_date: string;
    description: string;
}

function Approve_fundraiser_modal({ isOpen, onClose, fundraiserId, approvalStatus }: ModalProps) {
    const [fundraiserInfo, setFundraiserInfo] = useState<FundraiserInfoProps | null>(null)
    const [loading, setLoading] = useState(false)
    const [confirmCheck, setConfirmCheck] = useState(false)
    const { showToast } = useToast()

    useEffect(() => {
        if (!isOpen) return;

        let isMounted = true;

        const fetchFundraiser = async () => {
            try {
                const fundraiserData = await getFundraiser(fundraiserId);
                if (isMounted) {
                    setFundraiserInfo({
                        title: fundraiserData.title,
                        status: fundraiserData.approval_status as "unapproved" | "approved",
                        organizer_name: fundraiserData.organizer_name ?? "",
                        goal_money: Number(fundraiserData.goal_money) || 0,
                        goal_date: fundraiserData.goal_date ?? "",
                        description: fundraiserData.description || ""
                    });
                }
            } catch {
                if (isMounted) setFundraiserInfo(null);
            }
        };

        fetchFundraiser();

        return () => {
            isMounted = false;
        };
    }, [isOpen, fundraiserId]);

    const handleClosing = () => {
        setConfirmCheck(false)
        onClose()
    }

    const handleApproveFundraiser = async (fundraiserId: string, currentStatus: string) => {
        try {
            setLoading(true);
            
            if (currentStatus === "approved") {
                showToast("danger", "Cannot unapprove an already approved fundraiser!");
                return;
            }

            await approveFundraiser(fundraiserId, "approved");
            showToast("success", "Fundraiser approved successfully!")

        } catch (err) {
            console.error("Error approving fundraiser:", err);
            showToast("danger", "Failed to approve fundraiser.")
        } finally {
            handleClosing()
            setLoading(false);
        }
    }

    if (!isOpen) return null;
    
    if (!fundraiserInfo) {
        return (
            <>
                <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
                    <div className="absolute inset-0 backdrop-contrast-50" onClick={handleClosing} />
                    <div className="relative bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                        <button onClick={handleClosing} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                        <h2 className="text-2xl font-bold mb-4 text-center">Could not load fundraiser information</h2>
                        <p className="mb-4 text-center">Please try again later.</p>
                        <div className="flex justify-end">
                            <div className="mr-3">
                                <button disabled={loading} onClick={handleClosing}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-800
                                            rounded-2xl text-white text-lg cursor-pointer transition-opacity
                                            disabled:opacity-70 disabled:cursor-not-allowed "
                                >OK</button>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )
    }

    if (approvalStatus === "approved") {
        return (
            <>
                <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
                    <div className="absolute inset-0 backdrop-contrast-50" />
                    <div className="relative bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                        <button onClick={handleClosing} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                        <h2 className="text-2xl font-bold mb-4 text-center border-b-2 border-gray-300">Fundraiser Already Approved</h2>
                        <div className="flex justify-center mb-4">
                            <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                                <p className="text-end text-black">Title:</p>
                                <p className="text-black/90">{fundraiserInfo.title}</p>

                                <p className="text-end text-black">Status:</p>
                                <p className="text-green-600">Approved</p>

                                <p className="text-end text-black">Organizer:</p>
                                <p className="text-black/90">{fundraiserInfo.organizer_name}</p>

                                {fundraiserInfo.goal_money > 0 ? (
                                    <>
                                        <p className="text-end text-black">Goal:</p>
                                        <p className="text-black/90">₱{fundraiserInfo.goal_money.toFixed(2)}</p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-end text-black">End Date:</p>
                                        <p className="text-black/90">
                                            {fundraiserInfo.goal_date ? new Date(fundraiserInfo.goal_date).toLocaleDateString() : "N/A"}
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                        <p className="text-center text-sm text-gray-600 mb-4">
                            This fundraiser cannot be unapproved once it has been approved.
                        </p>
                        <div className="flex justify-end pt-2 border-t-2 border-gray-300">
                            <div className="mr-3">
                                <button disabled={loading} onClick={handleClosing}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-800
                                            rounded-2xl text-white text-lg cursor-pointer transition-opacity
                                            disabled:opacity-70 disabled:cursor-not-allowed "
                                >Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )
    }

    if (approvalStatus === "unapproved") {
        return (
            <>
                <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
                    <div className="absolute inset-0 backdrop-contrast-50" />
                    <div className="relative bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                        <button onClick={handleClosing} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                        <h2 className="text-2xl font-bold mb-4 text-center border-b-2 border-gray-300">Approve {fundraiserInfo.title}?</h2>
                        <div className="flex justify-center mb-5">
                            <div className="grid grid-cols-3 gap-y-2 gap-x-6">
                                <p className="text-center text-black col-span-1">Title:</p>
                                <p className="text-black/90 col-span-2">{fundraiserInfo.title}</p>

                                <p className="text-center text-black">Status:</p>
                                <p className="text-yellow-600 col-span-2">Pending Approval</p>

                                <p className="text-center text-black">Organizer:</p>
                                <p className="text-black/90 col-span-2">{fundraiserInfo.organizer_name}</p>

                                {fundraiserInfo.goal_money > 0 ? (
                                    <>
                                        <p className="text-center text-black col-span-1">Goal:</p>
                                        <p className="text-black/90 col-span-2">₱{fundraiserInfo.goal_money.toFixed(2)}</p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-center text-black col-span-1">End Date:</p>
                                        <p className="text-black/90 col-span-2">
                                            {fundraiserInfo.goal_date ? new Date(fundraiserInfo.goal_date).toLocaleDateString() : "N/A"}
                                        </p>
                                    </>
                                )}

                                <p className="text-center text-black col-span-1">Description:</p>
                                <p className="text-black/90 col-span-2 text-sm max-h-20 overflow-y-auto">
                                    {fundraiserInfo.description || "No description provided"}
                                </p>
                            </div>
                        </div>
                        <div className="mb-2 pt-2 flex items-center gap-2 justify-center border-t border-gray-300" >
                            <input
                                type="checkbox"
                                id="confirm-info"
                                checked={confirmCheck}
                                onChange={e => setConfirmCheck(e.target.checked)}
                            />
                            <label htmlFor="confirm-info" className="cursor-pointer select-none text-sm">I confirm that this fundraiser meets approval criteria.</label>
                        </div>
                        <div className="flex justify-end pt-2 border-t-2 border-gray-300">
                            <div className="mr-3">
                                <button disabled={loading} onClick={handleClosing}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-800
                                            rounded-2xl text-white text-lg cursor-pointer transition-opacity
                                            disabled:opacity-70 disabled:cursor-not-allowed "
                                >Cancel</button>
                            </div>
                            <div className="mr-3">
                                <button
                                    disabled={loading || !confirmCheck}
                                    onClick={async () => {
                                        await handleApproveFundraiser(fundraiserId, approvalStatus)
                                    }}
                                    className={`px-4 py-2 bg-green-600 hover:bg-green-700 rounded-2xl text-white p-2 text-lg
                                                cursor-pointer transition-opacity
                                                disabled:opacity-70 disabled:cursor-not-allowed `}
                                >
                                    {loading ? (
                                        <div className="flex items-center justify-center">
                                            <motion.div
                                                className="h-6 w-6 border-4 border-white border-t-transparent rounded-full"
                                                animate={{ rotate: 360 }}
                                                transition={{
                                                    repeat: Infinity,
                                                    duration: 1,
                                                    ease: "linear",
                                                }} /> Please Wait</div>) : (
                                        <div className="flex items-center justify-center gap-1">
                                            Approve
                                        </div>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )
    }
}

export default Approve_fundraiser_modal
