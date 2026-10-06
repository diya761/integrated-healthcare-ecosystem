import React from 'react'

function InputBox({
    label = "",
    placeholder = "",
    type = "text",
    error,
    ...props

}) {
    return (
        <>
            <div>
                <label className='text-lg text-text-input py-2'>{label}</label>
                <input
                    type={type}
                    placeholder={placeholder}
                    className='text-lg text-black bg-white p-3 m-2 rounded-2xl shadow-md'
                    {...props}
                />

                {error && <p className='text-md text-text-error mb-0'>{error}</p>}
            </div>
        </>
    )
}

export default InputBox
