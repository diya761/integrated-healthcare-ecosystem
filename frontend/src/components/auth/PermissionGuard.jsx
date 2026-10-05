import React from 'react'
import { useSelector } from 'react-redux';

function PermissionGuard({permission, children}) {
    const permissions = useSelector(state => state.auth.user?.permissions || []);

    if(!permissions.includes(permission)){
        return null;
    }

    return children;
}

export default PermissionGuard
