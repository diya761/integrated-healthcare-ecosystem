import React from 'react'

function Loader({loaderMsg = "Loading..."}) {
    return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600 font-medium">{loaderMsg}</span>
        </div>
    )
}

export default Loader
