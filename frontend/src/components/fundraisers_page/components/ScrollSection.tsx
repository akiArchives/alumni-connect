import React from "react";

interface ScrollSectionProps {
  children?: React.ReactNode;
}
const ScrollSection = ({ children }: ScrollSectionProps) => {
  return (
    <>
      <div className="p-1 w-[320px] h-[220p]  m-2 shrink-0">{children}</div>
    </>
  );
};

export default ScrollSection;
