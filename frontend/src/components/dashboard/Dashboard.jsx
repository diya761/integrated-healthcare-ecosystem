import AdminStats from "../hospital/AdminStats"
import PermissionGuard from "../auth/PermissionGuard"
import PendingHospitalRequests from "../hospital/PendingHospitalRequests"
import WelcomeSection from "./WelcomeSection"


function Dashboard() {


    return (
        <>
            <WelcomeSection />

            <PermissionGuard permission={"VIEW_ADMIN_STATS"}>
                <AdminStats />
            </PermissionGuard>
            
            <PermissionGuard permission={"VIEW_NEW_HOSPITAL_REQUESTS"}>
                <PendingHospitalRequests dashboardView={true} />
            </PermissionGuard>
        </>
    )
}

export default Dashboard
