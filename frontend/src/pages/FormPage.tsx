import Header from "../components/Header";
import FundraiserForm from "../components/fundraiser_form/FundraiserForm";
const FormPage = () => {
  return (
    <>
      <Header />
      <div className="w-full min-h-screen px-[30px] py-[15px]">
        <FundraiserForm />
      </div>
    </>
  );
};

export default FormPage;
