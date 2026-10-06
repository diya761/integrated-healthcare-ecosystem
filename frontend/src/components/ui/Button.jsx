import React from 'react'

function Button({
    children,
    type = "button",
    loading = false,
    ...props
}) {
    return (
        <>
        <button 
        type={type}
        className='w-full p-2 my-3 mx-2 text-lg text-white bg-bg-primary rounded-xl shadow-md transition-all duration-100 hover:scale-101 active:scale-95"'
        {...props}
        disabled={loading || props.disabled}
        >
        {loading ? "Please wait..." : children}</button>
        </>
    )
}

export default Button;
