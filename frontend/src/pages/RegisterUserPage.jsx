import React from 'react'
import AuthCard from '../components/public/AuthCard';
import InputBox from '../components/ui/InputBox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerUserSchema } from '../schemas/authSchema';
import Button from '../components/ui/Button';
import { useLazyGetMeQuery, useLoginMutation, useRegisterUserMutation } from '../services/authApi';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/features/authSlice'
import PublicHeader from '../components/public/PublicHeader';

function RegisterUserPage({ registeringHospital = false, onSuccess, UserDetails, adminEmail, children }) {
    const navigate = useNavigate();
    const dispatch = useDispatch();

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
            email: adminEmail || "",
            password: "",
            confirmPassword: ""
        }
    });

    const [registerUser, { isLoading, error }] = useRegisterUserMutation();
    const [login, { isLoading: loginLoading, error: loginError }] = useLoginMutation();
    const [getMe] = useLazyGetMeQuery();

    const onSubmit = async (data) => {
        try {
            
            const response = await registerUser(data).unwrap();

            if (response) {
                console.log(response);
                onSuccess?.(data);
                const loggedIn = await login(data).unwrap();

                if (loggedIn) {
                    const user = await getMe().unwrap();

                    dispatch(setCredentials(user))
                    console.log(user);

                    if(!registeringHospital) {navigate("/dashboard")}
                }
            }
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <>
            <div className="min-h-screen bg-white mx-5 pb-2">

               <PublicHeader type="register-user" />

                <div className='grid place-content-center gap-y-1 text-left'>
                    <AuthCard description={"Create your MediConnect account to book appointments, track medical history, and access prescriptions instantly."}>

                        <form onSubmit={handleSubmit(onSubmit)}>
                            {/* Heading */}
                            <div className="mb-5">
                                <h2 className="text-3xl font-bold text-[#174d49]">
                                    Register as a User
                                </h2>

                                <p className="mt-1.5 text-sm leading-6 text-[#7a9692]">
                                    Enter your details to create your account.
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-x-3 mt-0">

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
                            </div>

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
                                className="rounded-xl mt-1 mb-3"

                            >
                                Register
                            </Button>
                            {children}

                            <div className="text-center">
                                <Link to="/login">
                                    <p className="cursor-pointer text-md text-[#013d2f] font-medium                 
                                                        hover:text-[#095644]">
                                        Already have an account?
                                    </p></Link>
                            </div>
                        </form>
                    </AuthCard>
                </div>
            </div>
        </>
    )
}

export default RegisterUserPage;
