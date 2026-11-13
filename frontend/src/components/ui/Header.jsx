import React, { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { IoNotificationsOutline } from 'react-icons/io5';
import LogoutButton from './LogoutButton';
import AppLogo from './../../assets/MediConnect1.svg';
import { useViewNotificationsQuery } from '../../services/notificationApi';
import NotificationModal from './NotificationModal';
import { useNavigate } from 'react-router-dom';

function Header() {
    const { user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const bellButtonRef = useRef(null);

    const isSuperAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes('SUPER_ADMIN')
        : false;

    const { data: notificationsData } = useViewNotificationsQuery(undefined, {
        skip: !user?.userId,
    });

    const notificationCount = Array.isArray(notificationsData)
        ? notificationsData.length
        : Array.isArray(notificationsData?.data)
            ? notificationsData.data.length
            : 0;

    return (
        <>
            <div className="sticky top-0 z-50 flex h-18 max-w-full items-center justify-between bg-white py-1 pl-3 pr-6">
                <span className="w-70">
                    <img
                        src={AppLogo}
                        alt="MediConnect"
                        className="max-h-20 min-h-10"
                    />
                </span>

                <div className="flex items-center gap-2.5">
                    <button
                        ref={bellButtonRef}
                        type="button"
                        onClick={() => setIsNotificationOpen((prev) => !prev)}
                        aria-label="View notifications"
                        aria-expanded={isNotificationOpen}
                        className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 active:scale-95 ${isNotificationOpen
                            ? 'bg-[#E8F3EF]'
                            : 'hover:bg-gray-100'
                            }`}
                    >
                        <IoNotificationsOutline
                            size={25}
                            className="font-bold text-bg-primary transition-all duration-200 hover:scale-105"
                        />
                        {notificationCount > 0 && (
                            <span className="pointer-events-none absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1A6A56] px-1 text-[11px] font-bold text-white">
                                {notificationCount > 99 ? '99+' : notificationCount}
                            </span>
                        )}
                    </button>

                    <div className="m-1 min-h-8 max-w-2 border border-gray-200" />
                    <button
                        onClick={() => {isSuperAdmin ? navigate("/dashboard") : navigate("/my-profile")}}
                    >
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-bg-select text-xl font-semibold text-bg-primary shadow-3xl shadow-bg-primary transition-all duration-200 hover:scale-105 active:scale-95">
                            <span>
                                {isSuperAdmin
                                    ? 'SA'
                                    : (user?.firstName?.[0] || '') +
                                    (user?.lastName?.[0] || '')}
                            </span>
                        </div>
                    </button>
                    <span className="max-w-24">
                        <LogoutButton />
                    </span>
                </div>
            </div>

            <NotificationModal
                isOpen={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
                anchorRef={bellButtonRef}
            />
        </>
    );
}

export default Header;