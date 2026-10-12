import React from 'react'
import Department from '../components/hospital/Department'
import PermissionGuard from '../components/auth/PermissionGuard'

function ManageHospital() {
    return (
        <>
            <PermissionGuard permission={"CREATE_DEPARTMENT"}>
                <Department />
            </PermissionGuard>
        </>
    )
}

export default ManageHospital
