import React from "react";

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const PaginationSection: React.FC<Props> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center mt-6 select-none">
      <button
        aria-label="Previous page"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className={`text-red-900 font-bold text-3xl mx-3 disabled:text-red-300`}
      >
        ‹
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          disabled={page === currentPage}
          aria-current={page === currentPage ? "page" : undefined}
          className={`mx-1 px-3 py-1 rounded-md font-semibold border border-red-900
            ${
              page === currentPage
                ? "bg-red-900 text-white cursor-default"
                : "text-red-900 hover:bg-red-100"
            }
            disabled:cursor-default disabled:opacity-70`}
        >
          {page}
        </button>
      ))}

      <button
        aria-label="Next page"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className={`text-red-900 font-bold text-3xl mx-3 disabled:text-red-300`}
      >
        ›
      </button>
    </div>
  );
};

export default PaginationSection;
