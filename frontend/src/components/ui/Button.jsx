import React from 'react'

function Button({ children, type = "button", loading = false, className= "", ...props }) {
  return (
    <button 
      type={type} 
      className={` ${className} w-full py-2 font-medium text-sm md:text-lg text-white bg-gradient-to-r from-green-950 to-green-900 hover:from-emerald-800 hover:to-green-900 shadow-md transition-all duration-50 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer  disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none `}
      {...props} 
      disabled={loading || props.disabled} 
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2">
          <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Please wait...</span>
        </div>
      ) : children}
    </button>
  )
}

export default Button;
