import React from 'react'

function PatientDetails({ closeModal, patientLoading, selectedPatient, patientError }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop Blur Layer */}
          <div 
            onClick={closeModal} 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
          />

          {/* Modal Box */}
          <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all border border-gray-100">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-bold text-gray-900">Patient Profile</h3>
              <button 
                onClick={closeModal}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content Logic */}
            <div className="mt-4 min-h-[160px]">
              {patientLoading ? (
                /* Loading State Spinner */
                <div className="flex min-h-[160px] items-center justify-center">
                  <div className="h-7 w-7 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#174D49]" />
                </div>
              ) : patientError ? (
                /* Error State Handler */
                <div className="py-4 text-center">
                  <p className="text-sm font-medium text-red-600">Failed to load patient profile details.</p>
                </div>
              ) : selectedPatient ? (
                /* Data Showcase Profile Layout */
                <div className="space-y-4">
                  <div className="flex items-center gap-4 rounded-xl bg-gray-50 p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E5F0ED] text-[#174D49] font-bold text-lg">
                      {selectedPatient?.firstName?.charAt(0).toUpperCase() || 'P'}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-gray-950">{selectedPatient?.firstName + " " + selectedPatient?.lastName || 'Unknown Patient'}</h4>
                    </div>
                  </div>

                  {/* Profile Key Value Metadata Mapping Grid */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="rounded-xl border border-gray-100 p-3">
                      <p className="text-xs font-semibold text-gray-600">Phone Number</p>
                      <p className="mt-1 font-medium text-gray-900">{selectedPatient?.phone || 'Not available'}</p>
                    </div>
                    <div className="rounded-xl border border-gray-100 p-3">
                      <p className="text-xs font-semibold text-gray-600">Email Address</p>
                      <p className="mt-1 font-medium text-gray-900 break-all">{selectedPatient?.email || 'Not available'}</p>
                    </div>
                    <div className="rounded-xl border border-gray-100 p-3">
                      <p className="text-xs font-semibold text-gray-600">Age / Gender</p>
                      <p className="mt-1 font-medium text-gray-900">
                        {selectedPatient?.age ? `${selectedPatient.age} Yrs` : 'N/A'} / {selectedPatient?.metadata?.gender || 'N/A'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-gray-100 p-3">
                      <p className="text-xs font-semibold text-gray-600">Blood Group</p>
                      <p className="mt-1 font-medium text-gray-900">{selectedPatient?.metadata?.bloodGroup || 'Not specified'}</p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Fallback State */
                <div className="py-8 text-center text-sm text-gray-500">No profile parameters matched.</div>
              )}
            </div>

            {/* Modal Bottom Action Footer */}
            <div className="mt-6 flex justify-end border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      );
}

export default PatientDetails
