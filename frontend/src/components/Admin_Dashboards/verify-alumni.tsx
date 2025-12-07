
import { toast } from "react-toastify"
import { verificationMessage, verifyUser } from "../../services/api"
import { useState } from "react"
import { motion } from "motion/react"

interface  ModalProps{
    isOpen: boolean
    onClose: () => void
    userName: string
    verifiedUser: boolean
    userId: string
}

  
function Verify_alumni_modal({isOpen, onClose, userName, userId, verifiedUser}: ModalProps) {

    const [loading, setLoading] = useState(false)
    const handleVerifyUser = async (userId: string, currentStatus: boolean) => {
        try {
            setLoading(true);
            await verifyUser(userId, !currentStatus);
            toast.success("Alumni verification changed successfully!")

            const maxRetries = 1; // number of retries
            let attempt = 0;
            let messageSent = false;

            while (attempt <= maxRetries && !messageSent) {
                try {
                    await verificationMessage(userId);
                    messageSent = true; // success
                } catch (msgErr) {
                    attempt++;
                    console.error(`Failed to send verification message (attempt ${attempt}):`, msgErr);

                    if (attempt <= maxRetries) {
                        console.log("Retrying in 5 seconds...");
                        toast.info("Message sending failed. Retrying in 5 seconds...", {autoClose: 5000});
                        await new Promise(res => setTimeout(res, 5000));
                    } else {
                        toast.error("Message sending failed. Max retries reached. Reverting verification status...");

                        try {
                            await verifyUser(userId, currentStatus);
                            toast.info("Verification status has been reset.");
                        } catch (revertErr) {
                            console.error("Failed to revert verification:", revertErr);
                            toast.info("Critical: could not reset verification status. Please check manually.");
                        }
                    }
                }
            }
        } catch (err) {
            console.error("Error verifying user:", err);
            toast.error("Failed to update user verification status.");
        } finally {
            onClose();
            setLoading(false);
        }
    }

    if (!isOpen) return null;

    if(verifiedUser) {
        return(
        <>
        <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
            <div className="absolute inset-0  backdrop-contrast-50" onClick={onClose}/>
            <div className="relative bg-white  p-6 rounded-lg shadow-lg max-w-md w-full">
                <button onClick={onClose} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                <h2 className="text-2xl font-bold mb-4">Unverify Alumni</h2>
                    <p className="mb-4 text-center">Are you sure you want to unverify {userName}? You can verify again later.</p>
                    <div className="flex justify-end">
                      <div className="mr-3">
                        <button disabled={loading} onClick={onClose} 
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-800
                                    rounded-2xl text-white text-lg cursor-pointer transition-opacity
                                    disabled:opacity-70 disabled:cursor-not-allowed "
                        >Cancel</button>
                      </div>
                      <div className="mr-3">
                        <button
                            disabled={loading}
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
                <div className="absolute inset-0  backdrop-contrast-50" onClick={onClose}/>
                <div className="relative bg-white  p-6 rounded-lg shadow-lg max-w-md w-full">
                    <button onClick={onClose} disabled={loading} className="absolute top-3 right-3 text-gray-500 disabled:opacity-70 disabled:cursor-not-allowed hover:text-gray-700">✕</button>
                    <h2 className="text-2xl font-bold mb-4">Verify Alumni</h2>
                        <p className="mb-4 text-center">Are you sure you want to verify {userName}? You can unverify later.</p>
                        <div className="flex justify-end">
                            <div className="mr-3">
                                <button disabled={loading} onClick={onClose} 
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-800
                                            rounded-2xl text-white text-lg cursor-pointer transition-opacity
                                            disabled:opacity-70 disabled:cursor-not-allowed "
                                >Cancel</button>
                            </div>
                            <div className="mr-3">
                                <button
                                    disabled={loading}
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
