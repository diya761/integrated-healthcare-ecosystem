import React, { useEffect, useState } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6'

function PaginationButtons({
    currentPage,
    setCurrentPage,
    totalPages
}) {

    const [inputVal, setInputVal] = useState(currentPage.toString());

    useEffect(() => {
        setInputVal(currentPage.toString());
    }, [currentPage]);

    const handleInputChange = (e) => {
        setInputVal(e.target.value);
    };

    const handleInputBlurOrSubmit = () => {
        const num = parseInt(inputVal, 10);
        if (!isNaN(num) && num >= 1 && num <= totalPages) {
            setCurrentPage(num);
        } else {
            setInputVal(currentPage.toString());
        }
    };
    return (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-2 pb-3">

            <div className="flex items-center gap-3">

                {/* Previous Button */}
                <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    type="button"
                    className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:pointer-events-none disabled:opacity-40"
                >
                    <FaChevronLeft className="h-3.5 w-3.5" />
                </button>

                <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-3 py-1 text-sm font-medium select-none text-slate-700 dark:text-slate-300">
                    <span>Page</span>
                    <input
                        type="text"
                        value={inputVal}
                        onChange={handleInputChange}
                        onBlur={handleInputBlurOrSubmit}
                        onKeyDown={(e) => e.key === 'Enter' && handleInputBlurOrSubmit()}
                        className="w-10 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-center font-bold text-slate-800 dark:text-slate-100 outline-none shadow-inner focus:border-green-500 focus:ring-1 focus:ring-green-500 py-0.5 text-sm transition-colors"
                    />
                    <span>of <span className="text-slate-800 dark:text-slate-200 px-1 font-semibold">{totalPages}</span></span>
                </div>

                {/* Next Button */}
                <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    type="button"
                    className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:pointer-events-none disabled:opacity-40"
                >
                    <FaChevronRight className="h-3.5 w-3.5" />
                </button>
            </div>
        </div>
    )
}

export default PaginationButtons