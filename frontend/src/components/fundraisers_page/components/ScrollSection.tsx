import React from "react";

interface ScrollSectionProps {
  children?: React.ReactNode;
}
const ScrollSection = ({ children }: ScrollSectionProps) => {
  return (
    <>
      <div className=" flex-1 p-1 w-[31.3%] h-[220p]  shrink-0">{children}</div>
    </>
  );
};

export default ScrollSection;
