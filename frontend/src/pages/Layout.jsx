import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/dashboard/Sidebar';
import Header from '../components/dashboard/Header';
import NarrowSidebar from '../components/dashboard/NarrowSidebar';

function Layout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 768);

    useEffect(() => {
        const handleResize = () => {
            setIsSidebarOpen(window.innerWidth >= 768);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const toggleSidebar = () => {
        setIsSidebarOpen(prev => !prev);
    };

    return (
        <div className="min-h-screen flex flex-col">

            <Header />

            <div className="flex flex-1 transition-transform duration-1000">
                <div className="block transition-all duration-200">
                    {isSidebarOpen ? (
                        <Sidebar onToggle={toggleSidebar} />
                    ) : (
                        <NarrowSidebar onToggle={toggleSidebar} />
                    )}
                </div>

                <main className="flex-1 rounded-tl-2xl p-2 min-h-[calc(100vh-4.5rem)] overflow-y-auto bg-bg-layout pb-10">
                    <Outlet />
                </main>

            </div>
        </div>
    )
}

export default Layout;
