import React, { useMemo } from 'react'
import HospitalImage from '../../assets/HospitalImage2.png'
import { useSelector } from 'react-redux'
import Button from '../ui/Button';
import PermissionGuard from '../auth/PermissionGuard';
import { BsFillSunriseFill } from "react-icons/bs";
import { MdSunny } from "react-icons/md";
import { BsMoonStarsFill } from "react-icons/bs";

function WelcomeSection() {
    const { user } = useSelector(state => state.auth);
    const isSuperAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes("SUPER_ADMIN")
        : false;

    const greeting = useMemo(() => {
        const hour = new Date().getHours();
        if (hour < 12) return {
            message: "Good Morning",
            icon: BsFillSunriseFill,
            className: "text-amber-500"
        };
        if (hour < 17) return {
            message: "Good Afternoon",
            icon: MdSunny,
            className: "text-amber-600"
        };
        return {
            message: "Good Evening",
            icon: BsMoonStarsFill,
            className: "text-indigo-900"
        };
    }, []);

    const GreetingIcon = greeting.icon;

    return (
        <div className='w-full h-50 mx-auto flex justify-between overflow-hidden bg-bg-layout'>
            <div className="flex flex-col gap-4 px-8 pt-8 text-bg-primary text-2xl md:text-3xl font-normal items-left">
                <h1 className="flex items-center gap-2">
                    {isSuperAdmin ? (
                        <>
                            <GreetingIcon size={25} className={greeting.className} />
                            {greeting.message}, <strong className='text-semibold'>Super Admin</strong>
                        </>
                    ) : (
                        <>
                            <GreetingIcon size={25} className={greeting.className} />
                            {greeting.message}, <strong className='text-semibold'>{user?.firstName} {user?.lastName}</strong>
                        </>
                    )}
                </h1>
                <p className='text-lg text-black py-1'>Here's what's happening accross your healthcare platform.</p>
            </div>

            <div className='h-full flex-1 min-w-[40%] max-w-[60%] [mask-image:linear-gradient(to_right,transparent_0%,black_20%)]'>
                <img
                    src={HospitalImage}
                    alt="Hospital Image"
                    className='w-full h-full object-cover object-top'
                />
            </div>
        </div>
    )
}

export default WelcomeSection
