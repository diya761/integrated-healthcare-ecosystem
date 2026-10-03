import React from 'react'

function AuthCard({children}) {
    return (
        <div className='w-xl rounded-2xl shadow-2xl bg-gray-200 p-5 m-5'>
            {children}
        </div>        
    )
}

export default AuthCard;
