import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
    useGetMyLabsQuery
} from '../../services/laboratoryApi';
import { useSelector } from 'react-redux';
import {
    FiSearch,
    FiCalendar,
    FiRefreshCw,
    FiActivity,
    FiClock,
    FiFileText,
    FiAlertCircle,
    FiExternalLink,
    FiCheckCircle,
    FiClipboard
} from 'react-icons/fi';
import { HiMiniAdjustmentsHorizontal } from "react-icons/hi2";
import { MdOutlineEditCalendar, MdPersonOff } from "react-icons/md";
import { TfiViewListAlt } from "react-icons/tfi";
import {
    useGetLabTestRequestsQuery,
    useLazyGetLabTestResultQuery,
    useMarkInProgressLabTestMutation,
    useMarkNoShowLabTestMutation,
    useScheduleLabTestMutation,
    useUploadLabTestResultMutation
} from '../../services/labOrderApi';
import ProcessLabTestRequest from './ProcessLabTestRequest';
import { IoMdAddCircle } from 'react-icons/io';
import LabStaffCreateLabOrder from './LabStaffCreateLabOrder';
import MyDraftLabOrders from './MyDraftLabOrders';

function ManageLabOrders() {
    const { user } = useSelector(state => state.auth);
    const fileInputRef = useRef(null);

    const [selectedLabId, setSelectedLabId] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [testName, setTestName] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [createOrder, setCreateOrder] = useState(false);
    const [viewDraftOrders, setViewDraftOrders] = useState(false);

    const [showScheduleForm, setShowScheduleForm] = useState(false);
    const [scheduleData, setScheduleData] = useState({
        scheduledDate: '',
        scheduledTime: '',
        instructions: ''
    });

    const [selectedFile, setSelectedFile] = useState(null);
    const [fileError, setFileError] = useState('');
    const [scheduleError, setScheduleError] = useState('');
    const [reportError, setReportError] = useState('');

    const [isSavingSchedule, setIsSavingSchedule] = useState(false);
    const [isUploadingReport, setIsUploadingReport] = useState(false);

    const {
        data: labs,
        isLoading: isLabsLoading,
        isError: isLabsError
    } = useGetMyLabsQuery(user?.userId, {
        skip: !user?.userId
    });

    const [getLabTestResult, {
        isFetching: isOpeningReport
    }] = useLazyGetLabTestResultQuery();

    const labList = useMemo(
        () =>
            (labs || []).flatMap(lab =>
                Object.entries(lab).map(([id, name]) => ({
                    id,
                    name
                }))
            ),
        [labs]
    );

    const labIds = useMemo(
        () => labList.map(lab => lab.id),
        [labList]
    );

    const {
        data: ordersData,
        isLoading,
        isError,
        refetch
    } = useGetLabTestRequestsQuery(labIds, {
        skip: labIds.length === 0
    });

    const [scheduleTest] = useScheduleLabTestMutation();
    const [markInProgress] = useMarkInProgressLabTestMutation();
    const [markNoShow] = useMarkNoShowLabTestMutation();
    const [addResults] = useUploadLabTestResultMutation();

    const orders = useMemo(
        () => (Array.isArray(ordersData) ? ordersData : []),
        [ordersData]
    );

    const getLabName = labId =>
        labList.find(lab => String(lab.id) === String(labId))?.name || 'Laboratory';

    const isScheduled = order =>
        Boolean(order.scheduledDate && order.scheduledTime) && order.status === 'SCHEDULED';

    const getStatus = order => {
        if (order.resultReportUrl && order.status === 'COMPLETED') {
            return {
                key: 'completed',
                label: 'Completed',
                style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                dot: 'bg-emerald-500'
            };
        }

        if (order.status === 'IN_PROGRESS') {
            return {
                key: 'inProgress',
                label: 'In Progress',
                style: 'bg-blue-50 text-blue-700 border-blue-200',
                dot: 'bg-blue-500'
            };
        }

        if (order.status === 'NO_SHOW') {
            return {
                key: 'no_show',
                label: 'No Show',
                style: 'bg-gray-50 text-gray-700 border-gray-200',
                dot: 'bg-gray-500'
            };
        }

        if (order.status === 'RESCHEDULED') {
            return {
                key: 'rescheduled',
                label: 'Rescheduled',
                style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                dot: 'bg-indigo-500'
            };
        }

        if (isScheduled(order)) {
            return {
                key: 'scheduled',
                label: 'Scheduled',
                style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                dot: 'bg-indigo-500'
            };
        }

        return {
            key: 'pending',
            label: 'Pending',
            style: 'bg-amber-50 text-amber-700 border-amber-200',
            dot: 'bg-amber-500'
        };
    };

    const formatDate = date => {
        if (!date) return 'Not available';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatTime = date => {
        if (!date) return '';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return '';
        }

        return parsedDate.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatScheduledTime = time => {
        if (!time) return 'Not scheduled';

        const [hours, minutes] = time.split(':');

        if (hours === undefined || minutes === undefined) {
            return time;
        }

        const date = new Date();
        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const statusOptions = [
        { key: 'all', label: 'All Requests', icon: FiClipboard },
        { key: 'pending', label: 'Pending', icon: FiClock },
        { key: 'scheduled', label: 'Scheduled', icon: FiCalendar },
        { key: 'no_show', label: 'No Show', icon: MdPersonOff },
        { key: 'rescheduled', label: 'Rescheduled', icon: MdOutlineEditCalendar },
        { key: 'inProgress', label: 'In Progress', icon: FiActivity },
        { key: 'completed', label: 'Completed', icon: FiCheckCircle }
    ];

    const matchesFilters = useMemo(() => {
        return orders.filter(order => {
            const matchesLab =
                selectedLabId === 'all' ||
                String(order.labId) === String(selectedLabId);

            const matchesTestName = (order.testName || '')
                .toLowerCase()
                .includes(testName.trim().toLowerCase());

            const orderDate = order.requestedAt
                ? order.requestedAt.slice(0, 10)
                : '';

            const matchesDate =
                !selectedDate || orderDate === selectedDate;

            return matchesLab && matchesTestName && matchesDate;
        });
    }, [orders, selectedLabId, testName, selectedDate]);

    const statusCounts = useMemo(() => {
        const counts = {
            all: matchesFilters.length,
            pending: 0,
            scheduled: 0,
            no_show: 0,
            rescheduled: 0,
            cancelled: 0,
            inProgress: 0,
            completed: 0
        };

        matchesFilters.forEach(order => {
            const statusKey = getStatus(order)?.key;
            if (counts[statusKey] !== undefined) {
                counts[statusKey]++;
            }
        });

        return counts;
    }, [matchesFilters]);

    const filteredOrders = useMemo(() => {
        return matchesFilters
            .filter(order => {
                return (
                    selectedStatus === 'all' ||
                    getStatus(order)?.key === selectedStatus
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.requestedAt || 0) -
                    new Date(a.requestedAt || 0)
            );
    }, [matchesFilters, selectedStatus]);

    const hasActiveFilters =
        selectedLabId !== 'all' ||
        selectedStatus !== 'all' ||
        testName.trim() !== '' ||
        selectedDate !== '';

    const isPageLoading = isLabsLoading || isLoading;

    const clearFilters = () => {
        setSelectedLabId('all');
        setSelectedStatus('all');
        setTestName('');
        setSelectedDate('');
    };

    const getToday = () => {
        const now = new Date();
        const offset = now.getTimezoneOffset();

        return new Date(now.getTime() - offset * 60000)
            .toISOString()
            .slice(0, 10);
    };

    const resetModalForms = () => {
        setShowScheduleForm(false);
        setScheduleData({
            scheduledDate: '',
            scheduledTime: '',
            instructions: ''
        });
        setSelectedFile(null);
        setFileError('');
        setScheduleError('');
        setReportError('');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const closeModal = () => {
        setSelectedRequest(null);
        resetModalForms();
    };

    const openRequest = order => {
        setSelectedRequest(order);
        resetModalForms();

        setScheduleData({
            scheduledDate: order.scheduledDate || '',
            scheduledTime: order.scheduledTime || '',
            instructions: order.instructions || ''
        });
    };

    useEffect(() => {
        if (!selectedRequest) return;

        const updatedRequest = orders.find(
            order => order.itemId === selectedRequest.itemId
        );

        if (updatedRequest) {
            setSelectedRequest(updatedRequest);
        }
    }, [orders, selectedRequest?.itemId]);


    const handleOpenReport = async (itemId) => {
        try {
            const response = await getLabTestResult(itemId).unwrap();

            window.open(response.url, '_blank', 'noopener,noreferrer')
        } catch (error) {
            console.error('Unable to open lab report: ', error);
        }
    }

    const handleScheduleSubmit = async e => {
        e.preventDefault();
        setScheduleError('');

        if (!selectedRequest) return;

        if (!scheduleData.scheduledDate || !scheduleData.scheduledTime) {
            setScheduleError('Please select both a date and a time.');
            return;
        }

        if (scheduleData.scheduledDate < getToday()) {
            setScheduleError('The test date cannot be in the past.');
            return;
        }

        if (scheduleData.scheduledDate === getToday()) {
            const [hours, minutes] = scheduleData.scheduledTime
                .split(':')
                .map(Number);

            const scheduledDateTime = new Date();
            scheduledDateTime.setHours(hours, minutes, 0, 0);

            if (scheduledDateTime <= new Date()) {
                setScheduleError(
                    'Please select a future time for today.'
                );
                return;
            }
        }

        setIsSavingSchedule(true);

        try {
            await scheduleTest({
                itemId: selectedRequest?.itemId,
                scheduledDate: scheduleData.scheduledDate,
                scheduledTime: scheduleData.scheduledTime,
                labInstructions: scheduleData.instructions
            }).unwrap();

            setScheduleData({
                scheduledDate: '',
                scheduledTime: '',
                instructions: ''
            });
        } catch (error) {
            setScheduleError(
                error?.data?.message ||
                'Unable to schedule the test. Please try again.'
            );
        } finally {
            setIsSavingSchedule(false);
        }
    };

    const handleFileChange = e => {
        const file = e.target.files?.[0];

        setFileError('');
        setReportError('');
        setSelectedFile(null);

        if (!file) return;

        const isPdf =
            file.type === 'application/pdf' ||
            file.name.toLowerCase().endsWith('.pdf');

        if (!isPdf) {
            setFileError('Only PDF files are allowed.');
            e.target.value = '';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setFileError('The PDF must be smaller than 10 MB.');
            e.target.value = '';
            return;
        }

        setSelectedFile(file);
    };

    const handleReportUpload = async e => {
        e.preventDefault();
        setReportError('');

        if (!selectedRequest || !selectedFile) {
            setReportError('Please select a PDF report first.');
            return;
        }

        setIsUploadingReport(true);

        try {
            await addResults({ itemId: selectedRequest?.itemId, file: selectedFile }).unwrap();
            await refetch();
            setSelectedFile(null);
            setSelectedRequest(null);
            resetModalForms();
            
        } catch (error) {
            setReportError(
                error?.data?.message ||
                'Unable to upload the report. Please try again.'
            );
        } finally {
            setIsUploadingReport(false);
        }
    };

    const handleMarkInProgress = async () => {
        await markInProgress(selectedRequest?.itemId).unwrap();
    };

    const handleMarkNoShow = async () => {
        await markNoShow(selectedRequest?.itemId).unwrap();
    };

    return (
        <div className="min-h-screen bg-[#F5F8F7] p-3 sm:p-5">
            <div className="mx-auto max-w-full space-y-4">

                {/* Header Filter Bar */}
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    {/* Title & Info */}
                    <div className="shrink-0">
                        <h1 className="text-2xl font-bold tracking-tight text-[#174D49] md:text-[28px]">
                            {viewDraftOrders ? 'Draft Lab Orders' : 'Manage Lab Test Requests'}
                        </h1>
                        <p className="mt-1 text-md text-gray-500">
                            {viewDraftOrders
                                ? 'Review, edit, or submit your saved draft lab orders.'
                                : 'Manage schedules, test requests, and reports.'}
                        </p>
                    </div>

                    {/* Controls Sub-Group */}
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end sm:justify-end w-full">
                        {!viewDraftOrders && (
                            <>
                                <div className="w-full sm:max-w-md lg:ml-10 lg:max-w-lg sm:flex-1">
                                    <div className="relative group">
                                        <FiSearch
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-700 transition-colors group-focus-within:text-[#1A6A56]"
                                            size={16}
                                        />
                                        <input
                                            id="testName"
                                            type="text"
                                            value={testName}
                                            onChange={e => setTestName(e.target.value)}
                                            placeholder="Search lab tests..."
                                            className="w-full rounded-xl border border-[#DCE9E6] bg-white py-2 pl-9 pr-3 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-600 hover:border-[#B5D4CB] focus:bg-white focus:border-[#1A6A56] focus:ring-4 focus:ring-[#1A6A56]/10"
                                        />
                                    </div>
                                </div>

                                {/* Date Filter */}
                                <div className="w-full sm:w-40 shrink-0">
                                    <div className="relative group">
                                        <FiCalendar
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1A6A56]"
                                            size={16}
                                        />
                                        <input
                                            id="requestDate"
                                            type="date"
                                            value={selectedDate}
                                            onChange={e => setSelectedDate(e.target.value)}
                                            className="w-full rounded-xl border border-[#DCE9E6] bg-white py-2 pl-9 pr-3 text-sm text-gray-700 outline-none transition-all hover:border-[#B5D4CB] focus:bg-white focus:border-[#1A6A56] focus:ring-4 focus:ring-[#1A6A56]/10"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <button
                            type="button"
                            onClick={() => setCreateOrder(true)}
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#174D49] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                        >
                            <IoMdAddCircle size={18} /> Create Order
                        </button>

                        <button
                            type="button"
                            onClick={() => setViewDraftOrders(prev => !prev)}
                            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${viewDraftOrders
                                ? 'border-[#174D49] bg-white text-[#174D49] hover:bg-[#EFF6F4]'
                                : 'border-transparent bg-[#174D49] text-white hover:bg-[#1A6A56]'
                                }`}
                        >
                            <TfiViewListAlt size={13} />
                            {viewDraftOrders ? 'Back to All Requests' : 'Draft Orders'}
                        </button>
                    </div>
                </div>

                {/* Laboratory Tabs (shown only on active requests view) */}
                {!viewDraftOrders && !isLabsLoading && !isLabsError && labList.length > 0 && (
                    <section className="rounded-xl border border-[#DCE9E6] bg-white p-3 sm:p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            {/* Laboratory tabs container */}
                            <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
                                <button
                                    type="button"
                                    onClick={() => setSelectedLabId('all')}
                                    className={`min-w-fit rounded-lg border px-4.5 py-2 text-left transition ${selectedLabId === 'all'
                                        ? 'border-[#174D49] bg-[#174D49] text-white'
                                        : 'border-[#DCE9E6] bg-white text-gray-900 hover:bg-[#F5FAF8]'
                                        }`}
                                >
                                    <span className="block text-md font-semibold">All Laboratories</span>
                                    <span className={`mt-0.5 block text-sm ${selectedLabId === 'all' ? 'text-emerald-100' : 'text-gray-600'}`}>
                                        {orders.length} {orders.length === 1 ? "request" : "requests"}
                                    </span>
                                </button>

                                {labList.map(lab => {
                                    const isSelected = String(selectedLabId) === String(lab.id);
                                    const count = orders.filter(order => String(order.labId) === String(lab.id)).length;

                                    return (
                                        <button
                                            key={lab.id}
                                            type="button"
                                            onClick={() => setSelectedLabId(lab.id)}
                                            className={`min-w-fit rounded-lg border px-4.5 py-2 text-left transition ${isSelected
                                                ? 'border-[#174D49] bg-[#174D49] text-white'
                                                : 'border-[#DCE9E6] bg-white text-gray-900 hover:bg-[#F5FAF8]'
                                                }`}
                                        >
                                            <span className="block max-w-48 truncate text-md font-semibold">{lab.name}</span>
                                            <span className={`mt-0.5 block text-sm ${isSelected ? 'text-emerald-100' : 'text-gray-600'}`}>
                                                {count} {count === 1 ? "request" : "requests"}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-col items-end sm:items-end gap-2">
                                {/* Refresh Button */}
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    disabled={isPageLoading}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#174D49] bg-[#174D49] px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:border-[#113B38] hover:bg-[#113B38] active:bg-[#0C2B29] disabled:opacity-50 shrink-0"
                                >
                                    <FiRefreshCw className={isPageLoading ? 'animate-spin' : ''} />
                                    Refresh
                                </button>

                                {/* Clear All Filters */}
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D1E2DE] bg-white px-3.5 py-2 text-sm font-semibold text-[#2E5C58] transition-colors hover:border-[#B6D1CB] hover:bg-[#F4F9F8] hover:text-[#174D49] disabled:opacity-50 shrink-0"
                                    >
                                        Clear all filters
                                    </button>
                                )}
                            </div>


                        </div>
                    </section>
                )}

                {viewDraftOrders ? (
                    <MyDraftLabOrders
                        labList={labList}
                        selectedLabId={selectedLabId}
                        onOrderSubmitted={() => {
                            setViewDraftOrders(false);
                            refetch();
                        }}
                    />
                ) : (
                    <>
                        {/* Status Filters */}
                        <section className="overflow-hidden rounded-xl border border-[#DCE9E6] bg-white p-3 sm:p-4 mb-2">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                                <div className="flex flex-1 flex-col gap-5">
                                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                                        {statusOptions.map(option => {
                                            const Icon = option.icon;
                                            const isSelected = selectedStatus === option.key;
                                            const count = statusCounts[option.key] || 0;

                                            return (
                                                <button
                                                    key={option.key}
                                                    type="button"
                                                    onClick={() => setSelectedStatus(option.key)}
                                                    className={`inline-flex min-w-fit items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${isSelected
                                                        ? 'border-[#174D49] bg-[#174D49] text-white shadow-sm shadow-[#174D49]/10'
                                                        : 'border-[#DCE9E6] bg-white text-gray-600 hover:border-[#B5D4CB] hover:bg-[#F5FAF8]'
                                                        }`}
                                                >
                                                    <Icon size={16} className={isSelected ? 'text-white' : 'text-[#1A6A56]'} />
                                                    <span>{option.label}</span>
                                                    <span className={`rounded-md px-1.5 py-0.5 text-xs font-bold transition-colors ${isSelected
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-[#E8F3EF] text-[#1A6A56]'
                                                        }`}>
                                                        {count}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Requests List */}
                        <section>
                            <div className="mb-1 pl-2 flex flex-wrap items-center justify-between gap-2">
                                <p className="mt-0.5 text-sm text-gray-500">
                                    Showing {filteredOrders.length} of {orders.length} requests
                                    {selectedLabId !== 'all' && ` · ${getLabName(selectedLabId)}`}
                                    {selectedStatus !== 'all' && ` · ${statusOptions.find(s => s.key === selectedStatus)?.label}`}
                                </p>

                                <span className="rounded-lg border border-[#DCE9E6] bg-white px-3 py-1.5 text-sm font-semibold text-[#174D49]">
                                    {filteredOrders.length} results
                                </span>
                            </div>

                            {isPageLoading ? (
                                <div className="flex flex-col items-center justify-center rounded-xl border border-[#DCE9E6] bg-white py-12">
                                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#1A6A56]" />
                                    <p className="mt-3 text-sm text-gray-500">
                                        Loading laboratory requests...
                                    </p>
                                </div>
                            ) : isLabsError || isError ? (
                                <div className="rounded-xl border border-red-100 bg-white px-5 py-10 text-center">
                                    <FiAlertCircle className="mx-auto text-2xl text-red-500" />
                                    <h3 className="mt-2 font-semibold text-gray-800">
                                        Unable to load requests
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Something went wrong while fetching laboratory data.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => refetch()}
                                        className="mt-3 rounded-lg bg-[#174D49] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : labList.length === 0 ? (
                                <div className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-12 text-center">
                                    <FiActivity className="mx-auto text-3xl text-[#8BB9AC]" />
                                    <h3 className="mt-3 font-semibold text-[#174D49]">
                                        No laboratories assigned
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        You don't currently belong to any laboratory.
                                    </p>
                                </div>
                            ) : filteredOrders.length === 0 ? (
                                <div className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-10 text-center">
                                    <FiSearch className="mx-auto text-3xl text-[#8BB9AC]" />
                                    <h3 className="mt-3 font-semibold text-[#174D49]">No test requests found</h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Try changing the laboratory, status, or search filters.
                                    </p>
                                    {hasActiveFilters && (
                                        <button
                                            type="button"
                                            onClick={clearFilters}
                                            className="mt-3 text-sm font-semibold text-[#1A6A56] hover:underline"
                                        >
                                            Clear all filters
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="overflow-x-auto rounded-xl border border-[#DCE9E6] bg-white">
                                    <table className="w-full min-w-[950px] border-collapse text-left text-sm text-gray-500">
                                        <thead>
                                            <tr className="border-b border-[#DCE9E6] bg-[#E8F3EF]/30 text-xs font-bold uppercase tracking-wider text-[#174D49]">
                                                <th className="px-6 py-4">Test Details</th>
                                                <th className="px-6 py-4">Requested By</th>
                                                <th className="px-4 py-4">Laboratory</th>
                                                <th className="px-6 py-4">Created Date</th>
                                                <th className="px-6 py-4">Price</th>
                                                <th className="px-6 py-4">Status</th>
                                                <th className="px-6 py-4 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#DCE9E6]">
                                            {filteredOrders.map((order) => {
                                                const status = getStatus(order);
                                                const isCurrentlyScheduled =
                                                    isScheduled(order) ||
                                                    order?.status === 'SCHEDULED' ||
                                                    order?.status === 'RESCHEDULED' ||
                                                    status.label?.toLowerCase() === 'scheduled';

                                                return (
                                                    <tr key={order.itemId} className="transition hover:bg-[#E8F3EF]/10">
                                                        {/* Test Details */}
                                                        <td className="px-4 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex p-2 shrink-0 items-center justify-center rounded-lg bg-[#E8F3EF] text-[#1A6A56]">
                                                                    #{order.itemId?.slice(0, 6)}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="truncate font-bold text-[#174D49] text-[16px]">
                                                                        {order.testName || 'Unnamed Test'}
                                                                    </p>
                                                                    {isCurrentlyScheduled && (
                                                                        <div className="mt-1 inline-flex flex-col gap-1 rounded bg-indigo-50 px-2 py-1 text-[12px] text-indigo-700">
                                                                            <div className="flex items-center gap-1">
                                                                                <FiCalendar size={12} className="shrink-0" />
                                                                                <span className="font-semibold">
                                                                                    Scheduled:
                                                                                </span>
                                                                            </div>
                                                                            <span className="font-semibold">
                                                                                {formatDate(order.scheduledDate)} {formatScheduledTime(order.scheduledTime)}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>

                                                        {/* Requested By */}
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="font-bold text-gray-800 text-sm">
                                                                    {order.requestedByName || 'N/A'}
                                                                </span>

                                                                <span className="text-sm text-gray-600 truncate max-w-[180px]">
                                                                    Patient: {order.requestedByEmail || 'No email provided'}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        {/* Laboratory */}
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                                            <span className="inline-flex items-center rounded-full border border-[#DCE9E6] bg-[#E8F3EF]/40 px-2.5 py-0.5 font-medium text-[#174D49]">
                                                                {getLabName(order.labId)}
                                                            </span>
                                                        </td>

                                                        {/* Created Date */}
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="inline-flex items-center gap-1 text-gray-800">
                                                                    <FiCalendar size={12} className="text-[#1A6A56]" />
                                                                    {formatDate(order.requestedAt)}
                                                                </span>
                                                                <span className="inline-flex items-center gap-1 text-[12px] text-gray-600">
                                                                    <FiClock size={12} className="text-[#1A6A56]" />
                                                                    {formatTime(order.requestedAt) || 'Time unavailable'}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        {/* Price */}
                                                        <td className="px-6 py-4 text-[16px] whitespace-nowrap font-semibold text-[#174D49]">
                                                            ₹{Number(order.testPrice || 0).toLocaleString('en-IN')}
                                                        </td>

                                                        {/* Status */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[14px] font-semibold ${status.style}`}>
                                                                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                                                                {status.label}
                                                            </span>
                                                        </td>

                                                        {/* Actions */}
                                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                                            <div className="flex items-center justify-end gap-4">
                                                                {order.resultReportUrl ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleOpenReport(order.itemId)}
                                                                        disabled={isOpeningReport}
                                                                        className="inline-flex items-center gap-1 text-md font-semibold text-[#1A6A56] hover:underline"
                                                                    >
                                                                        <FiFileText size={14} /> View Report <FiExternalLink size={10} />
                                                                    </button>
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openRequest(order)}
                                                                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#174D49] px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                                                                    >
                                                                        <HiMiniAdjustmentsHorizontal size={18} /> Manage
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        {/* Manage Request Modal */}
                        {selectedRequest && (
                            <ProcessLabTestRequest
                                selectedRequest={selectedRequest}
                                closeModal={closeModal}
                                handleScheduleSubmit={handleScheduleSubmit}
                                getStatus={getStatus}
                                formatDate={formatDate}
                                isScheduled={isScheduled}
                                showScheduleForm={showScheduleForm}
                                setScheduleError={setScheduleError}
                                setShowScheduleForm={setShowScheduleForm}
                                getToday={getToday}
                                scheduleData={scheduleData}
                                setScheduleData={setScheduleData}
                                scheduleError={scheduleError}
                                isSavingSchedule={isSavingSchedule}
                                handleMarkNoShow={handleMarkNoShow}
                                handleMarkInProgress={handleMarkInProgress}
                                handleReportUpload={handleReportUpload}
                                handleFileChange={handleFileChange}
                                fileInputRef={fileInputRef}
                                isUploadingReport={isUploadingReport}
                                reportError={reportError}
                                fileError={fileError}
                                selectedFile={selectedFile}
                                formatScheduledTime={formatScheduledTime}
                            />
                        )}
                    </>
                )}

                {/* Create Order Modal (accessible from both Requests and Drafts views) */}
                {createOrder && (
                    <LabStaffCreateLabOrder
                        labId={selectedLabId === 'all' ? null : selectedLabId}
                        onClose={() => setCreateOrder(false)}
                    />
                )}
            </div>
        </div>
    );
}

export default ManageLabOrders;