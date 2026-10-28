import React from 'react'
import {
    FiSearch,
    FiCalendar,
    FiRefreshCw,
    FiActivity,
    FiClock,
    FiFileText,
    FiFilter,
    FiDollarSign,
    FiAlertCircle,
    FiX,
    FiEye,
    FiChevronRight,
    FiExternalLink,
    FiBell,
    FiCheckCircle,
    FiEdit2,
    FiUploadCloud,
    FiTrash2,
    FiClipboard
} from 'react-icons/fi';


function ProcessLabTestRequest({
    selectedRequest,
    closeModal,
    handleScheduleSubmit,
    getStatus,
    formatDate,
    isScheduled,
    showScheduleForm,
    setScheduleError,
    setShowScheduleForm,
    getToday,
    scheduleData,
    setScheduleData,
    scheduleError,
    isSavingSchedule,
    handleMarkNoShow,
    handleMarkInProgress,
    handleReportUpload,
    handleFileChange,
    fileInputRef,
    isUploadingReport,
    reportError,
    fileError,
    selectedFile,
    formatScheduledTime,
}) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-[2px] sm:p-5"
            onClick={closeModal}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="manage-request-title"
                className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-3 border-b border-[#E5EFEB] bg-[#F7FAF9] px-4 py-4 sm:px-5">
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#1A6A56]">
                            <FiActivity size={21} />
                        </div>
                        <div className="min-w-0">
                            <h2
                                id="manage-request-title"
                                className="text-base font-bold text-[#174D49] sm:text-lg"
                            >
                                Manage Test Request

                                <span className={`inline-flex mx-3 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatus(selectedRequest).style}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${getStatus(selectedRequest).dot}`} />
                                    {getStatus(selectedRequest).label}
                                </span>
                            </h2>

                            <p className="mt-0.5 break-words text-sm text-gray-600">
                                {selectedRequest.testName || 'Unnamed Test'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={closeModal}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-[#E8F3EF] hover:text-[#174D49]"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="space-y-4 overflow-y-auto p-4 sm:p-5">

                    {/* Primary Metadata Metrics */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg bg-[#F7FAF9] p-3">
                            <div className="flex items-center gap-2 text-gray-500">
                                <FiCalendar size={14} />
                                <span className="text-sm">Test Requested On</span>
                            </div>
                            <p className="mt-2 text-md font-semibold text-gray-700">
                                {formatDate(selectedRequest.requestedAt)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#F7FAF9] p-3">
                            <div className="flex items-center gap-1 text-gray-500">
                                <FiDollarSign size={14} />
                                <span className="text-sm">Test Price</span>
                            </div>
                            <p className="mt-2 text-md font-bold text-[#174D49]">
                                ₹{Number(selectedRequest.testPrice || 0).toLocaleString('en-IN')}
                            </p>
                        </div>
                    </div>

                    {/* Patient Details Information Box */}
                    <div className="rounded-lg bg-[#F7FAF9] p-4 border border-[#DCE9E6]/60">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-[#1A6A56] mb-2">Patient Details</h4>
                        <div className="space-y-1">
                            <p className="text-md font-bold text-gray-800">
                                {selectedRequest.requestedByName || 'Unnamed Patient'}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span className="truncate max-w-[200px]" title={selectedRequest.requestedByEmail}>
                                    {selectedRequest.requestedByEmail || 'No email registered'}
                                </span>
                                {selectedRequest.requestedByAge && (
                                    <>
                                        <span className="text-gray-300">•</span>
                                        <span className="font-medium">{selectedRequest.requestedByAge} Years Old</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    {/* Dynamic Schedule & Staff Information Block */}
                    {((selectedRequest.status === 'SCHEDULED' || selectedRequest.status === 'RESCHEDULED') || isScheduled(selectedRequest)) && (
                        <div className="rounded-xl bg-gradient-to-br from-[#E8F3EF]/40 to-[#E8F3EF]/10 p-5 border border-[#DCE9E6] shadow-xs">

                            {/* Section Header */}
                            <div className="flex items-center gap-2 mb-4">
                                <span className="w-1.5 h-3.5 rounded-full bg-[#0b4f3e]" />
                                <h4 className="text-sm font-bold uppercase tracking-wider text-[#0a6850]">
                                    Test Schedule Details
                                </h4>
                            </div>

                            {/* Grid Data */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">

                                {/* Date Field */}
                                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white/50 border border-[#DCE9E6]/40">
                                    <svg className="w-4 h-4 text-[#1A6A56] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 002-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <div>
                                        <span className="block text-xs font-semibold text-[#1A6A56]/90 uppercase tracking-wider">Date</span>
                                        <strong className="text-[#174D49] font-bold text-base block mt-0.5">
                                            {formatDate(selectedRequest.scheduledDate)}
                                        </strong>
                                    </div>
                                </div>

                                {/* Time Field */}
                                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white/50 border border-[#DCE9E6]/40">
                                    <svg className="w-4 h-4 text-[#1A6A56] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <div>
                                        <span className="block text-xs font-semibold text-[#1A6A56]/90 uppercase tracking-wider">Time</span>
                                        <strong className="text-[#174D49] font-bold text-base block mt-0.5">
                                            {formatDate(selectedRequest.scheduledDate)} {formatScheduledTime(selectedRequest.scheduledTime)}
                                        </strong>
                                    </div>
                                </div>

                                {/* Instructions Card */}
                                <div className="col-span-1 sm:col-span-2 rounded-lg border border-[#DCE9E6]/60 bg-white/80 p-4 shadow-xs">
                                    <div className="flex items-center gap-2 mb-2 text-[#1A6A56]/90">
                                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <span className="text-xs font-bold uppercase tracking-wider">Preparation Instructions</span>
                                    </div>
                                    <p className="text-[#174D49] font-medium text-sm whitespace-pre-line leading-relaxed pl-6">
                                        {selectedRequest.labInstructions || 'No custom instructions provided for this test.'}
                                    </p>
                                </div>
                            </div>

                            {/* Conditional Assigned Staff View */}
                            {selectedRequest.requestedStaffEmail && (
                                <div className="mt-4 pt-3 border-t border-[#DCE9E6] flex items-center justify-between gap-4 flex-wrap">
                                    <div className="flex items-center gap-2 text-gray-500">
                                        <svg className="w-4 h-4 text-[#1A6A56]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        <span className="text-xs font-medium text-gray-600">Requested Laboratory Staff:</span>
                                    </div>
                                    <span className="text-xs font-semibold bg-[#E8F3EF] px-2.5 py-1 rounded-md text-[#1A6A56] border border-[#DCE9E6] break-all">
                                        {selectedRequest.requestedStaffEmail}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Schedule Test */}
                    {(!selectedRequest.resultReportUrl &&
                        (selectedRequest.status == 'PENDING' || selectedRequest.status == 'NO_SHOW')) && (
                            <div className="rounded-xl border border-[#DCE9E6] p-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F3EF] text-[#1A6A56]">
                                        <FiCalendar size={20} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-md font-semibold text-[#174D49]">
                                            {selectedRequest.status == 'NO_SHOW'
                                                ? 'Reschedule Test'
                                                : 'Schedule Test'}
                                        </h3>
                                        <p className="mt-1 text-sm leading-5 text-gray-600">
                                            Set the test date and time. The patient would be notified about the schedule.
                                        </p>
                                    </div>
                                </div>

                                {isScheduled(selectedRequest) && (
                                    <div className="mt-3 rounded-lg bg-indigo-50 p-3">
                                        <p className="text-xs font-semibold text-indigo-800">
                                            Current Schedule
                                        </p>
                                        <p className="mt-1 text-sm text-indigo-700">
                                            {formatDate(selectedRequest.scheduledDate)}
                                            {' · '}
                                            {formatScheduledTime(selectedRequest.scheduledTime)}
                                        </p>
                                    </div>
                                )}

                                {!showScheduleForm ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setScheduleError('');
                                            setShowScheduleForm(true);
                                        }}
                                        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                                    >
                                        {isScheduled(selectedRequest)
                                            ? <FiEdit2 size={16} />
                                            : <FiCalendar size={16} />}
                                        {isScheduled(selectedRequest)
                                            ? 'Change Schedule'
                                            : 'Schedule Test'}
                                    </button>
                                ) : (
                                    <form
                                        onSubmit={handleScheduleSubmit}
                                        className="mt-4 space-y-3"
                                    >
                                        <div>
                                            <label
                                                htmlFor="scheduledDate"
                                                className="mb-1.5 block text-sm font-semibold text-[#174D49]"
                                            >
                                                Test Date
                                            </label>
                                            <input
                                                id="scheduledDate"
                                                type="date"
                                                min={getToday()}
                                                required
                                                value={scheduleData.scheduledDate}
                                                onChange={e =>
                                                    setScheduleData(prev => ({
                                                        ...prev,
                                                        scheduledDate: e.target.value
                                                    }))
                                                }
                                                className="w-full rounded-lg border border-[#DCE9E6] px-3 py-2.5 text-sm outline-none focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="scheduledTime"
                                                className="mb-1.5 block text-sm font-semibold text-[#174D49]"
                                            >
                                                Test Time
                                            </label>
                                            <input
                                                id="scheduledTime"
                                                type="time"
                                                required
                                                value={scheduleData.scheduledTime}
                                                onChange={e =>
                                                    setScheduleData(prev => ({
                                                        ...prev,
                                                        scheduledTime: e.target.value
                                                    }))
                                                }
                                                className="w-full rounded-lg border border-[#DCE9E6] px-3 py-2.5 text-sm outline-none focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="scheduleInstructions"
                                                className="mb-1.5 block text-sm font-semibold text-[#174D49]"
                                            >
                                                Preparation Instructions
                                                <span className="ml-1 font-normal text-gray-400">
                                                    (Optional)
                                                </span>
                                            </label>
                                            <textarea
                                                id="scheduleInstructions"
                                                rows={3}
                                                maxLength={1000}
                                                value={scheduleData.instructions}
                                                onChange={e =>
                                                    setScheduleData(prev => ({
                                                        ...prev,
                                                        instructions: e.target.value
                                                    }))
                                                }
                                                placeholder="e.g. Fasting required for 8 hours..."
                                                className="w-full resize-none rounded-lg border border-[#DCE9E6] px-3 py-2.5 text-sm outline-none placeholder:text-gray-400 focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                            />
                                        </div>

                                        <div className="flex items-start gap-2 rounded-lg bg-[#F1F8F5] p-3">
                                            <FiBell className="mt-0.5 shrink-0 text-[#1A6A56]" />
                                            <p className="text-sm leading-5 text-[#174D49]">
                                                After successful scheduling, the patient will receive a notification with the date, time, and preparation instructions.
                                            </p>
                                        </div>

                                        {scheduleError && (
                                            <div
                                                role="alert"
                                                className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800"
                                            >
                                                {scheduleError}
                                            </div>
                                        )}

                                        <div className="flex gap-2 pt-1">
                                            <button
                                                type="button"
                                                disabled={isSavingSchedule}
                                                onClick={() => {
                                                    setShowScheduleForm(false);
                                                    setScheduleError('');
                                                }}
                                                className="flex-1 rounded-lg border border-[#c1d3d0] px-3 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="submit"
                                                disabled={
                                                    isSavingSchedule ||
                                                    !scheduleData.scheduledDate ||
                                                    !scheduleData.scheduledTime
                                                }
                                                className="flex-1 rounded-lg bg-[#174D49] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {isSavingSchedule
                                                    ? 'Saving...'
                                                    : 'Confirm Schedule'}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        )}

                    {(!selectedRequest.resultReportUrl &&
                        (selectedRequest.status === 'SCHEDULED' || selectedRequest.status === 'RESCHEDULED')) &&
                        <div className="rounded-xl border border-[#DCE9E6] p-4">
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F3EF] text-[#1A6A56]">
                                    <FiCalendar size={20} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-md font-semibold text-[#174D49]">
                                        Update Test Status
                                    </h3>
                                    <p className="mt-1 text-sm leading-5 text-gray-600">
                                        Update the current status of this test. The patient will be automatically notified of any changes.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-1 mt-4">
                                <button
                                    type="button"
                                    onClick={handleMarkNoShow}
                                    className="flex-1 rounded-lg border border-[#c1d3d0] px-3 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Mark as No Show
                                </button>
                                <button
                                    type="button"
                                    onClick={handleMarkInProgress}
                                    className="flex-1 rounded-lg bg-[#174D49] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Samples Collected
                                </button>
                            </div>
                        </div>
                    }

                    {/* Upload Result Report */}
                    {(!selectedRequest.resultReportUrl &&
                        selectedRequest.status == 'IN_PROGRESS') && (
                            <div className="rounded-xl border border-[#DCE9E6] p-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                                        <FiFileText size={20} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-md font-semibold text-[#174D49]">
                                            Upload Result Report
                                        </h3>
                                        <p className="mt-1 text-sm leading-5 text-gray-500">
                                            Upload the patient's test result as a PDF. The patient will be notified when it becomes available.
                                        </p>
                                    </div>
                                </div>

                                <form
                                    onSubmit={handleReportUpload}
                                    className="mt-4 space-y-3"
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#B5D4CB] bg-[#F7FAF9] px-4 py-6 text-center transition hover:border-[#1A6A56] hover:bg-[#F1F8F5]"
                                    >
                                        <FiUploadCloud size={28} className="text-[#1A6A56]" />
                                        <span className="mt-2 text-md font-semibold text-[#174D49]">
                                            Choose PDF report
                                        </span>
                                        <span className="mt-1 text-sm text-gray-500">
                                            PDF only · Maximum 10 MB
                                        </span>
                                    </button>

                                    {selectedFile && (
                                        <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                                            <FiFileText className="shrink-0 text-emerald-600" />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-emerald-800">
                                                    {selectedFile.name}
                                                </p>
                                                <p className="mt-0.5 text-xs text-emerald-700">
                                                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedFile(null);
                                                    setFileError('');
                                                    setReportError('');
                                                    if (fileInputRef.current) {
                                                        fileInputRef.current.value = '';
                                                    }
                                                }}
                                                aria-label="Remove selected file"
                                                className="rounded-lg p-2 text-gray-500 hover:bg-white hover:text-red-600"
                                            >
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                    )}

                                    {fileError && (
                                        <p role="alert" className="text-xs font-medium text-red-600">
                                            {fileError}
                                        </p>
                                    )}

                                    {reportError && (
                                        <div
                                            role="alert"
                                            className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800"
                                        >
                                            {reportError}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={!selectedFile || isUploadingReport}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        <FiUploadCloud size={16} />
                                        {isUploadingReport
                                            ? 'Uploading Report...'
                                            : 'Upload Result Report'}
                                    </button>
                                </form>
                            </div>
                        )}

                    {/* Existing Report */}
                    {selectedRequest.resultReportUrl && (
                        <div className="rounded-xl border border-[#baf5f1] bg-[#e8f2f1] p-4">
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#174D49]">
                                    <FiCheckCircle size={21} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-md font-semibold text-[#052e2b]">
                                        Result Report Available
                                    </h3>
                                    <p className="mt-1 text-sm leading-5 text-[#1e4340]">
                                        A result report has been uploaded for this request.
                                    </p>
                                </div>
                            </div>

                            <a
                                href={selectedRequest.resultReportUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cursor-pointer mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#76b3af] bg-white px-3 py-2.5 text-sm font-semibold text-[#174D49] transition hover:bg-emerald-50"
                            >
                                <FiExternalLink size={15} />
                                Open Result Report
                            </a>
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end border-t border-[#E5EFEB] bg-[#FAFCFB] px-4 py-3 sm:px-5">
                    <button
                        type="button"
                        onClick={closeModal}
                        className="rounded-lg border border-[#DCE9E6] bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ProcessLabTestRequest
