import React from 'react'
import { useSelector } from 'react-redux';
import { Outlet, useNavigate } from 'react-router-dom'

function ProtectedRoute() {
    const navigate = useNavigate();
    const { isAuthenticated } = useSelector(state => state.auth)

    if(!isAuthenticated){
        navigate("/login")
        return null;
    }

    return <Outlet />
}

export default ProtectedRoute;