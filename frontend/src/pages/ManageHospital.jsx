import React from 'react'
import Department from '../components/department/Department'
import Lab from '../components/laboratory/Lab'
import PermissionGuard from '../components/auth/PermissionGuard'
import Pharmacy from '../components/pharmacy/Pharmacy'

function ManageHospital() {
    return (
        <>
            <div className='mb-20'>
                <PermissionGuard permission={"CREATE_DEPARTMENT"}>
                    <Department />
                </PermissionGuard>

                <PermissionGuard permission={"CREATE_LABORATORY"}>
                    <Lab />
                </PermissionGuard>

                <PermissionGuard permission={"ADD_PHARMACY"}>
                    <Pharmacy />
                </PermissionGuard>
            </div>
        </>
    )
}

export default ManageHospital
