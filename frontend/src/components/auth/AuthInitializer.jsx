import React, { useEffect } from 'react'
import { useGetMeQuery } from '../../services/authApi'
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../store/features/authSlice';
import { clearCredentials } from '../../store/features/authSlice';
import { useLocation, useNavigate } from 'react-router-dom';

const publicRoutes = [
    "/login",
    "/register",
    "/register-hospital"
]

function AuthInitializer({ children }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const location = useLocation();
    const isPublicRoute = publicRoutes.includes(location.pathname);

    const {
        isLoading,
        isFetching,
    } = useGetMeQuery(
        undefined,
        {
            skip: isPublicRoute,
        }
    ); // executed immediately when component loaded


    if (isLoading) {
        return <div>Loading...</div>;
    }

    return children;
}

export default AuthInitializer
