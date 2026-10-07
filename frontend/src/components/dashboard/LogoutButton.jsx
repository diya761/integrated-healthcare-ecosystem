import React from 'react'
import Button from '../ui/Button'
import { useDispatch } from 'react-redux'
import { useLogoutMutation } from '../../services/authApi';
import { clearCredentials } from '../../store/features/authSlice';
import { useNavigate } from 'react-router-dom';

function LogoutButton() {
    const dispatch = useDispatch();
    const [logout, { isLoading, error }] = useLogoutMutation();

    const handleLogout = async () => {
        try {
            await logout().unwrap();
        }
        catch(error){
            console.log(error);
        }
        finally {
            dispatch(clearCredentials());
        }
    }

    return (
        <Button
            type="click"
            onClick={handleLogout}
                                                className="rounded-xl my-5 px-4"

        >
            { isLoading ? "Logging out..." : "Logout"}
        </Button>
    )
}

export default LogoutButton
