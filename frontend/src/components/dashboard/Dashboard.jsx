import { useState, useRef, useEffect } from 'react';
import AdminStats from '../hospital/AdminStats';
import PermissionGuard from '../auth/PermissionGuard';
import PendingHospitalRequests from '../hospital/PendingHospitalRequests';
import WelcomeSection from './WelcomeSection';
import ViewAllHospitals from '../hospital/ViewAllHospitals';
import { useSelector } from 'react-redux';
import { useViewStaffRequestsQuery } from '../../services/hospitalStaffApi';
import DashboardRecentStaffRequests from './DashboardRecentStaffRequests';
import DashboardDepartments from './DashboardDepartments';
import DashboardLabs from './DashboardLabs';
import DashboardPharmacies from './DashboardPharmacies';
import TodayAppointments from './TodayAppointments';
import LabStaffDashboard from './LabStaffDashboard';
import PharmacyDashboard from './PharmacyDashboard';
import MedicineHeadDashboard from './MedicineHeadDashboard';
import PatientDashboard from './PatientDashboard';

function Dashboard() {
  const [tab, setTab] = useState(3);
  const contentRef = useRef(null);

  const { user } = useSelector(state => state.auth);
  const ifHospitalAdmin = user?.hospitalRoles
    ? Object.values(user.hospitalRoles).flat().includes("ROLE_HOSPITAL_ADMIN")
    : false;

  const isLabStaff = user?.hospitalRoles
    ? Object.values(user.hospitalRoles)
      .flat()
      .some((role) => role.includes('LAB')) // adjust to your exact role constant, e.g. "ROLE_LAB_STAFF"
    : false;

  const isPharmacyUser = user?.hospitalRoles
    ? Object.values(user.hospitalRoles)
      .flat()
      .some((role) => role.includes('PHARMACY'))
    : false;

  const hospitalId = ifHospitalAdmin && Object.keys(user.hospitalRoles).find(
    key => user.hospitalRoles[key].includes("ROLE_HOSPITAL_ADMIN")
  );

  const { data: staffRequests, isLoading, isError, error } = useViewStaffRequestsQuery(hospitalId, {
    skip: !hospitalId,
  });
  console.log(staffRequests);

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
            <ViewAllHospitals dashboardView={true} filterVal={"ALL"} />
          </PermissionGuard>
        )}

        {tab === 2 && (
          <PermissionGuard permission={"VIEW_HOSPITALS"}>
            <ViewAllHospitals dashboardView={true} filterVal={"ACTIVE"} />
          </PermissionGuard>
        )}

        {tab === 3 && (
          <PermissionGuard permission={"VIEW_HOSPITAL_REQUESTS"}>
            <PendingHospitalRequests dashboardView={true} />
          </PermissionGuard>
        )}

        {tab === 4 && (
          <PermissionGuard permission={"VIEW_HOSPITALS"}>
            <ViewAllHospitals dashboardView={true} filterVal={"INACTIVE"} />
          </PermissionGuard>
        )}

        <div className='grid grid-cols-2 gap-4 px-6'>
          <PermissionGuard permission={"VIEW_JOIN_REQUESTS"}>
            <DashboardRecentStaffRequests
              requests={staffRequests?.filter(request => request.status === 'PENDING')}
              isLoading={isLoading}
              isError={isError}
            />
          </PermissionGuard>
          <PermissionGuard permission={"MANAGE_HOSPITAL"}>
            <DashboardDepartments />
          </PermissionGuard>

        </div>

        <div className='grid grid-cols-2 gap-4 px-6'>
          <PermissionGuard permission={"MANAGE_HOSPITAL"}>
            <DashboardLabs />
          </PermissionGuard>
          <PermissionGuard permission={"MANAGE_HOSPITAL"}>
            <DashboardPharmacies />
          </PermissionGuard>

        </div>
        <div className='py-3 px-4'>
          <PermissionGuard permission={"VIEW_PATIENT_QUEUE"}>
            <TodayAppointments />
          </PermissionGuard>

        </div>
        <PermissionGuard permission={"MANAGE_LAB_ORDERS"}>
          <LabStaffDashboard />
        </PermissionGuard>
        <PermissionGuard permission={"VIEW_MY_PHARMACIES"}>
          <PharmacyDashboard />
        </PermissionGuard>
        <PermissionGuard permission={"MANAGE_MEDICINE"}>
          <MedicineHeadDashboard />
        </PermissionGuard>

        <PatientDashboard />
      </div >

    </>


  );
}

export default Dashboard;
