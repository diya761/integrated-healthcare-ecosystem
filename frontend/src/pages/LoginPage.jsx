import React from 'react'
import AuthCard from '../components/auth/AuthCard'
import InputBox from '../components/ui/InputBox'
import Button from '../components/ui/Button'
import { useForm } from 'react-hook-form'
import { loginSchema } from '../schemas/authSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLazyGetMeQuery, useLoginMutation } from '../services/authApi'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setCredentials } from '../store/features/authSlice'

function LoginPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(loginSchema)
    });

    const [login, { isLoading, error }] = useLoginMutation();
    const [getMe] = useLazyGetMeQuery();

    const onSubmit = async (data) => {
        try {
            const response = await login(data).unwrap();

            if (response) {
                const user = await getMe().unwrap();

                dispatch(setCredentials(user))
                console.log(user);

                navigate("/dashboard")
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

                        <Button
                            type='submit'
                            loading={isSubmitting}
                        >
                            Login
                        </Button>

                    </form>
                </AuthCard>
            </div>
        </>
    )
}

export default LoginPage
