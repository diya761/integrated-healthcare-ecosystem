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
        className='w-full p-3 my-2 mx-auto text-xl text-white bg-green-950 rounded-2xl shadow-md'
        {...props}
        disabled={loading || props.disabled}
        >
        {loading ? "Please wait..." : children}</button>
        </>
    )
}

export default Button;
