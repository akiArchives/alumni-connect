import React from "react";
interface LargeCardProps {
  children: React.ReactNode;
}
const LargeCard = ({ children }: LargeCardProps) => {
  return <div className="px-4 py-4 h-[375px] flex-nowrap">{children}</div>;
};

export default LargeCard;
