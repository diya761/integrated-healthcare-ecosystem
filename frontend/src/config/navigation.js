import { IoDocumentsOutline, IoDocuments, IoHomeOutline, IoHomeSharp } from "react-icons/io5";
import { HiOutlineDocumentText, HiDocumentText } from "react-icons/hi2";
import { FaHospital, FaRegHospital } from "react-icons/fa";
import {  } from "react-icons/io5";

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
        icon: FaRegHospital,
        iconActive: FaHospital,
        path: "/join-hospital",
        permission: null
    },
]