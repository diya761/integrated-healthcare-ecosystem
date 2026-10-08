import React from 'react'

function ForbiddenError() {
    return (
        <>
            <div className="p-4 mt-5 mx-auto max-w-5xl bg-red-50 border border-red-200 text-red-900 rounded-lg shadow-sm">
                <p className="font-semibold text-2xl">Error</p>
                <p className="text-lg">
                    Access denied. Please contact your administrator if you believe this is a mistake.
                </p>
            </div>
        </>
    )
}

export default ForbiddenError
