
import React, { useEffect } from "react";
import {
  useCompleteAppointmentMutation,
  useCreateEhrMutation,
  useEditEhrMutation,
  useGetAppointmentDetailsQuery,
  useViewEhrQuery,
} from "../../services/appointmentApi";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createEhrSchema } from "../../schemas/requestSchema";
import LabOrder from "../laboratory/LabOrder";
import { TbReportMedical } from "react-icons/tb";
import { FaBriefcaseMedical, FaCircleCheck } from "react-icons/fa6";
import {
  FiActivity,
  FiClipboard,
  FiHeart,
  FiFileText,
  FiSave,
  FiUser,
  FiCalendar,
} from "react-icons/fi";
import Prescription from "./Prescription";

const initialValues = {
  clinicalNotes: "",
  diagnosis: "",
  vitals: {
    bloodPressure: "",
    temperature: "",
    pulseRate: "",
  },
};

const FieldError = ({ message }) =>
  message ? (
    <p className="mt-1.5 text-sm text-red-800">{message}</p>
  ) : null;

const SectionHeader = ({ icon: Icon, title, description }) => (
  <div className="mb-5 flex items-start gap-3">
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCE9E6] text-[#174D49]">
      <Icon size={19} />
    </div>
    <div>
      <h3 className="font-semibold text-lg text-slate-800">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  </div>
);

const InputField = ({
  label,
  name,
  register,
  error,
  placeholder,
  type = "text",
  unit,
}) => (
  <div>
    <label className="mb-2 block text-md font-semibold text-slate-700">
      {label}
    </label>
    <div className="relative">
      <input
        type={type}
        {...register(name)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#c8d3d1] bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-600 focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
      />
      {unit && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-800">
          {unit}
        </span>
      )}
    </div>
    <FieldError message={error?.message} />
  </div>
);

function Consultation() {
  const { appointmentId } = useParams();

  const {
    data: appointment,
    isLoading: appointmentLoading,
    isError: appointmentError,
    refetch: refetchAppointment,
  } = useGetAppointmentDetailsQuery(appointmentId, {
    skip: !appointmentId,
  });

  const {
    data: ehr,
    isLoading: ehrLoading,
    isError: isEhrError,
    error: ehrError,
    refetch: refetchEhr,
  } = useViewEhrQuery(appointmentId, {
    skip: !appointmentId,
  });

  const [createEhr, { isLoading: saving }] = useCreateEhrMutation();

  const [editEhr, { isLoading: editSaving }] = useEditEhrMutation();

  const [completeAppointment, { isLoading: completingAppointment }] = useCompleteAppointmentMutation();


  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(createEhrSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (ehr) {
      reset({
        ...initialValues,
        ...ehr,
        vitals: {
          ...initialValues.vitals,
          ...(ehr.vitals || {}),
        },
      });
    }
  }, [ehr, reset]);
