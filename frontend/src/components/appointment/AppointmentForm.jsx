import React, { useCallback, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { bookAppointmentSchema } from '../../schemas/requestSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useGetAllActiveHospitalsQuery } from '../../services/hospitalApi';
import { useSelector } from 'react-redux';
import { IoClose } from 'react-icons/io5';
import Select from '../ui/Select';
import InputBox from '../ui/InputBox';
import Button from '../ui/Button';
import { useGetAllDoctorQuery } from '../../services/doctorApi';
import { useGetAllDepartmentQuery } from '../../services/departmentApi';
import { useBookAppointmentMutation } from '../../services/appointmentApi';
import { ImCross } from 'react-icons/im';
import { useNavigate } from 'react-router-dom';

function AppointmentForm({ details, onClose }) {
    const [closeAlert, setCloseAlert] = useState(false);
    const navigate = useNavigate();
    const today = new Date().toLocaleDateString("en-CA");
    const {
        register,
        handleSubmit,
        control,
        setValue,
        getValues,
        formState: { isSubmitting, errors }
    } = useForm({
        resolver: zodResolver(bookAppointmentSchema),
        defaultValues: {
            hospitalId: details?.hospitalId ?? "",
            doctorDetailId: details?.doctorDetailId ?? "",
            departmentId: details?.departmentId ?? "",
            patientEmail: details?.patientEmail ?? "",
            description: details?.description ?? null,
            appointmentDate: details?.appointmentDate ?? "",
            timeSlot: details?.timeSlot ?? null
        }
    });

    const selectedHospitalId = useWatch({ control, name: "hospitalId" })
    const selectedDoctorDetailId = useWatch({ control, name: "doctorDetailId" })
    const selectedDepartmentId = useWatch({ control, name: "departmentId" })

    // Loading data needed for form
    const {
        data: hospitals = [],
        isLoading: hospitalsLoading,
        isError: hospitalsError
    } = useGetAllActiveHospitalsQuery();

    const {
        data: doctors = [],
        isLoading: doctorsLoading,
        isError: doctorsError
    } = useGetAllDoctorQuery();

    const {
        data: departments = [],
        isLoading: deptsLoading,
        isError: deptsError
    } = useGetAllDepartmentQuery();

    // mutation for submission
    const [bookAppointment, { isSuccess: appointmentBooked, isLoading: bookingApppointment, isError: appointmentError, error }] = useBookAppointmentMutation();

    const hasError = hospitalsError || doctorsError || deptsError;
    const isLoading = hospitalsLoading || doctorsLoading || deptsLoading;

    // Indexing loaded data for faster look-up
    const hospitalsById = useMemo(
        () => new Map(hospitals.map((hospital) =>
            [
                hospital.id,
                hospital
            ])),
        [hospitals]);

    const doctorsByDetailId = useMemo(
        () => new Map(doctors.map(doctor =>
            [
                doctor.detailId,
                doctor
            ]
        )),
        [doctors]);

    const departmentsById = useMemo(
        () => new Map(departments.map(dept =>
            [
                dept.deptId,
                dept
            ]
        )),
        [departments]);


    const selectedDoctor = doctorsByDetailId.get(selectedDoctorDetailId);
    const selectedDept = departmentsById.get(selectedDepartmentId);

    // checking if doctor offers a department
    const doctorOffersDepartment = useCallback((doctor, dept) => {
        if (!doctor || !dept) {
            return false;
        }

        if (doctor.hospitalId != dept.hospitalId) return false;

        if (!doctor.departmentConsulationFee || !Array.isArray(doctor.departmentConsulationFee)) {
            return false;
        }

        return doctor.departmentConsulationFee.some(item => item.deptId == dept.deptId);
    }, []);


    const handleHospitalChange = (e) => {
        const newHospitalId = e.target.value;

        setValue("hospitalId", newHospitalId, {
            shouldDirty: true,
            shouldValidate: true
        });

        const currentDoctorDetailId = getValues("doctorDetailId");
        const currentDepartmentId = getValues("departmentId");

        const doctor = doctorsByDetailId.get(currentDoctorDetailId);
        const dept = departmentsById.get(currentDepartmentId);

        const isDoctorValid = !currentDoctorDetailId ||
            (doctor && doctor.hospitalId === newHospitalId);

        if (!isDoctorValid) {
            setValue("doctorDetailId", "", {
                shouldDirty: true,
                shouldValidate: true
            })
        }

        const isDeptValid = !currentDepartmentId ||
            (dept &&
                dept.hospitalId === newHospitalId &&
                (!isDoctorValid ||
                    !doctor ||
                    doctorOffersDepartment(doctor, dept)
                )
            );

        if (!isDeptValid) {
            setValue("departmentId", "", {
                shouldDirty: true,
                shouldValidate: true,
            })
        }
    }

    const handleDoctorChange = (e) => {
        const newDoctorDetailId = e.target.value;

        setValue("doctorDetailId", newDoctorDetailId, {
            shouldDirty: true,
            shouldValidate: true
        });

        const newDoctor = doctorsByDetailId.get(newDoctorDetailId);
        if (!newDoctor) {
            return false;
        }

        setValue("hospitalId", newDoctor.hospitalId, {
            shouldDirty: true,
            shouldValidate: true
        })

        const currentDepartmentId = getValues("departmentId");
        const dept = departmentsById.get(currentDepartmentId);

        if (dept && !doctorOffersDepartment(newDoctor, dept)) {
            setValue("departmentId", "", {
                shouldDirty: true,
                shouldValidate: true
            })
        }
    }

    const handleDeptChange = (e) => {
        const newDeptId = e.target.value;

        setValue("departmentId", newDeptId, {
            shouldDirty: true,
            shouldValidate: true
        });

        const dept = departmentsById.get(newDeptId);

        setValue("hospitalId", dept.hospitalId, {
            shouldDirty: true,
            shouldValidate: true
        });

        const currentDoctorDetailId = getValues("doctorDetailId");
        const doctor = doctorsByDetailId.get(currentDoctorDetailId);

        if (doctor && !doctorOffersDepartment(doctor, dept)) {
            setValue("doctorDetailId", "", {
                shouldDirty: true,
                shouldValidate: true
            })
        }
    }


    const availableDoctors = useMemo(() => {
        return doctors.filter(doctor => {
            if (selectedHospitalId &&
                doctor.hospitalId !== selectedHospitalId
            ) {
                return false;
            }

            if (selectedDepartmentId) {
                const dept = departmentsById.get(selectedDepartmentId);
                if (!doctorOffersDepartment(doctor, dept)) return false;

            }

            return true;
        })
    }, [doctors, selectedHospitalId, selectedDepartmentId, departmentsById, doctorOffersDepartment]);


    const availableDepts = useMemo(() => {
        return departments.filter((dept) => {

            if (selectedHospitalId && dept.hospitalId !== selectedHospitalId) return false;

            if (selectedDoctorDetailId) {
                const doctor = doctorsByDetailId.get(selectedDoctorDetailId);

                // console.log(`doctorName: ${doctor.doctorName}`)
                // console.log(`deptName: ${dept.deptName}`);

                if (!doctorOffersDepartment(doctor, dept)) {
                    return false;
                }
            }
            return true;
        })
    }, [departments, selectedHospitalId, selectedDoctorDetailId, doctorsByDetailId, doctorOffersDepartment])

    const hospitalOptions = useMemo(() => {
        return hospitals.map(hospital => ({
            value: hospital.id,
            label: hospital.name
        }));
    }, [hospitals]);

    const doctorOptions = useMemo(() => {
        return availableDoctors.map((doctor) => ({
            value: doctor.detailId,
            label: `${doctor.doctorName} - ${doctor.hospitalName}`
        }));
    }, [availableDoctors]);

    const deptOptions = useMemo(() => {
        return availableDepts.map(dept => ({
            value: dept.deptId,
            label: `${dept.deptName} - ${dept.hospitalName}`
        }));
    }, [availableDepts]);

    const timeSlotOptions = useMemo(() => {
        return Object.entries(
            selectedDoctor?.additionalInfo ?? {}
        ).filter(([key, value]) => key.endsWith("Shift")).map(([shift, timing]) => ({
            value: `${shift}: ${timing}`,
            label: `${shift}: ${timing}`
        }))
    })

    const matchedDept = selectedDoctor?.departmentConsulationFee?.find(item => item.deptId === selectedDepartmentId);
    const consultationFee = doctorOffersDepartment(selectedDoctor, selectedDept) ? matchedDept?.fee : null;


    const onSubmit = async (data) => {
        try {
            const doctor = doctorsByDetailId.get(data.doctorDetailId);
            const dept = departmentsById.get(data.departmentId);

            const validCombination = doctor && dept &&
                doctor.hospitalId === data.hospitalId && dept.hospitalId === data.hospitalId &&
                doctorOffersDepartment(doctor, dept);

            if (!validCombination) {
                console.error("Please enter valid appointment details.")
            }

            const payload = {
                ...data,
                doctorId: doctor.doctorId
            }


            const response = await bookAppointment(payload).unwrap();
            console.log(response)
            setTimeout(() => {
                navigate("/my-appointments");
            }, 500)

        } catch (error) {
            console.log(error);

        }
    }

    const onInvalid = (errors) => {
        console.log("Error: ", errors);

    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div className="relative w-full max-w-6xl p-4 max-h-[110vh] flex flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4 mb-3">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Confirm Appointment Details</h2>
                        <p className="text-md text-gray-500 mt-0.5">Please review and complete the booking information below.</p>
                    </div>
                    <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors" aria-label="Close">
                        <IoClose size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex-1 overflow-y-auto p-6">
                    {hasError && (
                        <div className='rounded-lg bg-red-50 p-3 mb-4 text-sm text-red-700 border border-red-100'>
                            Unable to load appointment options. Please try again.
                        </div>
                    )}

                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-3">
                            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                            <p className='text-sm text-gray-500 font-medium'>Loading appointment options...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Left: Medical Details */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Medical Details</h3>

                                <Select
                                    label='Hospital'
                                    placeholder='Select hospital'
                                    required={true}
                                    options={hospitalOptions}
                                    error={errors.hospitalId?.message}
                                    {...register("hospitalId", { onChange: handleHospitalChange })}
                                />

                                <Select
                                    label='Doctor'
                                    placeholder='Select doctor'
                                    required={true}
                                    options={doctorOptions}
                                    error={errors.doctorDetailId?.message}
                                    {...register("doctorDetailId", { onChange: handleDoctorChange })}
                                />

                                <Select
                                    label='Department'
                                    placeholder='Select department'
                                    required={true}
                                    options={deptOptions}
                                    error={errors.departmentId?.message}
                                    {...register("departmentId", { onChange: handleDeptChange })}
                                />

                                <div className="form-group">
                                    <label htmlFor="consultationFee" className='mb-1.5 block text-sm font-semibold text-gray-700'>
                                        Consultation Fee
                                    </label>
                                    <input
                                        id="consultationFee"
                                        type="text"
                                        readOnly
                                        value={consultationFee != null ? `₹${consultationFee}` : "Select a doctor and department."}
                                        className='w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-800 focus:outline-none'
                                    />
                                </div>
                            </div>

                            {/* Right: Schedule & Patient Info */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Schedule & Patient</h3>

                                <div className="grid grid-cols-2 gap-3">
                                    <InputBox label="Appointment Date" type="date" min={today} error={errors.appointmentDate?.message} {...register("appointmentDate")} />
                                    <Select
                                        label='Time Slot'
                                        placeholder='Select a time slot'
                                        required={true}
                                        options={timeSlotOptions}
                                        error={errors.timeSlot?.message}
                                        {...register("timeSlot")}
                                    />
                                </div>

                                <InputBox label='Patient Email' type="email" placeholder='Enter patient email' error={errors.patientEmail?.message} {...register("patientEmail")} />

                                <div>
                                    <label htmlFor='description' className='mb-1.5 block text-sm font-semibold text-gray-700'>
                                        Reason for Appointment
                                    </label>
                                    <textarea
                                        id="description"
                                        rows={4}
                                        placeholder='Describe the symptoms or reason for your appointment.'
                                        className='w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-emerald-700 transition-colors placeholder:text-gray-400'
                                        {...register("description")}
                                    />
                                    {errors.description?.message && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.description.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                        </div>
                    )}

                    {!isLoading && (
                        <div className="sticky bottom-0 z-10 flex justify-end gap-3 border-t border-gray-100 mt-4 px-6 pt-4 rounded-b-2xl">
                            <Button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting || isLoading || hasError}
                                className="px-5 py-2 text-sm font-medium text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 disabled:bg-gray-300 transition-colors"
                            >
                                {isSubmitting ? "Booking..." : "Book Appointment"}
                            </Button>
                        </div>
                    )}

                    {/* Success Notification */}
                    {appointmentBooked && !closeAlert && (
                        <div className="flex justify-between items-center gap-2 p-2.5 px-3 mt-8 max-w-full bg-green-50 border border-green-200 text-green-900 rounded-md shadow-sm text-sm" role="alert">
                            <div className="flex-1">
                                <span className="font-semibold">Success: </span>
                                <span>Your appointment has been confirmed.</span>
                            </div>
                            <button type="button" onClick={() => setCloseAlert(true)} className="p-1 rounded-md hover:bg-green-100 transition-colors" aria-label="Close alert">
                                <ImCross className="w-3 h-3 text-green-800" />
                            </button>
                        </div>
                    )}

                    {/* Error Notification */}
                    {appointmentError && !closeAlert && (
                        <div className="flex justify-between items-center gap-2 p-2.5 px-3 mt-8 max-w-full bg-red-50 border border-red-200 text-red-900 rounded-md shadow-sm text-sm" role="alert">
                            <div className="flex-1">
                                <span className="font-semibold">Error: </span>
                                <span>{error?.data?.message || error?.data || "An error occurred while sending your request."}</span>
                            </div>
                            <button type="button" onClick={() => setCloseAlert(true)} className="p-1 rounded-md hover:bg-red-100 transition-colors" aria-label="Close alert">
                                <ImCross className="w-3 h-3 text-red-800" />
                            </button>
                        </div>
                    )}
                </form>

            </div>
        </div>
    );

}

export default AppointmentForm