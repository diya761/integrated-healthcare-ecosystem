import React from 'react'
import AppLogo from "../../assets/MediConnect1.svg"
import { Link } from 'react-router-dom'

function PublicHeader({ type = "login" }) {

    return (
        <div className='sticky bg-white my-2 top-0 z-20 max-w-full h-18 overflow-hidden flex justify-between items-center pl-3 py-1 pr-6'>

            <span className="w-70 ">
                <img src={AppLogo} alt="MediConnect" className='max-h-20 min-h-10' />
            </span>

            <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
                <Link
                    to={((type == "login" || type == "register-user") && "/register-hospital") ||
                        (type == "register-hospital" && "/register")}
                    className="w-full sm:w-auto">
                    <button
                        type="button"
                        className="cursor-pointer w-full rounded-full border border-gray-200 bg-white px-6 py-2.5 text-sm font-semibold text-primary shadow-sm transition-all duration-150 hover:bg-gray-50 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                    >
                        {(type == "login" || type == "register-user") && "Register Hospital"}
                        {type == "register-hospital" && "Register User"}

                    </button>
                </Link>

                <Link
                    to={(type == "login" && "/register") ||
                        ((type == "register-hospital" || type == "register-user") && "/login")}
                    className="w-full sm:w-auto">
                    <button
                        type="button"
                        className="cursor-pointer w-full rounded-full bg-gradient-to-r from-green-950 to-green-900 hover:from-emerald-800 hover:to-green-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-opacity-70 hover:shadow-md active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                    >
                        {type == "login" && "Register User"  ||
                        (type == "register-hospital" || type == "register-user") && "Login"}
                    </button>
                </Link>
            </div>

        </div>
    )
}

export default PublicHeader
