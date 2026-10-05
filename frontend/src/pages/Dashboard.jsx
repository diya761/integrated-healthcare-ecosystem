import React from 'react'
import { useSelector } from 'react-redux'
import LogoutButton from '../components/LogoutButton';

function Dashboard() {
    const {user} = useSelector(state => state.auth);

    return (
        <>
        <div className='w-2xl flex flex-wrap justify-center mx-auto my-10'>
        <h1 className='text-2xl my-4'>Welcome {user?.firstName} {user?.lastName}!</h1>

        <LogoutButton />
        </div>
        </>
    )
}

export default Dashboard
