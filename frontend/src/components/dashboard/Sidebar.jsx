import React from 'react'
import SidebarImage from '../../assets/SidebarImage.png'
import { SidebarItems } from '../../config/navigation';
import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { GiHamburgerMenu } from "react-icons/gi";

export default function Sidebar({ onToggle }) {
    console.log(useSelector(state => state.auth.user));
    
    const permissions = useSelector(state => state.auth.user?.permissions || []);
    const visibleItems = SidebarItems.filter(item => !item.permission || permissions.includes(item.permission));

    return (
        <aside
            className="w-70 h-[calc(100vh-4.5rem)] pt-2 overflow-hidden z-40 flex flex-col justify-between text-left bg-white
            fixed top-[4.5rem] left-0 shadow-xl 
            md:sticky md:top-18 md:shadow-none" 
        >
            <div className="px-4 flex-shrink-0">
                <button className='p-2 rounded hover:bg-gray-100 transition-colors' onClick={onToggle}>
                    <GiHamburgerMenu size={25} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pt-3 pb-4 space-y-2">
                <nav className="space-y-2">
                    {visibleItems.map(item => {
                        const Icon = item.icon;
                        const ActiveIcon = item.iconActive;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => {
                                    if (window.innerWidth < 768) onToggle();
                                }}
                                className={({ isActive }) =>
                                    `flex items-center px-4 py-2 rounded hover:bg-bg-select transition-all duration-150 hover:scale-102 active:scale-95 ${isActive ? "bg-bg-select text-bg-primary" : "text-bg-primary bg-transparent"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive ? <ActiveIcon size={25} className='inline mr-2' /> : <Icon size={25} className='inline mr-2' />}
                                        <span className='text-lg'>{item.label}</span>
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto border-t border-gray-50 bg-white flex-shrink-0">
                <img 
                    src={SidebarImage} 
                    alt="Better Healthcare for a Healthier Tomorrow" 
                    className="w-full rounded-lg object-cover" 
                />
            </div>
        </aside>
    );
}
