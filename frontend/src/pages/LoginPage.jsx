import React from 'react'
import AuthCard from '../components/AuthCard'
import InputBox from '../components/InputBox'
import Button from '../components/Button'
import { useForm } from 'react-hook-form'
import { loginSchema } from '../schemas/authSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLoginMutation } from '../services/authApi'

function LoginPage() {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(loginSchema)
    });

    const [login, { isLoading, error }] = useLoginMutation();

    const onSubmit = async (data) => {
        try {
            const response = await login(data).unwrap();
            console.log(response);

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
