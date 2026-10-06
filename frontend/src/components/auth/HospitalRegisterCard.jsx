import React from 'react'
import AuthCard from './AuthCard'
import InputBox from '../ui/InputBox';
import { useForm } from 'react-hook-form';
import Button from '../ui/Button';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { registerHospitalSchema } from '../../schemas/authSchema';

function HospitalRegisterCard({ OnNext, hospitalData }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(registerHospitalSchema),
        defaultValues: hospitalData || {
            hospitalName: "",
            registrationNo: "",
            hospitalPhone: "",
            hospitalEmail: "",
            address: {
                addressLine: "",
                city: "",
                state: "",
                country: "",
                pinCode: ""
            }
        }
    });

    const navigate = useNavigate();

    const onSubmit = (data) => {
        OnNext(data)
    }

    return (
        <>
            <AuthCard>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <InputBox
                        label='Hospital Name'
                        placeholder='Enter hospital name'
                        error={errors.hospitalName?.message}
                        {...register("hospitalName")}
                    />

                    <InputBox
                        label='Registration Number'
                        placeholder="Enter hospital's registration number"
                        error={errors.registrationNo?.message}
                        {...register("registrationNo")}
                    />
                    <InputBox
                        label='Hospital Contact'
                        placeholder="Enter hospital's phone number"
                        error={errors.hospitalPhone?.message}
                        {...register("hospitalPhone")}
                    />
                    <InputBox
                        label='Hospital Email'
                        placeholder="Enter hospital's email"
                        type='email'
                        error={errors.hospitalEmail?.message}
                        {...register("hospitalEmail")}
                    />
                    <div className='w-full border-t-2'>
                        <p>Address details:</p>
                        <InputBox
                            label='Address Line'
                            placeholder="Enter hospital's address line"
                            error={errors.address?.addressLine?.message}
                            {...register("address.addressLine")}
                        />
                        <InputBox
                            label='City'
                            placeholder="Enter city name"
                            error={errors.address?.city?.message}
                            {...register("address.city")}
                        />
                        <InputBox
                            label='State'
                            placeholder="Enter state name"
                            error={errors.address?.state?.message}
                            {...register("address.state")}
                        />
                        <InputBox
                            label='Country'
                            placeholder="Enter country name"
                            error={errors.address?.country?.message}
                            {...register("address.country")}
                        />
                        <InputBox
                            label='Pin Code'
                            placeholder="Enter pinCode name"
                            error={errors.address?.pinCode?.message}
                            {...register("address.pinCode")}
                        />

                        <Button
                            type='submit'
                            loading={isSubmitting}
                        >
                            Next
                        </Button>
                    </div>
                </form>
            </AuthCard>
        </>
    )
}

export default HospitalRegisterCard