
import { useAuth } from "../Auth/auth_lib/context/auth_context"
import Header from "./Header"
import { mapApiFundraiserToUI, type FundraiserUI } from "./User Dashboard/types";
import { useEffect, useState } from "react";
import { getMyFundraisers } from "../services/api";

function ProfilePage () {
    const { user } = useAuth()
    const [fundraisers, setFundraisers] = useState<FundraiserUI[]>([]);

    useEffect(() => {
        const fetchFundraisers = async () => {
          try {
            const apiFundraisers = await getMyFundraisers();
            const mapped = apiFundraisers.map(mapApiFundraiserToUI);
            setFundraisers(mapped);
          } catch (err) {
            console.error("Failed to fetch fundraisers:", err);
          }
        };
        fetchFundraisers();
      }, []);
      
    const getInitial = (name: string) => {
        return name.charAt(0).toUpperCase();
    };

    if(user) {
        return(
            <>
            <Header user={user}/>
            <div className="p-5">
                <div className="mb-5">
                    <h1 className="font-bold text-4xl">USER PROFILE</h1>
                </div>
                <div className="pt-5 mx-5 lg:mx-20">
                    <div className="p-5 flex border-b-2 border-gray-400 flex-auto shadow-lg shadow-gray-300 rounded-3xl ">
                        <div className="mr-10 mb-5">
                            <div className=" h-45 w-45 bg-green-500 flex rounded-full">
                                <span className="m-auto text-center text-9xl text-white">{getInitial(user.name)}</span>
                            </div>
                        </div>
                        <div className="">
                            <div className="border-b-2 mb-3 border-red-800">
                                <h2 className="text-3xl">USER INFO</h2>
                            </div>
                            <div className="flex flex-auto">
                                <div className="sm:mr-15">
                                    <p className="mb-3 text-lg text-black">NAME: <strong className="text-lg">{user.name}</strong></p>
                                    <p className="mb-3 text-lg text-black">EMAIL: <strong className="text-lg">{user.email}</strong></p>
                                    <p className="mb-3 text-lg text-black">STATUS: <strong className="text-lg text-green-500">{user.status.toUpperCase()}</strong></p>
                                </div>
                                <div className="">
                                    <p className="mb-3 text-lg text-black">ID NUMBER: <strong className="text-lg">{user.id_num}</strong></p>
                                    <p className="mb-3 text-lg text-black">YEAR GRADUATED: <strong className="text-lg">{user.year_grad}</strong></p>
                                    <p className="mb-3 text-lg text-black">DATE CREATED: <strong className="text-lg">{user.date_created}</strong></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
                
            </>   
        )
    }
    
}

export default ProfilePage