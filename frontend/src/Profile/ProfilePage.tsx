import { useNavigate } from "react-router-dom"
import { useAuth } from "../Auth/auth_lib/context/auth_context"
import Header from "../components/Header"
import { ProfileCard } from "./ProfileCard"
import { ProfileFundraisingDetails } from "./ProfileFundraisingDetails"

function ProfilePage () {
    const { user } = useAuth()
    const navigate = useNavigate()

    if(user) {
        return(
            <>
            <Header />
            <div className="p-5">
                <div className="mb-5 px-10 flex justify-between">
                    <h1 className="font-bold text-4xl">USER PROFILE</h1>
                    {user.status !== "admin" ? (
                        <button
                            onClick={() => navigate("/userdashboard")}
                            className="bg-red-700 text-white text-lg px-4 py-2 rounded-lg hover:bg-red-900"
                            >
                            Go to User Dashboard
                        </button>) : (
                        <button
                            onClick={() => navigate("/admindashboard")}
                            className="bg-red-700 text-white text-lg px-4 py-2 rounded-lg hover:bg-red-900"
                            >
                            Go to Admin Dashboard
                        </button>
                    )}
                </div>
                <div className="pt-5 mx-5 lg:mx-20" >
                    <ProfileCard />
                    <ProfileFundraisingDetails />
                </div>
            </div>
                
            </>   
        )
    }
    
}

export default ProfilePage