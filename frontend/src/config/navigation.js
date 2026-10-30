import { IoDocumentsOutline, IoDocuments, IoHomeOutline, IoHomeSharp, IoPeople } from "react-icons/io5";
import { HiOutlineDocumentText, HiDocumentText, HiOutlineClipboardDocumentList, HiClipboardDocumentList } from "react-icons/hi2";
import { FaHospital, FaRegHospital, FaRegAddressBook, FaAddressBook } from "react-icons/fa";
import { MdLibraryAdd, MdMedicalInformation, MdOutlineMedicalInformation } from "react-icons/md";
import { BiAddToQueue, BiInjection, BiSolidInjection } from "react-icons/bi";
import { GiMedicines } from "react-icons/gi";
import { AiOutlineMedicineBox } from "react-icons/ai";
import { AiFillMedicineBox } from "react-icons/ai";
import { TbStethoscope } from "react-icons/tb";
import { GrTest } from "react-icons/gr";
import { FaFileInvoiceDollar } from "react-icons/fa6";
import { BsCapsulePill } from "react-icons/bs";

export const SidebarItems = [
    {
        label: "Overview",
        icon: IoHomeOutline,
        iconActive: IoHomeSharp,
        path: "/dashboard",
        permission: null
    },
    {
        label: "Book Appointment",
        icon: BiAddToQueue,
        iconActive: MdLibraryAdd,
        path: "/book-appointment",
        permission: null
    },
        {
        label: "Order Medicines",
        icon: GiMedicines,
        iconActive: GiMedicines,
        path: "/order-medicine",
        permission: null
    },
            {
        label: "Book Lab Test",
        icon: BiInjection,
        iconActive: BiSolidInjection,
        path: "/book-lab-test",
        permission: null
    },
    {
        label: "Hospitals",
        icon: FaRegHospital,
        iconActive: FaHospital,
        path: "/hospitals",
        permission: null
    },
    {
        label: "Join Hospital Staff",
        icon: MdOutlineMedicalInformation,
        iconActive: MdMedicalInformation,
        path: "/join-hospital",
        permission: null
    },
    {
        label: "New Requests",
        icon: HiOutlineDocumentText,
        iconActive: HiDocumentText,
        path: "/hospital-requests",
        permission: "VIEW_NEW_HOSPITAL_REQUESTS"

    },
    {
        label: "All Requests",
        icon: IoDocumentsOutline,
        iconActive: IoDocuments,
        path: "/all-hospital-requests",
        permission: "VIEW_NEW_HOSPITAL_REQUESTS"

    },

    {
        label: "New Staff Requests",
        icon: FaRegAddressBook,
        iconActive: FaAddressBook,
        path: "/staff-requests",
        permission: "VIEW_JOIN_REQUESTS"
    },
    {
        label: "Manage Hospital",
        icon: HiOutlineClipboardDocumentList,
        iconActive: HiClipboardDocumentList,
        path: "/manage-hospital",
        permission: "VIEW_JOIN_REQUESTS"
    },

    {
        label: "Manage Pharmacy",
        icon: AiOutlineMedicineBox,
        iconActive: AiFillMedicineBox,
        path: "/manage-pharmacy",
        permission: "VIEW_PHARMACY_INVENTORY"
    },
    {
        label: "Manage Medicines",
        icon: BsCapsulePill,
        iconActive: BsCapsulePill,
        path: "/manage-medicine",
        permission: "MANAGE_MEDICINES"
    },
    {
        label: "My Appointments",
        icon: TbStethoscope,
        iconActive: TbStethoscope,
        path: "/my-appointments",
        permission: null
    },
    {
        label: "Patient Queue",
        icon: IoPeople,
        iconActive: IoPeople,
        path: "/patient-appointments",
        permission: "VIEW_PATIENT_QUEUE"
    },
        {
        label: "Manage Lab",
        icon: GrTest,
        iconActive: GrTest,
        path: "/manage-lab",
        permission: null
    },
        {
        label: "My Invoices",
        icon: FaFileInvoiceDollar,
        iconActive: FaFileInvoiceDollar,
        path: "/invoice",
        permission: null
    },

]