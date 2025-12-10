import { getUser, verificationMessage, verifyUser } from "../../services/api"
import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { useToast } from "../../utils/toast_context"

interface  ModalProps{
    isOpen: boolean
    onClose: () => void
    userName: string
    verifiedUser: boolean
    userId: string
}

interface UserInfoProps{
    name: string;
    status: "Unverified" | "Verified" | "Admin";
    email: string;
    id_num: string;
    year_grad: string;
}

  
function Verify_alumni_modal({isOpen, onClose, userName, userId, verifiedUser}: ModalProps) {
    const [userInfo, setUserInfo] = useState<UserInfoProps | null>(null)
    const [loading, setLoading] = useState(false)
    const [confirmCheck, setConfirmCheck] = useState(false);
    const [unverifyReason, setUnverifyReason] = useState("");
    const { showToast } = useToast()

    useEffect(() => {
        if (!isOpen) return;

        let isMounted = true;

        const fetchUser = async () => {
            try {
                const userData = await getUser(userId);
                if (isMounted) setUserInfo(userData);
            } catch {
                if (isMounted) setUserInfo(null);
            }
        };

        fetchUser();

        return () => {
            isMounted = false;
        };
    }, [isOpen, userId]);

    const handleClosing = () => {
        setConfirmCheck(false)
        setUnverifyReason("")
        onClose()
    }

    const handleVerifyUser = async (userId: string, currentStatus: boolean) => {
        try {
            setLoading(true);
            await verifyUser(userId, !currentStatus);
            showToast("success", "Alumni verification changed successfully!")

            const maxRetries = 1;
            let attempt = 0;
            let messageSent = false;

            while (attempt <= maxRetries && !messageSent) {
                try {
                    await verificationMessage(userId, verifiedUser ? unverifyReason : undefined);
                    showToast("success", "Email message sent succesfully!")
                    messageSent = true;
                } catch (msgErr) {
                    attempt++;
                    console.error(`Failed to send verification message (attempt ${attempt}):`, msgErr);

                    if (attempt <= maxRetries) {
                        console.log("Retrying in 5 seconds...");
                        showToast("danger", "Message sending failed. Retrying in 5 seconds...", 5000)
                        await new Promise(res => setTimeout(res, 5000));
                    } else {
                        showToast("danger", "Message sending failed. Max retries reached. Reverting verification status...")

                        try {
                            await verifyUser(userId, currentStatus);
                            showToast("info", "Verification status has been reset.")
                        } catch (revertErr) {
                            console.error("Failed to revert verification:", revertErr);
                            showToast("danger", "Critical: could not reset verification status. Please check manually.")
                        }
                    }
                }
            }
        } catch (err) {
            console.error("Error verifying user:", err);
            showToast("danger", "Failed to update user verification status.")
        } finally {
            handleClosing()
            setLoading(false);
        }
    }

    if (!isOpen) return null;
    if (!userInfo) {
        return(
            <>
            <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
                <div className="absolute inset-0  backdrop-contrast-50" onClick={handleClosing}/>
                    <div className="relative bg-white  p-6 rounded-lg shadow-lg max-w-md w-full">
                        <button onClick={handleClosing} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                        <h2 className="text-2xl font-bold mb-4 text-center">Could not load user's information</h2>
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

    if(verifiedUser) {
        return(
        <>
        <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
            <div className="absolute inset-0  backdrop-contrast-50"/>
            <div className="relative bg-white  p-6 rounded-lg shadow-lg max-w-md w-full">
                <button onClick={handleClosing} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                <h2 className="text-2xl font-bold mb-4 text-center border-b-2 border-gray-300">Are you sure you want to unverify {userName}?</h2>
                    <div className="flex justify-center mb-4">
                        <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                            <p className="text-end text-black">Name:</p>
                            <p className="text-black/90">{userInfo.name}</p>

                            <p className="text-end text-black">Status:</p>
                            {userInfo.status == "Unverified" ? (<p className="text-red-600">{userInfo.status}</p>) : (<p className="text-green-600">{userInfo.status}</p>)}
                            

                            <p className="text-end text-black">ID Number:</p>
                            <p className="text-black/90">{userInfo.id_num}</p>

                            <p className="text-end text-black">Email:</p>
                            <p className="text-black/90">{userInfo.email}</p>

                            <p className="text-end text-black">Year Graduated:</p>
                            <p className="text-black/90">{userInfo.year_grad}</p>
                        </div>
                    </div>
                    <div className="mb-2 pt-2 flex flex-col items-center justify-center border-t border-gray-300">
                        <label className="text-sm mb-1">Select a reason for unverifying:</label>

                        <select
                            className="border border-gray-300 rounded-md px-2 py-1 text-sm w-64"
                            value={unverifyReason}
                            onChange={(e) => setUnverifyReason(e.target.value)}
                        >
                            <option value="">-- Choose a reason --</option>
                            <option value="Incorrect Information given">Information appears incorrect</option>
                            <option value="ID number / identity mismatch">ID number / identity mismatch</option>
                            <option value="Requested by alumni">Requested by the alumni</option>
                            <option value="Detected suspicious activity">Suspicious activity detected</option>
                            <option value="Admin's discretion">Administrative decision</option>
                        </select>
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
                            disabled={loading || unverifyReason === ""}
                            onClick={async () => {
                                await handleVerifyUser(userId, verifiedUser)
                            }}
                            className={`px-4 py-2 bg-red-600 hover:bg-red-700 rounded-2xl text-white p-2 text-lg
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
                                        }}/> Please Wait</div>) : (
                                    <div className="flex items-center justify-center gap-1">
                                        Unverify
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

    if (!verifiedUser){
        return(
        <>
        <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
                <div className="absolute inset-0  backdrop-contrast-50"/>
                <div className="relative bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                    <button onClick={handleClosing} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                    <h2 className="text-2xl font-bold mb-4 text-center border-b-2 border-gray-300">Are you sure you want to verify {userInfo.name}?</h2>
                        <div className="flex justify-center mb-5">
                            <div className="grid grid-cols-3 gap-y-2 gap-x-6">
                                <p className="text-center text-black col-span-1">Name:</p>
                                <p className="text-black/90 col-span-2">{userInfo.name}</p>

                                <p className="text-center text-black">Status:</p>
                                {userInfo.status == "Unverified" ? (<p className="text-red-600  col-span-2">{userInfo.status}</p>) : (<p className="text-green-600 col-span-2">{userInfo.status}</p>)}
                                

                                <p className="text-center text-black">ID Number:</p>
                                <p className="text-black/90  col-span-2">{userInfo.id_num}</p>

                                <p className="text-center text-black">Email:</p>
                                <p className="text-black/90  col-span-2">{userInfo.email}</p>

                                <p className="text-center text-black col-span-1">Year Graduated:</p>
                                <p className="text-black/90  col-span-2">{userInfo.year_grad}</p>
                            </div>
                        </div>
                        <div className="mb-2 pt-2 flex items-center gap-2 justify-center  border-t border-gray-300" >
                            <input
                                type="checkbox"
                                id="confirm-info"
                                checked={confirmCheck}
                                onChange={e => setConfirmCheck(e.target.checked)}
                            />
                            <label htmlFor="confirm-info" className="cursor-pointer select-none text-sm">I confirm that the above information is accurate.</label>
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
                                        await handleVerifyUser(userId, verifiedUser)
                                    }}
                                    className={`px-4 py-2 bg-red-600 hover:bg-red-700 rounded-2xl text-white p-2 text-lg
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
                                                }}/> Please Wait</div>) : (
                                            <div className="flex items-center justify-center gap-1">
                                                Verify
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


export default Verify_alumni_modal
