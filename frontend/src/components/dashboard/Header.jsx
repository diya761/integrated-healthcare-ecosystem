import React from 'react'
import LogoutButton from './LogoutButton'
import AppLogo from "../../assets/MediConnect1.svg"
import { IoNotificationsOutline } from "react-icons/io5";
import { useSelector } from 'react-redux';
import InputBox from '../ui/InputBox';


function Header() {
    const { user } = useSelector(state => state.auth);
    const isSuperAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes("SUPER_ADMIN")
        : false;

    return (
        <>
            <div className='sticky top-0 z-50 bg-white max-w-full h-18 overflow-hidden flex justify-between items-center pl-3 py-1 pr-6'>

                <span className="w-70 ">
                    <img src={AppLogo} alt="MediConnect" className='max-h-20 min-h-10' />
                </span>
                
                <div className='flex items-center gap-2.5'>
                    <IoNotificationsOutline size={25} className='text-bg-primary font-bold transition-all duration-200 hover:scale-105 active:scale-95' />
                    <div className='max-w-2 min-h-8 m-1 border border-gray-200'></div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-bg-select text-xl font-semibold text-bg-primary shadow-3xl shadow-bg-primary transition-all duration-200 hover:scale-105 active:scale-95">
                        <span>{isSuperAdmin ? "SA" : user?.firstName[0] + (user?.lastName[0] ? user?.lastName[0] : "")}</span>
                    </div>
                    <span className='max-w-24'><LogoutButton /></span>
                </div>

            </div>
        </>
    )
}

export default Header
