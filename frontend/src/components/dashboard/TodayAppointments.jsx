import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  LuCalendarDays, 
  LuClock3, 
  LuArrowRight, 
  LuStethoscope, 
  LuUsers, 
  LuClipboardList, 
  LuActivity, 
  LuPlay, 
  LuRefreshCw 
} from 'react-icons/lu';
import { useStartAppointmentMutation, useViewDoctorAppointmentQuery } from '../../services/appointmentApi';
import { FaRegCheckCircle } from 'react-icons/fa';

function TodayAppointments() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [startingId, setStartingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const { data, isLoading, isError, refetch } = useViewDoctorAppointmentQuery(user?.userId, {
    skip: !user?.userId,
  });
  const [startAppointment] = useStartAppointmentMutation();

  const appointments = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.appointments)) return data.appointments;
    return [];
  }, [data]);

  const todayString = useMemo(() => {
    const today = new Date();
    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');
  }, []);

  const todaysAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => {
        const appointmentDate = String(appointment.appointmentDate || '').slice(0, 10);
        return appointmentDate === todayString && appointment.status !== 'CANCELLED';
      })
      .sort((a, b) => {
        if (a.status === 'IN_PROGRESS') return -1;
        if (b.status === 'IN_PROGRESS') return 1;
        return 0;
      });
  }, [appointments, todayString]);

  const stats = useMemo(() => ({
    total: todaysAppointments.length,
    waiting: todaysAppointments.filter((a) => a.status === 'SCHEDULED').length,
    inProgress: todaysAppointments.filter((a) => a.status === 'IN_PROGRESS').length,
    completed: todaysAppointments.filter((a) => a.status === 'COMPLETED').length,
  }), [todaysAppointments]);

  const filteredAppointments = useMemo(() => {
    if (filterStatus === 'ALL') return todaysAppointments;
    if (filterStatus === 'WAITING') return todaysAppointments.filter((a) => a.status === 'SCHEDULED');
    if (filterStatus === 'IN PROGRESS') return todaysAppointments.filter((a) => a.status === 'IN_PROGRESS');
    if (filterStatus === 'COMPLETED') return todaysAppointments.filter((a) => a.status === 'COMPLETED');
    return todaysAppointments;
  }, [todaysAppointments, filterStatus]);

  const visibleAppointments = filteredAppointments.slice(0, 4);

  const handleViewAll = () => {
    navigate('/patient-appointments');
  };

  const handleStartAppointment = async (appointment) => {
    try {
      setStartingId(appointment.id);
      await startAppointment(appointment.id).unwrap();
      navigate(`/consultation/${appointment.id}`);
    } catch (error) {
      console.error('Failed to start appointment:', error);
      window.alert(error?.data?.message || 'Unable to start the appointment. Please try again.');
      refetch();
    } finally {
      setStartingId(null);
    }
  };

  const handleContinueAppointment = (appointment) => {
    navigate(`/consultation/${appointment.id}`);
  };

  const getPatientName = (appointment) => (
    appointment.patientName ||
    appointment.patientFullName ||
    appointment.patient?.fullName ||
    appointment.patientEmail ||
    'Patient'
  );

  const getStatus = (status) => {
    const styles = {
      SCHEDULED: 'bg-blue-50 text-blue-700 ring-blue-600/10',
      IN_PROGRESS: 'bg-amber-50 text-amber-700 ring-amber-600/10',
      COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    };
    return {
      label: status ? status.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unknown',
      className: styles[status] || 'bg-gray-100 text-gray-600 ring-gray-500/10',
    };
  };

  const statCards = [
    { label: 'Total Today', value: stats.total, filter: 'ALL', icon: LuClipboardList, iconStyle: 'bg-[#E8F3EF] text-[#174D49]' },
    { label: 'Waiting', value: stats.waiting, filter: 'WAITING', icon: LuClock3, iconStyle: 'bg-blue-50 text-blue-600' },
    { label: 'In Progress', value: stats.inProgress, filter: 'IN PROGRESS', icon: LuActivity, iconStyle: 'bg-amber-50 text-amber-600' },
    { label: 'Completed', value: stats.completed, filter: 'COMPLETED', icon: FaRegCheckCircle, iconStyle: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE9E6] px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
            <LuCalendarDays size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#174D49]">Today's Appointments</h2>
            <p className="mt-1 text-base text-gray-600">Your daily consultation overview</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleViewAll}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-base font-semibold text-[#174D49] transition hover:bg-[#F5F8F7]"
        >
          Manage Appointments <LuArrowRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 border-b border-[#DCE9E6] bg-[#FBFDFC] p-4 sm:grid-cols-4 sm:px-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const isSelected = filterStatus === stat.filter;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => setFilterStatus(stat.filter)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                isSelected ? 'border-[#174D49] bg-[#E8F3EF]/40 ring-1 ring-[#174D49]' : 'border-[#E7EFEC] bg-white hover:border-[#C9DDD6]'
              }`}
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.iconStyle}`}>
                <Icon size={19} />
              </div>
              <div className="min-w-0">
                <p className="text-xl font-bold leading-tight text-[#174D49]">
                  {isLoading ? '—' : stat.value}
                </p>
                <p className="mt-1 truncate text-sm font-medium text-gray-600">
                  {stat.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-gray-800">Patient Queue</h3>
            <p className="mt-1 text-sm text-gray-600">
              {filteredAppointments.length > 4
                ? `Showing 4 of ${filteredAppointments.length} appointments`
                : `${filteredAppointments.length} appointment${filteredAppointments.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3EF] px-3 py-1.5 text-sm font-semibold text-[#174D49]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1A6A56]" />
            {filterStatus === 'ALL' ? 'Today' : filterStatus}
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse rounded-xl border border-[#E7EFEC] p-4">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-gray-100" />
                  <div className="flex-1">
                    <div className="h-4 w-36 rounded bg-gray-100" />
                    <div className="mt-2 h-3 w-48 rounded bg-gray-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center">
            <p className="text-base font-medium text-red-700">Couldn't load today's appointments.</p>
            <button
              type="button"
              onClick={refetch}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-base font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-50"
            >
              <LuRefreshCw size={15} /> Try again
            </button>
          </div>
        ) : visibleAppointments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#C9DDD6] bg-[#F8FBF9] px-4 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F3EF] text-[#174D49]">
              <LuCalendarDays size={23} />
            </div>
            <h3 className="mt-3 font-semibold text-[#174D49]">Your schedule is clear</h3>
            <p className="mx-auto mt-1 max-w-xs text-base text-gray-600">
              There are no appointments matching this filter today.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleAppointments.map((appointment, index) => {
              const status = getStatus(appointment.status);
              const isScheduled = appointment.status === 'SCHEDULED';
              const isInProgress = appointment.status === 'IN_PROGRESS';
              const isCompleted = appointment.status === 'COMPLETED';
              const isStarting = startingId === appointment.id;



                        return (
                            <article
                                key={appointment.id}
                                className={`rounded-xl border p-4 transition ${
                                    isInProgress
                                        ? 'border-[#B8D5CD] bg-[#F8FBF9]'
                                        : 'border-[#E7EFEC] bg-white hover:border-[#C9DDD6]'
                                }`}
                            >
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <div className="flex min-w-0 flex-1 items-start gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-md font-bold text-[#174D49]">
                                            {String(index + 1).padStart(2, '0')}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="truncate font-semibold text-gray-800">
                                                    {getPatientName(appointment)}
                                                </h4>

                                                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${status.className}`}>
                                                    {status.label}
                                                </span>
                                            </div>

                                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-md text-gary-600">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <LuClock3 size={15} className="text-[#1A6A56]" />
                                                    {appointment.timeSlot || 'Time not specified'}
                                                </span>

                                                {appointment.tokenNo != null && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <LuUsers size={15} className="text-[#1A6A56]" />
                                                        Token #{appointment.tokenNo}
                                                    </span>
                                                )}
                                            </div>

                                            {(appointment.departmentName || appointment.hospitalName) && (
                                                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gary-600">
                                                    {appointment.departmentName && (
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <LuStethoscope size={14} />
                                                            {appointment.departmentName}
                                                        </span>
                                                    )}

                                                    {appointment.hospitalName && (
                                                        <span className="truncate">
                                                            {appointment.hospitalName}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center sm:justify-end">
                                        {isScheduled && (
                                            <button
                                                type="button"
                                                disabled={Boolean(startingId)}
                                                onClick={() => handleStartAppointment(appointment)}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-md font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                            >
                                                <LuPlay size={15} />
                                                {isStarting ? 'Starting...' : 'Start'}
                                            </button>
                                        )}

                                        {isInProgress && (
                                            <button
                                                type="button"
                                                onClick={() => handleContinueAppointment(appointment)}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-md font-semibold text-white transition hover:bg-[#1A6A56] sm:w-auto"
                                            >
                                                Continue
                                                <LuArrowRight size={15} />
                                            </button>
                                        )}

                                        {isCompleted && (
                                            <button
                                                type="button"
                                                onClick={() => handleContinueAppointment(appointment)}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE9E6] px-4 py-2.5 text-md font-semibold text-[#174D49] transition hover:bg-[#F5F8F7] sm:w-auto"
                                            >
                                                View
                                                <LuArrowRight size={15} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {!isLoading && !isError && todaysAppointments.length > 4 && (
                <button
                    type="button"
                    onClick={handleViewAll}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] py-3 text-md font-semibold text-[#174D49] transition hover:bg-[#F5F8F7]"
                >
                    View all {todaysAppointments.length} appointments
                    <LuArrowRight size={16} />
                </button>
            )}
        </div>
    </section>
);
}

export default TodayAppointments;