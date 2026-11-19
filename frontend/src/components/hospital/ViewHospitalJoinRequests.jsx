import React, { useState } from 'react'
import PendingHospitalRequests from './PendingHospitalRequests';
import AllHospitalRequests from './AllHospitalRequests';


function ViewHospitalJoinRequests() {
    const [viewAllRequests, setViewAllRequests] = useState(false);

    return (
        <>
            {viewAllRequests ?
                <AllHospitalRequests setViewAllRequests={setViewAllRequests} />
                :
                <PendingHospitalRequests setViewAllRequests={setViewAllRequests} />
            }
        </>
    )
}

export default ViewHospitalJoinRequests
