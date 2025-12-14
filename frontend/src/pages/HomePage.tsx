import Header from "../components/Header";
import HomePageContents from "../components/home_page/HomePageContent";
import { useAuth } from "../Auth/auth_lib/context/auth_context";
const HomePage = () => {
  const { user } = useAuth();
  return (
    <>
      <div className="w-full min-h-screen flex flex-col items-center gap-[10px] overflow-x-hidden overflow-y-hidden">
        <div className="fixed top-0 w-full z-50">
          <Header user={user} />
        </div>
        <div className="w-[90%] mx-auto flex flex-col flex-grow">
          <HomePageContents />
        </div>
      </div>
    </>
  );
};

export default HomePage;