console.log(appointment);

  const onSubmit = async (formData) => {
    try {
      if (ehr) {
        const payload = {
          ...formData,
          appointmentId,
          labOrderId: appointment?.labOrderId ?? null,
          prescriptionId: appointment?.prescriptionId ?? null,
          ehrId: ehr.ehrId
        };

        await editEhr(payload).unwrap();
      } else {
        const payload = {
          ...formData,
          appointmentId,
          labOrderId: appointment?.labOrderId ?? null,
          prescriptionId: appointment?.prescriptionId ?? null,
        };

        await createEhr(payload).unwrap();
      }
      alert("Electronic health record saved successfully.");

      await Promise.all([refetchEhr(), refetchAppointment()]);
    } catch (error) {
      console.error("Failed to save EHR:", error);
      alert(
        error?.data?.message ||
        "Unable to save the health record. Please try again."
      );
    }
  };

  if (!appointmentId) {
    return (
      <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-red-100 bg-white p-8 text-center">
        <p className="font-medium text-red-600">
          No appointment was selected.
        </p>
      </div>
    );
  }

  if (appointmentLoading || ehrLoading) {
    return (
      <div className="mx-auto mt-8 max-w-5xl animate-pulse space-y-5 p-4">
        <div className="h-28 rounded-2xl bg-slate-100" />
        <div className="h-64 rounded-2xl bg-slate-100" />
        <div className="h-40 rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (appointmentError || !appointment) {
    return (
      <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-red-100 bg-white p-8 text-center">
        <p className="font-semibold text-slate-800">
          Unable to load appointment details
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => refetchAppointment()}
          className="mt-5 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1A6A56]"
        >
          Retry
        </button>
      </div>
    );
  }

  const handleComplete = async (appointmentId) => {
    try {
      await completeAppointment(appointmentId).unwrap();
    } catch (error) {
      console.error(error?.data?.message);
      
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#F5F8F7] px-4 py-6 md:px-8 md:py-8">
      <div className="w-full space-y-6">
        {/* Page Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[15.5px] font-medium text-[#1A6A56]">
              <Link to="/patient-appointments">Appointments</Link> / Consultation
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-[#174D49] md:text-3xl">
                {ehr ? "Patient" : "Add"} Consultation
              </h1>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${appointment.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-400' : appointment.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-400' : 'bg-slate-100 text-slate-700 border border-slate-400'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${appointment.status === 'COMPLETED' ? 'bg-emerald-500' : appointment.status === 'PENDING' ? 'bg-amber-500' : 'bg-slate-400'}`} />
                {appointment.status || 'Unknown'}
              </span>
            </div>

            <p className="mt-2 text-md text-slate-500">
              Record clinical findings, assess the patient, and manage
              laboratory investigations.
            </p>
          </div>

          <div className="mt-4 inline-flex w-fit items-center gap-6 rounded-xl border border-[#DCE9E6] bg-white px-5 py-3 text-sm">
            <div className="flex flex-col">
              <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 leading-none mb-1">
                Appointment date:
              </span>
              <span className="font-semibold text-slate-800">
                {appointment.appointmentDate || "Not available"}
              </span>
            </div>

            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />

            <div className="flex flex-col">
              <span className="text-[12px] font-bold uppercase tracking-wider text-slate-400 leading-none mb-1">
                Time Slot:
              </span>
              <span className="font-semibold text-slate-800">
                {appointment.timeSlot || "Not available"}
              </span>
            </div>
          </div>

        </header>

        {/* Patient summary */}
        <section className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm">
          <div className="grid gap-4 p-8 sm:p-6 sm:grid-cols-2 lg:grid-cols-4">

            {/* Patient Name */}
            <div className="flex items-start gap-3 min-w-0">
              <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                <FiUser size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Patient Name</h3>
                <p className="mt-1 break-words font-semibold text-slate-800">{appointment.patientName || "Not available"}</p>
              </div>
            </div>

            {/* Age */}
            <div className="flex items-start gap-3 min-w-0">
              <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                <FiCalendar size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Age</h3>
                <p className="mt-1 font-semibold text-slate-800">{appointment.age || "Not available"}</p>
              </div>
            </div>

            {/* Department */}
            <div className="flex items-start gap-3 min-w-0">
              <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                <FaBriefcaseMedical size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Department</h3>
                <p className="mt-1 break-words font-semibold text-slate-800">{appointment.departmentName || "Not available"}</p>
              </div>
            </div>

            {/* Reason */}
            <div className="flex items-start gap-3 min-w-0">
              <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                <TbReportMedical size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Reason</h3>
                <p className="mt-1 break-words font-semibold text-slate-800">{appointment.description || "Not available"}</p>
              </div>
            </div>

          </div>

          <div className="h-1 bg-gradient-to-r from-[#174d49] via-[#2f8e79] to-[#98bdb4]" aria-hidden="true" />
        </section>

        {/* EHR form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm sm:p-7">
            <SectionHeader
              icon={FiFileText}
              title="Clinical assessment"
              description="Document the patient's symptoms, observations, and diagnosis."
            />

            <div className="space-y-5">
              <div>
                <label className="mb-1 px-1 block text-md font-semibold text-slate-700">
                  Clinical notes
                </label>
                <textarea
                  {...register("clinicalNotes")}
                  rows={4}
                  placeholder="Document symptoms, medical history, examination findings, and observations..."
                  className="w-full resize-y rounded-xl border border-[#c8d3d1] p-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-600 focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                />
                <FieldError message={errors.clinicalNotes?.message} />
              </div>

              <div>
                <label className="mb-1 block text-md font-semibold text-slate-700">
                  Diagnosis
                </label>
                <input
                  {...register("diagnosis")}
                  placeholder="Enter the clinical diagnosis"
                  className="w-full rounded-xl border border-[#c8d3d1] px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-600 focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                />
                <FieldError message={errors.diagnosis?.message} />
              </div>
            </div>
            <div className="mt-6 border-t pt-7 border-neutral-200" >
              <SectionHeader
                icon={FiHeart}
                title="Patient vitals"
                description="Enter the measurements recorded during this consultation."
              />

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <InputField
                  label="Blood pressure"
                  name="vitals.bloodPressure"
                  register={register}
                  error={errors.vitals?.bloodPressure}
                  placeholder="120/80"
                  unit="mmHg"
                />
                <InputField
                  label="Temperature"
                  name="vitals.temperature"
                  register={register}
                  error={errors.vitals?.temperature}
                  placeholder="98.6"
                  unit="°F"
                />
                <InputField
                  label="Pulse rate"
                  name="vitals.pulseRate"
                  register={register}
                  error={errors.vitals?.pulseRate}
                  placeholder="72"
                  unit="bpm"
                />
              </div>
            </div>

            <div className="sticky mt-5 bottom-0 z-10 flex flex-col-reverse justify-between gap-3 bg-white/95 p-4  backdrop-blur sm:flex-row sm:items-center">
              <p className="text-sm text-slate-700">
                {isDirty
                  ? "You have unsaved changes."
                  : "All changes are saved or no changes have been made."}
              </p>

              <button
                type="submit"
                disabled={saving || editSaving || !isDirty}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FiSave size={17} />
                {saving ? "Saving Record..." : "Save Health Record"}
              </button>
            </div>
          </section>

        </form>

        {/* Laboratory management */}
        {appointment.labOrderId ? (
          <LabOrder appointmentStatus={appointment.status} labOrderId={appointment.labOrderId} />
        ) : (
          <section className="rounded-2xl border border-[#DCE9E6] bg-white p-6">
            <SectionHeader
              icon={FiActivity}
              title="Add Lab Tests"
              description="Lab tests suggested by this consultation."
            />
            <p className="text-sm text-slate-500">
              No lab order is linked to this appointment yet.
            </p>
          </section>
        )}


        {/* Prescription management */}
        {appointment.prescriptionId ? (
          <Prescription prescriptionId={appointment.prescriptionId} appointmentStatus={appointment.status}/>
        ) : (
          <section className="rounded-2xl border border-[#DCE9E6] bg-white p-6">
            <SectionHeader
              icon={FiActivity}
              title="Add Prescription"
              description="Medicines suggested by this consultation."
            />
            <p className="text-sm text-slate-500">
              No prescription order is linked to this appointment yet.
            </p>
          </section>
        )}
      </div>

      {appointment.status !== "COMPLETED" && <div className="sticky mt-5 bottom-0 z-10 flex flex-col-reverse justify-end p-4  backdrop-blur sm:flex-row sm:items-center">
        <button
          type="submit"
          onClick={() => handleComplete(appointment.id)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FaCircleCheck size={17} />
          Mark Complete
        </button>
      </div>
      }
    </main>
  );
}

export default Consultation;