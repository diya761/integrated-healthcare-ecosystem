import React from 'react'
import Loader from '../ui/Loader';
import ForbiddenError from '../ui/ForbiddenError';
import GeneralError from '../ui/GeneralError';

function ResponseHandler({error, isLoading, loaderMsg = "Loading...", children}) {

    if (isLoading) return <Loader loaderMsg="Loading..." />;

    if (error?.status === 403) return <ForbiddenError />

    if (error) {
        console.log(error);
        return <GeneralError error={error} />
    }

    return children;
}

export default ResponseHandler
