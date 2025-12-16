import { Navigate } from "react-router-dom";
import { useAuth } from "../../Auth/auth_lib/context/auth_context";

export function ProfileCard() {
  const { user } = useAuth();
  if (!user) return <Navigate to={"/home"} replace />;

  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };
  let statusColor;

  if (user.status == "unverified") {
    statusColor = "text-red-500";
  } else {
    statusColor = "text-green-500";
  }

  return (
    <div className="p-10 border-b-2 border-gray-400 shadow-lg shadow-gray-300 rounded-3xl flex flex-col sm:flex-row mb-10">
      <div className="mr-10 mb-5">
        <div className=" h-45 w-45 bg-green-500 flex rounded-full">
          <span className="m-auto text-center text-9xl text-white">
            {getInitial(user.name)}
          </span>
        </div>
      </div>
      <div className="w-full">
        <div className="border-b-2 mb-5 border-red-800 w-full">
          <h2 className="text-3xl">ALUMNI INFO</h2>
        </div>
        <div className="flex flex-wrap">
          <div className="sm:mr-15 md:mr-25 lg:mr-30">
            <p className="mb-3 text-lg text-black">
              NAME: <strong className="text-lg">{user.name}</strong>
            </p>
            <p className="mb-3 text-lg text-black">
              EMAIL: <strong className="text-lg">{user.email}</strong>
            </p>
            <p className="mb-3 text-lg text-black">
              STATUS:{" "}
              <strong className={`text-lg ${statusColor}`}>
                {user.status.toUpperCase()}
              </strong>
            </p>
            <p className="mb-3 text-lg text-black">
              PROGRAM: <strong className="text-lg">{user.program_code}</strong>
            </p>
          </div>
          <div className="">
            <p className="mb-3 text-lg text-black">
              ID NUMBER: <strong className="text-lg">{user.id_num}</strong>
            </p>
            <p className="mb-3 text-lg text-black">
              YEAR GRADUATED:{" "}
              <strong className="text-lg">{user.year_grad}</strong>
            </p>
            <p className="mb-3 text-lg text-black">
              DATE CREATED:{" "}
              <strong className="text-lg">{new Date(user.date_created).toLocaleString("en-US", {
                  month: "2-digit",
                  day: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
