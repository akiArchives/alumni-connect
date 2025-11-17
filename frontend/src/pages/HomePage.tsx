import React from "react";
import Header from "../components/Header";
import HomePageContents from "../components/home_page/HomePageContent";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
const HomePage = () => {
  const { user } = useAuth();
  return (
    <>
      <div className="w-full min-h-screen flex flex-col items-center gap-[10px] overflow-x-hidden">
        <Header user={user} />
        <div className="w-[80%] mx-auto flex flex-col min-h-screen ">
          <HomePageContents />
        </div>
      </div>
    </>
  );
};

export default HomePage;
