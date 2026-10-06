import React, { useEffect } from 'react'
import { useGetMeQuery } from '../../services/authApi'
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../store/features/authSlice';
import { clearCredentials } from '../../store/features/authSlice';
import { useNavigate } from 'react-router-dom';

function AuthInitializer({ children }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        data: user,
        isSuccess,
        isError,
        isLoading,
    } = useGetMeQuery(); // executed immediately when component loaded

    useEffect(() => {
        if (isSuccess && user) {
            dispatch(setCredentials(user))
        }

        if (isError) {
            dispatch(clearCredentials());
            navigate("/login");

        }

    }, [isSuccess, isError, user, dispatch, navigate]);

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return children;
}

export default AuthInitializer
