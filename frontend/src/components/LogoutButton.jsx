import React from 'react'
import Button from './Button'
import { useDispatch } from 'react-redux'
import { useLogoutMutation } from '../services/authApi';
import { clearCredentials } from '../store/features/authSlice';
import { useNavigate } from 'react-router-dom';

function LogoutButton() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [logout, { isLoading, error }] = useLogoutMutation();

    const handleLogout = async () => {
        try {
            console.log("done 1")

            await logout().unwrap();
        }
        catch(error){
            console.log(error);
        }
        finally {
            dispatch(clearCredentials());
            navigate("/login");
        }
    }

    return (
        <Button
            type="click"
            onClick={handleLogout}
        >
            { isLoading ? "Loading..." : "Logout"}
        </Button>
    )
}

export default LogoutButton
