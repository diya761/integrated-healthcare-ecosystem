import React from "react";
import AuthCard from "../components/ui/AuthCard";
import InputBox from "../components/ui/InputBox";
import Button from "../components/ui/Button";
import { useForm } from "react-hook-form";
import { loginSchema } from "../schemas/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";

import {
    useLazyGetMeQuery,
    useLoginMutation,
} from "../services/authApi";

import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { setCredentials } from "../store/features/authSlice";
import PublicHeader from "../components/ui/PublicHeader";

function LoginPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginSchema),
    });

    const [login, { isSuccess: loginSuccess, isLoading, isError: loginError, error }] = useLoginMutation();
    const [getMe] = useLazyGetMeQuery();

    const onSubmit = async (data) => {
        try {
            await login(data).unwrap();

            await getMe().unwrap();

            navigate("/dashboard");
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="min-h-screen bg-white mx-5 pb-2">

            <PublicHeader type="login" />


            {/* Auth card */}
            <div className="mx-auto max-w-5xl pb-30">
                <AuthCard
                    description={`Sign in to your MediConnect account and continue your
              healthcare journey.`}
                >
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="w-full"
                    >
                        {/* Heading */}
                        <div className="mb-10">
                            <h2 className="text-3xl font-bold text-[#174d49]">
                                Sign In
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-[#7a9692]">
                                Enter your credentials to access your account.
                            </p>
                        </div>

                        {/* Email */}
                        <InputBox
                            label="Email"
                            placeholder="Enter your email"
                            type="email"
                            error={errors.email?.message}
                            {...register("email")}
                        />
                        {/* Password */}
                        <InputBox
                            label="Password"
                            placeholder="Enter your password"
                            type="password"
                            error={errors.password?.message}
                            {...register("password")}
                        />
                        {/* Options */}
                        <div className="mb-6 flex items-center justify-between">
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-[#607d79]">
                                <input
                                    type="checkbox"
                                    className="
                    h-4 w-4
                    rounded
                    border-[#cbded9]
                    text-[#39ad91]
                    focus:ring-[#39ad91]
                  "
                                />

                                Remember me
                            </label>

                            <button
                                type="button"
                                className="
                  text-sm font-semibold
                  text-[#247865]
                  transition-colors
                  hover:text-[#095644]
                "
                            >
                                Forgot password?
                            </button>
                        </div>

                        <Button
                            type="submit"
                            loading={isLoading}
                            className="rounded-xl my-5"
                        >
                            Login
                        </Button>

                        {loginError &&
                            <div className='mb-5 text-text-error text-md text-center'>
                                <h1>Login attempt failed. Please ensure correct credentials.</h1>
                            </div>
                        }
                        <div className="my-6 text-center">
                            <Link to="/register">
                                <p className="cursor-pointer text-md text-[#013d2f] font-medium                 
                            hover:text-[#095644]">
                                    Don't have an account?
                                </p></Link>

                            <Link to="/register-hospital">
                                <button
                                    type="button"
                                    className="cursor-pointer 
                                mt-2
                                text-md font-semibold
                                text-[#062920]
                                hover:text-[#095644]
                                "
                                >
                                    Want to register your hospital?
                                </button>
                            </Link>
                        </div>
                    </form>
                </AuthCard>
            </div>
        </div>
    );
}

export default LoginPage;