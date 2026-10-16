import React, { useState, useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { hospitalJoinRequestSchema } from '../../schemas/requestSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import InputBox from '../ui/InputBox';
import Button from '../ui/Button';
import {
    useGetAllActiveHospitalsQuery,
    useGetHospitalDepartmentsQuery,
    useGetHospitalLabsQuery,
    useGetHospitalPharmaciesQuery,
    useGetHospitalRolesQuery,
    useJoinHospitalStaffRequestMutation,
} from '../../services/hospitalApi';
import Select from '../ui/Select';
import { ImCross } from 'react-icons/im';
import { useSelector } from 'react-redux';
import { useViewDoctorProfileQuery } from '../../services/doctorApi';
import { formatToCivilianTime, parseShiftTime } from '../../services/timeConversion';

function HospitalJoinRequest() {
    const { user } = useSelector(state => state.auth);

    const ifDoctor = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes("ROLE_DOCTOR")
        : false;

    const { data: profile, isSuccess: profileLoaded } = useViewDoctorProfileQuery(user?.userId, {
        skip: !user?.userId || !ifDoctor
    });

    const {
        register,
        handleSubmit,
        control,
        reset,
        resetField,
        formState: { isSubmitting, errors }
    } = useForm({
        resolver: zodResolver(hospitalJoinRequestSchema),
        defaultValues: {
            hospitalId: "",
            roleName: "",
            departmentId: "",
            consulationFee: 0.0,
            labId: "",
            pharmacyId: "",
            additionalInfo: {
                yoe: 0,
                qualification: "",
                expertise: "",
                morningShiftFrom: "",
                morningShiftTo: "",
                eveningShiftFrom: "",
                eveningShiftTo: ""
            }
        }
    });

    const selectedHospitalId = useWatch({ control, name: "hospitalId" });
    const selectedRoleName = useWatch({ control, name: "roleName" });

    const [joinHospitalRequest, { isSuccess: requestSent, isLoading, isError, error }] = useJoinHospitalStaffRequestMutation();
    const { data: hospitals } = useGetAllActiveHospitalsQuery();
    const { data: roles } = useGetHospitalRolesQuery(selectedHospitalId, { skip: !selectedHospitalId });
    const { data: departments } = useGetHospitalDepartmentsQuery(selectedHospitalId, { skip: !selectedHospitalId });
    const { data: labs } = useGetHospitalLabsQuery(selectedHospitalId, { skip: !selectedHospitalId });
    const { data: pharmacies } = useGetHospitalPharmaciesQuery(selectedHospitalId, { skip: !selectedHospitalId });

    const [closeAlert, setCloseAlert] = useState(false);

    // Autofill profile details if the user is a doctor and if profile data arrives
    useEffect(() => {
        if (profileLoaded && profile?.metadata && ifDoctor) {
            const morning = parseShiftTime(profile.metadata["Morning Shift"]);
            const evening = parseShiftTime(profile.metadata["Evening Shift"]);

            reset({
                hospitalId: "",
                roleName: "",
                departmentId: "",
                consulationFee: 0.0,
                labId: "",
                pharmacyId: "",
                additionalInfo: {
                    yoe: Number(profile.metadata["Years Of Experience"]) || 0,
                    qualification: profile.metadata["Qualifications"] || "",
                    expertise: profile.metadata["Expertise"] || "",
                    morningShiftFrom: morning.from,
                    morningShiftTo: morning.to,
                    eveningShiftFrom: evening.from,
                    eveningShiftTo: evening.to
                }
            });
        }
    }, [profileLoaded, profile, ifDoctor, reset]);

    useEffect(() => {
        if (requestSent || isError) {
            setCloseAlert(false);
        }
    }, [requestSent, isError]);

    useEffect(() => {
        if (selectedRoleName || selectedHospitalId) {
            resetField("departmentId");
            resetField("consulationFee");
            resetField("labId");
            resetField("pharmacyId");
        }
    }, [selectedRoleName, selectedHospitalId, resetField]);

    const onSubmit = async (data) => {
        try {
            console.log(data);

            setCloseAlert(false);
            const payload = {
                userId: user?.userId,
                userName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
                metadata: {
                    "Years Of Experience": data.additionalInfo.yoe,
                    "Qualifications": data.additionalInfo.qualification,
                    "Expertise": data.additionalInfo.expertise,
                    "Morning Shift": (data.additionalInfo.morningShiftFrom && data.additionalInfo.morningShiftTo) ? `${formatToCivilianTime(data.additionalInfo.morningShiftFrom)} to ${formatToCivilianTime(data.additionalInfo.morningShiftTo)}` : "",
                    "Evening Shift": (data.additionalInfo.eveningShiftFrom && data.additionalInfo.eveningShiftTo) ? `${formatToCivilianTime(data.additionalInfo.eveningShiftFrom)} to ${formatToCivilianTime(data.additionalInfo.eveningShiftTo)}` : ""
                },
                ...data
            };
            await joinHospitalRequest(payload).unwrap();
        } catch (err) {
            console.error("Submission failed:", err);
        }
    };

    const onInvalid = (errors) => {
        console.log("Validation Errors: ", errors);
    };


    return (
        <div className='w-full min-h-[75vh] flex items-top justify-center px-4 py-8'>
            <div className='w-full max-w-6xl bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-10 text-left'>

                <div className="mb-8 border-b border-slate-100 pb-6">
                    <h2 className="text-3xl md:text-4xl font-bold text-[#174d49]">
                        Hospital Staff Registration Form
                    </h2>
                    <p className="mt-4 text-base text-[#7a9692]">
                        Please fill out this form to join a hospital as its staff member.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <div className="w-full">
                            <Select
                                label='Hospital Name'
                                placeholder='Select hospital Name'
                                required={true}
                                options={hospitals?.map(hospital => ({ value: hospital.id, label: hospital.name })) || []}
                                error={errors.hospitalId?.message}
                                {...register("hospitalId")}
                            />
                        </div>

                        <div className="w-full">
                            <Select
                                label='Role Name'
                                placeholder='Select a role'
                                required={true}
                                options={roles?.filter(role => role !== "ROLE_PATIENT" && role !== "ROLE_HOSPITAL_ADMIN").map(role => ({ value: role, label: role })) || []}
                                error={errors.roleName?.message}
                                {...register("roleName")}
                            />
                        </div>

                        {selectedRoleName === 'ROLE_DOCTOR' && (
                            <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50 pt-4">

                                <div className="col-span-1 md:col-span-2">
                                    <h3 className="text-lg font-semibold text-[#174d49] mb-1">Professional Details</h3>
                                    <p className="text-sm text-[#406761]">Provide your medical practice and departmental info</p>
                                </div>

                                <div className="w-full">
                                    <Select
                                        label="Department Name"
                                        placeholder="Select department"
                                        required={true}
                                        options={departments?.map((dept) => ({ value: dept.deptId, label: dept.deptName })) || []}
                                        error={errors.departmentId?.message}
                                        {...register('departmentId')}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Consultation Fee"
                                        placeholder="Enter consultation fee"
                                        type="text"
                                        required={true}
                                        error={errors.consulationFee?.message}
                                        {...register('consulationFee', { valueAsNumber: true })}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Years of Experience"
                                        placeholder="Enter total years of experience"
                                        type="text"
                                        required={true}
                                        error={errors.additionalInfo?.yoe?.message}
                                        {...register('additionalInfo.yoe', { valueAsNumber: true })}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Qualification"
                                        placeholder="e.g. MBBS, MD"
                                        type="text"
                                        required={true}
                                        error={errors.additionalInfo?.qualification?.message}
                                        {...register('additionalInfo.qualification')}
                                    />
                                </div>

                                <div className="w-full md:col-span-2">
                                    <InputBox
                                        label="Expertise"
                                        placeholder="e.g. Cardiology, Pediatrics (comma separated)"
                                        type="text"
                                        required={true}
                                        error={errors.additionalInfo?.expertise?.message}
                                        {...register('additionalInfo.expertise')}
                                    />
                                </div>

                                {/* Shift Scheduling Section */}
                                <div className="col-span-1 md:col-span-2 border-t border-slate-100 pt-4 mt-2">
                                    <h3 className="text-lg font-semibold text-[#174d49] mb-1">Shift Schedule</h3>
                                    <p className="text-sm text-[#406761]">Set your available working hours</p>
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Morning Shift From"
                                        type="time"
                                        required={true}
                                        error={errors.additionalInfo?.morningShiftFrom?.message}
                                        {...register('additionalInfo.morningShiftFrom')}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Morning Shift To"
                                        type="time"
                                        required={true}
                                        error={errors.additionalInfo?.morningShiftTo?.message}
                                        {...register('additionalInfo.morningShiftTo')}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Evening Shift From"
                                        type="time"
                                        required={true}
                                        error={errors.additionalInfo?.eveningShiftFrom?.message}
                                        {...register('additionalInfo.eveningShiftFrom')}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Evening Shift To"
                                        type="time"
                                        required={true}
                                        error={errors.additionalInfo?.eveningShiftTo?.message}
                                        {...register('additionalInfo.eveningShiftTo')}
                                    />
                                </div>
                            </div>
                        )}


                        {(selectedRoleName === "ROLE_PHARMACY_MANAGER" || selectedRoleName === "ROLE_PHARMACY_STAFF") && (
                            <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50">

                                <div className="w-full md:col-span-2">
                                    <Select
                                        label='Pharmacy Name'
                                        placeholder='Select pharmacy'
                                        required={true}
                                        options={pharmacies?.map(pharmacy => ({ value: pharmacy.pharmacyId, label: pharmacy.pharmacyName })) || []}
                                        error={errors.pharmacyId?.message}
                                        {...register("pharmacyId")}
                                    />
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <h3 className="text-lg font-semibold text-[#174d49] mb-1">Professional Details</h3>
                                    <p className="text-sm text-[#406761]">Provide your medical practice and departmental info</p>
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Years of Experience"
                                        placeholder="Enter total years of experience"
                                        type="number"
                                        required={true}
                                        error={errors.additionalInfo?.yoe?.message}
                                        {...register('additionalInfo.yoe', { valueAsNumber: true })}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Qualification"
                                        placeholder="e.g. B.Pharm, D.Pharm"
                                        type="text"
                                        required={true}
                                        error={errors.additionalInfo?.qualification?.message}
                                        {...register('additionalInfo.qualification')}
                                    />
                                </div>
                            </div>
                        )}


                        {selectedRoleName === "ROLE_LAB_STAFF" && (
                            <div className="w-full md:col-span-2">
                                <Select
                                    label='Laboratory Name'
                                    placeholder='Select laboratory'
                                    required={true}
                                    options={labs?.map(lab => ({ value: lab.labId, label: lab.labName })) || []}
                                    error={errors.labId?.message}
                                    {...register("labId")}
                                />
                            </div>
                        )}

                        {selectedRoleName === "ROLE_MEDICINE_HEAD" && (
                            <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50">
                                <div className="col-span-1 md:col-span-2">
                                    <h3 className="text-lg font-semibold text-[#174d49] mb-1">Professional Details</h3>
                                    <p className="text-sm text-[#406761]">Provide your medical practice and departmental info</p>
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Years of Experience"
                                        placeholder="Enter total years of experience"
                                        type="number"
                                        required={true}
                                        error={errors.additionalInfo?.yoe?.message}
                                        {...register('additionalInfo.yoe', { valueAsNumber: true })}
                                    />
                                </div>

                                <div className="w-full">
                                    <InputBox
                                        label="Qualification"
                                        placeholder="e.g. B.Pharm, D.Pharm"
                                        type="text"
                                        required={true}
                                        error={errors.additionalInfo?.qualification?.message}
                                        {...register('additionalInfo.qualification')}
                                    />
                                </div>
                            </div>
                        )}
                    </div>


                    <div className="pt-6 border-t border-slate-100 flex justify-end">
                        <Button
                            type='submit'
                            disabled={isSubmitting || isLoading}
                            className="rounded-xl px-8 py-3 text-base font-medium shadow-md transition-all hover:opacity-90 w-full md:w-auto"
                        >
                            {isSubmitting || isLoading ? 'Sending...' : 'Send Join Request'}
                        </Button>
                    </div>

                    {/* Success Notification */}
                    {requestSent && !closeAlert && (
                        <div className="flex justify-between items-center gap-2 p-2.5 px-3 mt-8 max-w-full bg-green-50 border border-green-200 text-green-900 rounded-md shadow-sm text-sm" role="alert">
                            <div className="flex-1">
                                <span className="font-semibold">Success: </span>
                                <span>Your hospital join request has been sent to the Hospital Admin.</span>
                            </div>
                            <button type="button" onClick={() => setCloseAlert(true)} className="p-1 rounded-md hover:bg-green-100 transition-colors" aria-label="Close alert">
                                <ImCross className="w-3 h-3 text-green-800" />
                            </button>
                        </div>
                    )}

                    {/* Error Notification */}
                    {isError && !closeAlert && (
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
    )
}

export default HospitalJoinRequest
