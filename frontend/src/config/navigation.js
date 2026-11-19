import { IoDocumentsOutline, IoDocuments, IoHomeOutline, IoHomeSharp, IoPeople } from "react-icons/io5";
import { HiOutlineDocumentText, HiDocumentText, HiOutlineClipboardDocumentList, HiClipboardDocumentList } from "react-icons/hi2";
import { FaHospital, FaRegHospital, FaRegAddressBook, FaAddressBook } from "react-icons/fa";
import { MdLibraryAdd, MdMedicalInformation, MdOutlineMedicalInformation } from "react-icons/md";
import { BiAddToQueue, BiInjection, BiSolidInjection } from "react-icons/bi";
import { GiMedicines } from "react-icons/gi";
import { AiOutlineMedicineBox } from "react-icons/ai";
import { AiFillMedicineBox } from "react-icons/ai";
import { TbClipboardCheckFilled, TbStethoscope } from "react-icons/tb";
import { GrTest } from "react-icons/gr";
import { FaFileInvoiceDollar, FaPersonWalkingLuggage } from "react-icons/fa6";
import { BsCapsulePill } from "react-icons/bs";
import { LuClipboardCheck } from "react-icons/lu";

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
        permission: "VIEW_HOSPITALS"
    },
    {
        label: "Join Hospital Staff",
        icon: MdOutlineMedicalInformation,
        iconActive: MdMedicalInformation,
        path: "/join-hospital",
        permission: null
    },
    {
        label: "Hospital Requests",
        icon: IoDocumentsOutline,
        iconActive: IoDocuments,
        path: "/hospital-requests",
        permission: "VIEW_HOSPITAL_REQUESTS"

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
        permission: "MANAGE_HOSPITAL"
    },
    {
        label: "Manage Staff Leaves",
        icon: LuClipboardCheck,
        iconActive: TbClipboardCheckFilled,
        path: "/manage-leaves",
        permission: "VIEW_ALL_HOSPITAL_LEAVES"
    },

    {
        label: "Manage Pharmacy",
        icon: AiOutlineMedicineBox,
        iconActive: AiFillMedicineBox,
        path: "/manage-pharmacy",
        permission: "MANAGE_PHARMACY_ORDERS"
    },
    {
        label: "Manage Medicines",
        icon: BsCapsulePill,
        iconActive: BsCapsulePill,
        path: "/manage-medicine",
        permission: "MANAGE_MEDICINE"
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
        permission: "MANAGE_LAB_ORDERS"
    },
    {
        label: "My Invoices",
        icon: FaFileInvoiceDollar,
        iconActive: FaFileInvoiceDollar,
        path: "/invoice",
        permission: null
    },
    {
        label: "Request Leave",
        icon: FaPersonWalkingLuggage,
        iconActive: FaPersonWalkingLuggage,
        path: "/leave",
        permission: "APPLY_FOR_LEAVE"
    },
]