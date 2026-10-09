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
    useJoinHospitalStaffRequestMutation
} from '../../services/hospitalApi';
import Select from '../ui/Select';
import { ImCross } from 'react-icons/im';
import { useSelector } from 'react-redux';

function HospitalJoinRequest() {
    const { user } = useSelector(state => state.auth);

    const { register, handleSubmit, control, resetField, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(hospitalJoinRequestSchema),
        defaultValues: {
            hospitalId: "",
            roleName: "",
            departmentName: "",
            consulationFee: 0.0,
            labName: "",
            pharmacyName: ""
        }
    });

    const selectedHospitalId = useWatch({ control, name: "hospitalId" })
    const selectedRoleName = useWatch({ control, name: "roleName" })

    const [joinHospitalRequest, { isSuccess: requestSent, isLoading, isError, error }] = useJoinHospitalStaffRequestMutation();

    const { data: hospitals } = useGetAllActiveHospitalsQuery();
    const { data: roles } = useGetHospitalRolesQuery(selectedHospitalId, { skip: !selectedHospitalId });
    const { data: departments } = useGetHospitalDepartmentsQuery(selectedHospitalId, { skip: !selectedHospitalId });
    const { data: labs } = useGetHospitalLabsQuery(selectedHospitalId, { skip: !selectedHospitalId });
    const { data: pharmacies } = useGetHospitalPharmaciesQuery(selectedHospitalId, { skip: !selectedHospitalId });

    const [closeAlert, setCloseAlert] = useState(false);

    useEffect(() => {
        if (requestSent || isError) {
            setCloseAlert(false);
        }
    }, [requestSent, isError]);

    useEffect(() => {
        resetField("departmentName");
        resetField("consulationFee");
        resetField("labName");
        resetField("pharmacyName");
    }, [selectedRoleName, selectedHospitalId, resetField]);


    const onSubmit = async (data) => {
        try {
            setCloseAlert(false);
            const payload = {
                userId: user?.userId,
                userName: `${user?.firstName} ${user?.lastName}`,
                ...data
            }            
            await joinHospitalRequest(payload).unwrap();
        } catch (err) {
            console.error("Submission failed:", err);
        }
    }

    return (
        <div className='w-full min-h-[75vh] flex items-top justify-center px-4 py-8'>
            <div className='w-full max-w-6xl bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12 text-left'>

                <div className="mb-10 border-b border-slate-100 pb-6">
                    <h2 className="text-3xl md:text-4xl font-bold text-[#174d49]">
                        Hospital Staff Registration Form
                    </h2>
                    <p className="mt-4 text-base text-[#7a9692]">
                        Please fill out this form to join a hospital as its staff member.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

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

                        {selectedRoleName === "ROLE_DOCTOR" && (
                            <>
                                <div className="w-full">
                                    <Select
                                        label='Department Name'
                                        placeholder='Select department'
                                        required={true}
                                        options={departments?.map(department => ({ value: department.deptName, label: department.deptName })) || []}
                                        error={errors.departmentName?.message}
                                        {...register("departmentName")}
                                    />
                                </div>
                                <div className="w-full">
                                    <InputBox
                                        label='Consultation Fee'
                                        placeholder='Enter consultation fee for department'
                                        type='text'
                                        required={true}
                                        error={errors.consulationFee?.message}
                                        {...register("consulationFee", { valueAsNumber: true })}
                                    />
                                </div>
                            </>
                        )}

                        {(selectedRoleName === "ROLE_PHARMACY_MANAGER" || selectedRoleName === "ROLE_PHARMACY_STAFF") && (
                            <div className="w-full md:col-span-2">
                                <Select
                                    label='Pharmacy Name'
                                    placeholder='Select pharmacy'
                                    required={true}
                                    options={pharmacies?.map(pharmacy => ({ value: pharmacy.name, label: pharmacy.name })) || []}
                                    error={errors.pharmacyName?.message}
                                    {...register("pharmacyName")}
                                />
                            </div>
                        )}

                        {selectedRoleName === "ROLE_LAB_STAFF" && (
                            <div className="w-full md:col-span-2">
                                <Select
                                    label='Laboratory Name'
                                    placeholder='Select laboratory'
                                    required={true}
                                    options={labs?.map(lab => ({ value: lab, label: lab })) || []}
                                    error={errors.labName?.message}
                                    {...register("labName")}
                                />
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
