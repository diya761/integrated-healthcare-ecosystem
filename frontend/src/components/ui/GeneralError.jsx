import React from 'react'

function GeneralError() {
    return (
        <div className="p-4 mt-5 mx-auto max-w-5xl bg-red-50 border border-red-200 text-red-900 rounded-lg shadow-sm">
                <p className="font-semibold text-2xl">Error</p>
                <p className="text-lg">
                    Failed to process your request. Please try again later.
                </p>
            </div>
    )
}

export default GeneralError
