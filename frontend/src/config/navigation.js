import { IoDocumentsOutline, IoDocuments, IoHomeOutline, IoHomeSharp } from "react-icons/io5";
import { HiOutlineDocumentText, HiDocumentText, HiOutlineClipboardDocumentList, HiClipboardDocumentList } from "react-icons/hi2";
import { FaHospital, FaRegHospital, FaRegAddressBook, FaAddressBook } from "react-icons/fa";
import {  } from "react-icons/io5";
import { MdMedicalInformation, MdOutlineMedicalInformation } from "react-icons/md";

export const SidebarItems = [
    {
        label: "Overview",
        icon: IoHomeOutline,
        iconActive: IoHomeSharp,
        path: "/dashboard",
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
        label: "Hospitals",
        icon: FaRegHospital,
        iconActive: FaHospital,
        path: "/hospitals",
        permission: null
    },
    {
        label: "Join a Hospital",
        icon: MdOutlineMedicalInformation,
        iconActive: MdMedicalInformation,
        path: "/join-hospital",
        permission: null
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
]