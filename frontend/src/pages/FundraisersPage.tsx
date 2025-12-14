import Header from "../components/Header";
import FundraisersPageContents from "../components/fundraisers_page/components/FundraisersPageContents";

const FundraisersPage = () => {
  return (
    <>
      <div className="w-full min-h-screen flex flex-col items-center gap-[10px] pt-20 overflow-x-hidden">
        <div className="fixed top-0 w-full z-50">
          <Header />
        </div>
        <div className="w-[90%] mx-auto flex flex-col min-h-screen ">
          <FundraisersPageContents />
        </div>
      </div>
    </>
  );
};

export default FundraisersPage;
