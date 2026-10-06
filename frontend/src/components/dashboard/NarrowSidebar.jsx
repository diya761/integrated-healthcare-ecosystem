import React from 'react'
import { SidebarItems } from '../../config/navigation';
import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { GiHamburgerMenu } from "react-icons/gi";

export default function NarrowSidebar({ onToggle }) {
    const permissions = useSelector(state => state.auth.user?.permissions || []);
    const visibleItems = SidebarItems.filter(item => !item.permission || permissions.includes(item.permission));

    return (
        <aside className="w-20 h-[calc(100vh-4.5rem)] sticky top-18 pt-2 overflow-hidden z-40 bg-white flex flex-col items-center text-left">
            
            <div className="flex-shrink-0">
                <button className='p-2 rounded hover:bg-gray-100 transition-colors' onClick={onToggle}>
                    <GiHamburgerMenu size={25} />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto space-y-4 pt-5 pb-4 w-full flex flex-col items-center no-scrollbar">
                {visibleItems.map(item => {
                    const Icon = item.icon;
                    const ActiveIcon = item.iconActive;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            title={item.label}
                            className={({ isActive }) =>
                                `p-3 rounded-xl hover:bg-bg-select transition-all duration-150 hover:scale-102 active:scale-95 flex justify-center items-center ${
                                    isActive ? "bg-bg-select text-bg-primary" : "text-bg-primary bg-transparent"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {isActive ? <ActiveIcon size={25} /> : <Icon size={25} />}
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}
