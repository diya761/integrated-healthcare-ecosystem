import React from 'react'
import AuthCard from '../components/AuthCard';
import InputBox from '../components/InputBox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerUserSchema } from '../schemas/authSchema';
import Button from '../components/Button';
import { useRegisterUserMutation } from '../services/authApi';

function RegisterUserPage({ onSuccess, UserDetails, children }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(registerUserSchema),
        defaultValues: UserDetails || {
            firstName: "",
            lastName: "",
            phone: "",
            dateOfBirth: "",
            email: "",
            password: "",
            confirmPassword: ""
        }
    });

    const [registerUser, { isLoading, error }] = useRegisterUserMutation();

    const onSubmit = async (data) => {
        try {
            const response = await registerUser(data).unwrap();

            if(response){
                console.log(response);
                onSuccess?.(data);
            }
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <>
            <div className='grid place-content-center text-center'>
                {/* {Navbar} */}
                <AuthCard>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <InputBox
                            label='First Name'
                            placeholder='Enter your first name'
                            error={errors.firstName?.message}
                            {...register("firstName")}
                        />
                        <InputBox
                            label='Last Name'
                            placeholder='Enter your last name'
                            error={errors.lastName?.message}
                            {...register("lastName")}
                        />
                        <InputBox
                            label='Phone'
                            placeholder='Enter your phone number'
                            error={errors.phone?.message}
                            {...register("phone")}
                        />
                        <InputBox
                            label='DOB'
                            placeholder='Enter your date of birth'
                            type='date'
                            error={errors.dateOfBirth?.message}
                            {...register("dateOfBirth")}
                        />
                        <InputBox
                            label='Email'
                            placeholder='Enter your email'
                            type='email'
                            error={errors.email?.message}
                            {...register("email")}
                        />
                        <InputBox
                            label='Password'
                            placeholder='Enter your password'
                            type='password'
                            error={errors.password?.message}
                            {...register("password")}
                        />
                        <InputBox
                            label='Confirm Password'
                            placeholder='Re-enter your password'
                            type='password'
                            error={errors.confirmPassword?.message}
                            {...register("confirmPassword")}
                        />
                        <Button
                            type='submit'
                            loading={isSubmitting}
                        >
                            Register
                        </Button>
                        {children}
                    </form>
                </AuthCard>
            </div>
        </>
    )
}

export default RegisterUserPage;
