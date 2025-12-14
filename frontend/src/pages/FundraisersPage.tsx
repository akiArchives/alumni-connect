import Header from "../components/Header";
import FundraisersPageContents from "../components/fundraisers_page/components/FundraisersPageContents";

const FundraisersPage = () => {
  return (
    <>
      <div className="w-full min-h-screen flex flex-col items-center gap-[10px] overflow-x-hidden">
        <Header />
        <div className="w-[80%] mx-auto flex flex-col min-h-screen ">
          <FundraisersPageContents />
        </div>
      </div>
    </>
  );
};

export default FundraisersPage;
