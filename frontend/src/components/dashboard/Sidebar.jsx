import React, { useState } from 'react';
import SidebarImage from '../../assets/SidebarImage.png';
import { SidebarItems } from '../../config/navigation';
import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { GiHamburgerMenu } from "react-icons/gi";

export default function Sidebar({ isOpen: externalIsOpen, onToggle: externalOnToggle }) {
    const [internalIsOpen, setInternalIsOpen] = useState(true);
    const isCollapsed = externalIsOpen !== undefined ? !externalIsOpen : !internalIsOpen;

    const handleToggle = () => {
        if (externalOnToggle) {
            externalOnToggle();
        } else {
            setInternalIsOpen(prev => !prev);
        }
    };

    const permissions = useSelector(state => state.auth.user?.permissions || []);
    const visibleItems = SidebarItems.filter(
        item => !item.permission || permissions.includes(item.permission)
    );

    return (
        <aside
            className={`h-[calc(100vh-4.5rem)] pt-2 overflow-hidden z-40 flex flex-col justify-between text-left bg-white
            fixed top-[4.5rem] left-0 shadow-xl transition-all duration-300 ease-in-out
            md:sticky md:top-18 md:shadow-none
            ${isCollapsed ? "w-20" : "w-70"}`}
        >
            {/* Hamburger Toggle */}
            <div className={`px-4 py-1 flex-shrink-0 flex ${isCollapsed ? "justify-center" : "justify-start"}`}>
                <button
                    className="p-2 rounded hover:bg-gray-100 transition-colors"
                    onClick={handleToggle}
                    aria-label="Toggle sidebar"
                >
                    <GiHamburgerMenu size={25} />
                </button>
            </div>

            {/* Navigation Items */}
            <div className="flex-1 overflow-y-auto px-4 pt-3 pb-4 scrollbar-thin">
                <nav className={`flex flex-col ${isCollapsed ? "space-y-4 items-center pt-2" : "space-y-2"}`}>
                    {visibleItems.map(item => {
                        const Icon = item.icon;
                        const ActiveIcon = item.iconActive;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                title={isCollapsed ? item.label : undefined}
                                onClick={() => {
                                    if (window.innerWidth < 768 && !isCollapsed) {
                                        handleToggle();
                                    }
                                }}
                                className={({ isActive }) =>
                                    `flex items-center hover:bg-bg-select transition-all duration-150 hover:scale-102 active:scale-95
                                    ${isCollapsed ? "p-3 rounded-xl justify-center" : "px-4 py-2 rounded w-full"}
                                    ${isActive ? "bg-bg-select text-bg-primary" : "text-bg-primary bg-transparent"}`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span className="flex-shrink-0">
                                            {isActive ? <ActiveIcon size={25} /> : <Icon size={25} />}
                                        </span>
                                        {!isCollapsed && (
                                            <span className="text-lg ml-2 whitespace-nowrap overflow-hidden">
                                                {item.label}
                                            </span>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom Image */}
            {!isCollapsed && (
                <div className="mt-auto border-none bg-white flex-shrink-0 transition-opacity duration-300">
                    <img
                        src={SidebarImage}
                        alt="Better Healthcare for a Healthier Tomorrow"
                        className="w-full rounded-lg object-cover"
                    />
                </div>
            )}
        </aside>
    );
}