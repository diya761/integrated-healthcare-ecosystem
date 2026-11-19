import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import RegisterUserPage from './pages/RegisterUserPage.jsx'
import RegisterHospitalPage from './pages/RegisterHospitalPage.jsx'
import { Provider } from 'react-redux'
import { store } from './store/store.js'
import AuthInitializer from './components/auth/AuthInitializer.jsx'
import Dashboard from './components/dashboard/Dashboard.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import Layout from './pages/Layout.jsx'
import ViewAllHospitals from './components/hospital/ViewAllHospitals.jsx'
import PendingHospitalRequests from './components/hospital/PendingHospitalRequests.jsx'
import AllHospitalRequests from './components/hospital/AllHospitalRequests.jsx'
import HospitalJoinRequest from './components/hospital/HospitalJoinRequest.jsx'
import NewStaffRequests from './components/hospital/NewStaffRequests.jsx'
import ManageHospital from './pages/ManageHospital.jsx'
import BookAppointment from './pages/BookAppointment.jsx'
import AppointmentForm from './components/appointment/AppointmentForm.jsx'
import PharmacyInventory from './components/pharmacy/PharmacyInventory.jsx'
import ManagePharmacy from './components/pharmacy/ManagePharmacy.jsx'
import ManageMedicine from './components/medicine/ManageMedicine.jsx'
import PatientAppointments from './components/appointment/PatientAppointments.jsx'
import MyAppointments from './components/appointment/MyAppointments.jsx'
import Consultation from './components/appointment/Consultation.jsx'
import HealthRecordView from './components/appointment/HealthRecordView.jsx'
import ManagePharmacyOrders from './components/pharmacy/ManagePharmacyOrders.jsx'
import ManageLabOrders from './components/laboratory/ManageLabOrders.jsx'
import InvoiceDetails from './components/invoice/InvoiceDetails.jsx'
import PatientInvoices from './components/invoice/PatientInvoices.jsx'
import OrderMedicines from './components/medicine/OrderMedicines.jsx'
import BookLabTest from './components/laboratory/BookLabTest.jsx'
import UserProfile from './components/ui/UserProfile.jsx'
import UserLeaveManagement from './components/leave/UserLeaveManagement.jsx'
import AdminLeaveManagement from './components/leave/AdminLeaveManagement.jsx'
import ViewHospitalJoinRequests from './components/hospital/ViewHospitalJoinRequests.jsx'

const router = createBrowserRouter(
  createRoutesFromElements(
     <Route 
      path='/' 
      element={
        <AuthInitializer>
          <App />
        </AuthInitializer>
      }
    >
      <Route path='/login' element={<LoginPage />} />
      <Route path='/register' element={<RegisterUserPage />} />
      <Route path='/register-hospital' element={<RegisterHospitalPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/hospital-requests' element={<ViewHospitalJoinRequests />} />
          <Route path='/hospitals' element={<ViewAllHospitals />} />
          <Route path='/join-hospital' element={<HospitalJoinRequest />} />
          <Route path='/staff-requests' element={<NewStaffRequests />} />
          <Route path='/manage-hospital' element={<ManageHospital />} />
          <Route path='/book-appointment' element={<BookAppointment />} />
          <Route path='/pharmacy-inventory/:pharmacyId' element={<PharmacyInventory />} />
          <Route path='/pharmacy/orders/:pharmacyId' element={<ManagePharmacyOrders />} />
          <Route path='/manage-pharmacy' element={<ManagePharmacy />} />
          <Route path='/manage-medicine' element={<ManageMedicine />} />
          <Route path='/manage-lab' element={<ManageLabOrders />} />
          <Route path='/patient-appointments' element={<PatientAppointments />} />
          <Route path='/my-appointments' element={<MyAppointments />} />
          <Route path='/consultation/:appointmentId' element={<Consultation />} />
          <Route path='/appointment-details/:appointmentId' element={<HealthRecordView />} />
          <Route path='/invoice/appointment/:appointmentId' element={<InvoiceDetails />} />
          <Route path='/invoice' element={<PatientInvoices />} />
          <Route path='/invoice/:invoiceId' element={<InvoiceDetails />} />
          <Route path='/order-medicine' element={<OrderMedicines />} />
          <Route path='/book-lab-test' element={<BookLabTest />} />
          <Route path='/my-profile' element={<UserProfile />} />
          <Route path='/leave' element={<UserLeaveManagement />} />
          <Route path='/manage-leaves' element={<AdminLeaveManagement />} />
        </Route>
      </Route>
    </Route>
  )
)

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
      <RouterProvider router={router} />
  </Provider>
)
