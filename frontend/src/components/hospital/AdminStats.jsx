import React from 'react';
import { useFetchStatsQuery } from '../../services/hospitalApi';
import { FaCircleMinus } from "react-icons/fa6";
import { FaCheckCircle } from 'react-icons/fa';
import { IoMdTime } from "react-icons/io";
import { RiHospitalLine } from "react-icons/ri";

function AdminStats() {
    const {
        data: stats,
        isSuccess,
        isError,
        isLoading,
        error,
    } = useFetchStatsQuery();

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 p-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="animate-pulse bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-32" />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6 text-center text-red-500 bg-red-50 rounded-2xl border border-red-200 m-6">
                {error?.status ===403 ? "Access denied. Please contact your administrator if you believe this is a mistake." : "Failed to load hospital statistics. Please try refreshing."}
            </div>
        );
    }

    const statCards = [
        {
            name: 'Total Hospitals',
            value: stats?.totalHospitals ?? 0,
            icon: RiHospitalLine,
            color: 'text-bg-primary bg-bg-select border-green-100',
            cardStyle: 'bg-bg-light-layout border-bg-outline1'
        },
        {
            name: 'Active Hospitals',
            value: stats?.activeHospitals ?? 0,
            icon: FaCheckCircle,
            color: 'text-emerald-700 bg-emerald-100 border-emerald-100',
            cardStyle: 'bg-bg-light-select border-bg-outline2'

        },
        {
            name: 'Pending Requests',
            value: stats?.pendingRequests ?? 0,
            icon: IoMdTime,
            color: 'text-amber-700 bg-amber-100 border-amber-100',
            cardStyle: 'bg-bg-wait border-amber-300'
        },
        {
            name: 'Deactivated',
            value: stats?.deactivatedHospitals ?? 0,
            icon: FaCircleMinus,
            color: 'text-text-error bg-red-200 border-rose-100',
            cardStyle: 'bg-red-50 border-rose-200'
        },
    ];

    return (
        <div className="mb-4 px-4 py-6 bg-white rounded-lg shadow-sm">            
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div 
                            key={index} 
                            className={`p-6 rounded-2xl border shadow-sm transition-all duration-200 hover:shadow-md flex items-center justify-start gap-4 'border-gray-100'
                                ${card.cardStyle}
                            `}
                        >
                            <div className={`p-2 rounded-full border ${card.color}`}>
                                {Icon ? <Icon className="w-7 h-7" /> : <span className="w-6 h-6 block bg-current opacity-20 rounded" />}
                            </div>

                            <div className="space-y-1">
                                <p className="text-md font-semibold text-gray-600 tracking-wide">
                                    {card.name}
                                </p>
                                <p className="text-3xl font-bold text-gray-900 tracking-tight">
                                    {card.value}
                                </p>
                            </div>
                            
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default AdminStats;
