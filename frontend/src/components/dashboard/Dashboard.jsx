import { useState, useRef, useEffect } from 'react';
import AdminStats from '../hospital/AdminStats';
import PermissionGuard from '../auth/PermissionGuard';
import PendingHospitalRequests from '../hospital/PendingHospitalRequests';
import WelcomeSection from './WelcomeSection';
import ViewAllHospitals from '../hospital/ViewAllHospitals';

function Dashboard() {
  const [tab, setTab] = useState(3);
  const contentRef = useRef(null);

  // first page load
  const isFirstRender = useRef(true);

  useEffect(() => {
    // skip the scroll on the initial page mount
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // timeout to ensure React has fully rendered the new tab component
    const timer = setTimeout(() => {
      if (contentRef.current) {
        contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [tab]);


  return (
    <>
      <WelcomeSection />
      
      <div ref={contentRef} style={{ scrollMarginTop: '60px' }}>
        <PermissionGuard permission={"VIEW_ADMIN_STATS"}>
          <AdminStats setTab={setTab} />
        </PermissionGuard>

        {tab === 1 && (
          <PermissionGuard permission={"VIEW_HOSPITALS"}>
            <ViewAllHospitals filterVal={"ALL"} />
          </PermissionGuard>
        )}

        {tab === 2 && (
          <PermissionGuard permission={"VIEW_HOSPITALS"}>
            <ViewAllHospitals filterVal={"ACTIVE"} />
          </PermissionGuard>
        )}

        {tab === 3 && (
          <PermissionGuard permission={"VIEW_NEW_HOSPITAL_REQUESTS"}>
            <PendingHospitalRequests dashboardView={true} />
          </PermissionGuard>
        )}

        {tab === 4 && (
          <PermissionGuard permission={"VIEW_HOSPITALS"}>
            <ViewAllHospitals filterVal={"INACTIVE"} />
          </PermissionGuard>
        )}
      </div>
    </>
  );
}

export default Dashboard;
