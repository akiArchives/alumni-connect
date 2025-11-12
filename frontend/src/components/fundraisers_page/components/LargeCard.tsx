import React from "react";
interface LargeCardProps {
  children: React.ReactNode;
}
const LargeCard = ({ children }: LargeCardProps) => {
  return (
    <div className="px-4 py-4 h-[375px] flex-nowrap w-full">{children}</div>
  );
};

export default LargeCard;
