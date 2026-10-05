import React from 'react'
import { useSelector } from 'react-redux'
import LogoutButton from '../components/LogoutButton';
import Button from '../components/Button';
import PermissionGuard from '../components/auth/PermissionGuard';

function Dashboard() {
    const { user } = useSelector(state => state.auth);
    const isAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).includes("SUPER_ADMIN")
        : false;

    return (
        <>
            <div className='w-2xl flex flex-wrap justify-center mx-auto my-10'>

                {isAdmin ?
                    <h1 className='text-2xl my-4'>Welcome Super Admin! </h1> :
                    <h1 className='text-2xl my-4'>
                        Welcome {user?.firstName} {user?.lastName}!
                    </h1>}

                <PermissionGuard permission={"APPROVE_AND_ADD_HOSPITAL"}>
                    <Button>Super Admin View</Button>
                </PermissionGuard>

                <LogoutButton />
            </div>
        </>
    )
}

export default Dashboard
