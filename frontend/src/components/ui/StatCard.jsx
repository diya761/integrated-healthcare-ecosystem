import React from 'react'

function StatCard({ title, value, icon: Icon, color, active, tab, setTab, cardStyle }) {

    return (
        <button type="button" onClick={() => setTab(tab)} className='text-left'>
            <div
                className={`py-4 px-3 md:px-6 rounded-2xl border shadow-sm transition-all duration-200 hover:shadow-md flex items-center justify-start gap-4 'border-gray-100'
                                    ${cardStyle}
                                `}
            >
                <div className={`p-2 rounded-full border ${color}`}>
                    {Icon ? <Icon className="w-7 h-7" /> : <span className="w-6 h-6 block bg-current opacity-20 rounded" />}
                </div>

                <div className="space-y-1">
                    <p className="max-text-md font-semibold text-gray-600 tracking-wide">
                        {title}
                    </p>
                    <p className="text-3xl font-bold text-gray-900 tracking-tight">
                        {value}
                    </p>
                </div>

            </div>
        </button>
    );
}

export default StatCard
