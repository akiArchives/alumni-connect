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

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page
      pages.push(1);

      // Calculate range around current page
      const startPage = Math.max(2, currentPage - 1);
      const endPage = Math.min(totalPages - 1, currentPage + 1);

      // Add ellipsis after first page if needed
      if (startPage > 2) {
        pages.push("...");
      }

      // Add pages around current page
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      // Add ellipsis before last page if needed
      if (endPage < totalPages - 1) {
        pages.push("...");
      }

      // Show last page
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="flex justify-center items-center mt-8 mb-4 select-none gap-2">
      <button
        aria-label="Previous page"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className={`text-red-900 font-bold text-3xl px-3 py-1 rounded-md transition-all duration-200
          ${
            currentPage === 1
              ? "text-red-300 cursor-not-allowed"
              : "hover:bg-red-100 hover:scale-110 active:scale-95"
          }`}
      >
        ‹
      </button>

      <div className="flex gap-1">
        {renderPageNumbers().map((page, index) =>
          page === "..." ? (
            <span key={`ellipsis-${index}`} className="px-3 py-1 text-red-900">
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page as number)}
              disabled={page === currentPage}
              aria-current={page === currentPage ? "page" : undefined}
              className={`min-w-[40px] px-3 py-1 rounded-md font-semibold border-2 transition-all duration-200
                ${
                  page === currentPage
                    ? "bg-red-900 text-white border-red-900 cursor-default shadow-md scale-105"
                    : "text-red-900 border-red-900 hover:bg-red-100 hover:scale-110 hover:shadow-md active:scale-95"
                }`}
            >
              {page}
            </button>
          )
        )}
      </div>

      <button
        aria-label="Next page"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className={`text-red-900 font-bold text-3xl px-3 py-1 rounded-md transition-all duration-200
          ${
            currentPage === totalPages
              ? "text-red-300 cursor-not-allowed"
              : "hover:bg-red-100 hover:scale-110 active:scale-95"
          }`}
      >
        ›
      </button>
    </div>
  );
};

export default PaginationSection;
