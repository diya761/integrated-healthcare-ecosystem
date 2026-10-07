import React, { useState } from 'react'
import HospitalRegisterCard from '../components/public/HospitalRegisterCard';
import InputBox from '../components/ui/InputBox';
import Button from '../components/ui/Button';
import AuthCard from '../components/public/AuthCard';
import { useForm } from 'react-hook-form'
import { loginSchema } from '../schemas/authSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import RegisterUserPage from './RegisterUserPage';
import { useLoginMutation } from '../services/authApi';
import { useRegisterHospitalMutation } from '../services/hospitalApi';
import { Link } from 'react-router-dom';
import PublicHeader from '../components/public/PublicHeader';

function RegisterHospitalPage() {
    const [step, setStep] = useState(1);
    const [hasExistingAccount, setHasExistingAccount] = useState(true);

    const [hospitalData, setHospitalData] = useState(null);
    const [adminEmail, setAdminEmail] = useState("");
    const [userDetails, setUserDetails] = useState(null);

    const [login, { isLoading: isLoginLoading, error: loginError }] = useLoginMutation();
    const [registerHospital, { isLoading, error }] = useRegisterHospitalMutation();

    const {
        register: registerLogin,
        handleSubmit: handleLoginSubmit,
        formState: { errors: loginErrors }
    } = useForm({
        resolver: zodResolver(loginSchema)
    });

    const onHospitalDetailsSubmit = async () => {
        try {
            const payload = {
                ...hospitalData,
                adminEmail: adminEmail,
                userDetails: userDetails || null
            }

            console.log(payload);

            const response = await registerHospital(payload).unwrap();

            console.log(response);

            setStep(6);
        }
        catch (error) {
            console.log(error);
        }
    }

    const onLoginSubmit = async (data) => {
        try {
            const response = await login(data).unwrap();

            if (response) {
                setAdminEmail(data.email);
                setStep(5);
            } else {
                setHasExistingAccount(false);
                setStep(3);
            }
        } catch (loginError) {
            console.log(loginError);
        }
    }


    const handleHospitalDetails = (data) => {
        setHospitalData(data);
        setStep(2);
    }

    const handleAdminDetails = (data) => {
        setStep(5);
        setAdminEmail(data.email);
        setUserDetails(data);
    }

    const handleUserChoice = (value, step) => {
        setHasExistingAccount(value);
        setStep(step);
    }

    return (
        <>
            <div className='grid text-center'>
                {/* {Navbar} */}

                {step === 1 &&
                    <HospitalRegisterCard OnNext={handleHospitalDetails} hospitalData={hospitalData} />
                }

                {step === 2 &&
                    <>
                        <div className="min-h-screen bg-white mx-5 pb-2">

                            <PublicHeader type="register-hospital" />


                            <div className='grid place-content-center gap-y-1 text-left'>
                                <AuthCard description={"Partner with MediConnect to scale your healthcare delivery and provide a modern, patient-first experience. Seamlessly manage your appointment schedules, coordinate staff, and track clinical data all in one secure platform."}>
                                    <h1 className='text-2xl text-green-950 p-4'>
                                        Do you have an existing admin user account registered with the platform?
                                    </h1>

                                    <Button
                                        type="button"
                                        onClick={() => handleUserChoice(true, 3)}
                                        className="rounded-xl my-2"

                                    >Yes</Button>

                                    <Button
                                        type="button"
                                        onClick={() => handleUserChoice(false, 4)}
                                        className="rounded-xl my-2"

                                    >No</Button>
                                    <Button
                                        type="button"
                                        onClick={() => setStep(prev => prev - 1)}
                                        className="rounded-xl my-2"

                                    >Go Back</Button>

                                </AuthCard>
                            </div>
                        </div>
                    </>
                }

                {step === 3 &&
                    <div className="min-h-screen bg-white mx-5 pb-2">

                        <PublicHeader type="register-hospital" />


                        <div className='grid place-content-center gap-y-1 text-left'>
                            <AuthCard description={"Partner with MediConnect to scale your healthcare delivery and provide a modern, patient-first experience. Seamlessly manage your appointment schedules, coordinate staff, and track clinical data all in one secure platform."}>
                                <form onSubmit={handleLoginSubmit(onLoginSubmit)}>
                                    <div className="mb-10">
                                        <h2 className="text-3xl font-bold text-[#174d49]">
                                            Login with your Admin Account
                                        </h2>

                                        <p className="mt-2 text-sm leading-6 text-[#7a9692]">
                                            Sign in as admin to register your hospital
                                        </p>
                                    </div>
                                    <InputBox
                                        label='Admin Email'
                                        placeholder='Enter admin email'
                                        type='email'
                                        error={loginErrors.email?.message}
                                        {...registerLogin("email")}
                                    />
                                    <InputBox
                                        label='Password'
                                        placeholder='Enter your password'
                                        type='password'
                                        error={loginErrors.password?.message}
                                        {...registerLogin("password")}
                                    />
                                    <Button
                                        type="button"
                                        onClick={() => setStep(prev => prev - 1)}
                                        className="rounded-xl my-2"

                                    >Go Back</Button>
                                    <Button
                                        type='submit'
                                        className="rounded-xl my-2"
                                    >
                                        Next
                                    </Button>
                                </form>
                            </AuthCard>
                        </div>
                    </div>


                }

                {step === 3 && !hasExistingAccount &&
                    <div>
                        <h1>No such account exists. Kindly register admin to proceed further</h1>

                        <Button type="button" onClick={() => setStep(4)} className="rounded-xl my-2"
                        >Register Admin</Button>
                    </div>
                }

                {step === 4 && !hasExistingAccount &&
                    <RegisterUserPage registeringHospital={true} onSuccess={(data) => handleAdminDetails(data)} UserDetails={userDetails}>
                        <Button
                            type="button"
                            onClick={() => setStep(prev => prev - 2)}
                            className="rounded-xl my-2"
                        >Go Back</Button>
                    </RegisterUserPage>
                }

                {step === 5 && (
                    <div>
                        <div className="min-h-screen bg-white mx-5 pb-2">
                            <PublicHeader type="register-hospital" />

                            <div className="bg-gray-50/50 flex flex-col justify-center items-center m-auto md:p-6">

                                <div className="w-full max-w-5xl bg-white shadow-sm rounded-xl border border-gray-100 flex flex-col m-auto">

                                    <div className="p-5 border-b border-gray-100">
                                        <h1 className="text-3xl md:text-2xl font-bold text-gray-900 tracking-tight">Hospital Details Preview</h1>
                                        <p className="text-lg text-gray-500 mt-0.5">Please review the details below before completing registration.</p>
                                    </div>

                                    <div className="p-5 space-y-4">

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                                            {Object.entries(hospitalData).map(([key, value]) => {
                                                const formattedKey = key.replace(/([A-Z])/g, ' $1');

                                                if (typeof value === 'object' && value !== null) return null;

                                                return (
                                                    <div key={key} className="flex flex-col items-left py-2 border-b border-gray-50 px-1">
                                                        <span className="text-md font-medium text-gray-500 capitalize">
                                                            {formattedKey}:
                                                        </span>
                                                        <span className="text-lg font-semibold text-gray-800">
                                                            {String(value)}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Address Details */}
                                        {Object.entries(hospitalData).map(([key, value]) => {
                                            if (typeof value === 'object' && value !== null) {
                                                return (
                                                    <div key={key} className="bg-gray-50 p-4 rounded-xl border border-emerald-900/60 w-full mt-2 ">
                                                        <span className="text-md text-left font-bold tracking-wider text-gray-400 block mb-3 pl-2">
                                                            Address Details:
                                                        </span>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-3 border-t-2 border-gray-200">
                                                            {Object.entries(value).map(([subKey, subValue]) => {
                                                                const formattedKey = subKey.replace(/([A-Z])/g, ' \$1').trim();

                                                                const isAddressLine = formattedKey.toLowerCase() === 'address line' || subKey.toLowerCase().includes('addressline');

                                                                return (
                                                                    <div
                                                                        key={subKey}
                                                                        className={`flex flex-col ${isAddressLine ? "col-span-full bg-slate-50/50 p-2.5 rounded-lg border border-slate-100" : ""}`}
                                                                    >
                                                                        <span className="text-md font-medium text-gray-400 capitalize">
                                                                            {formattedKey}
                                                                        </span>
                                                                        <span className="text-lg font-semibold text-gray-800 mt-0.5">
                                                                            {String(subValue)}
                                                                        </span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>

                                                    </div>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>

                                    <div className="p-5 border-t border-gray-100 bg-gray-50/20 rounded-b-xl">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-100">
                                            <span className="text-md font-semibold text-gray-400 tracking-wider">Admin Account</span>
                                            <span className="text-lg font-semibold text-slate-700 break-all">{adminEmail}</span>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="w-full sm:w-auto px-5 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors order-2 sm:order-1 text-md font-medium"
                                                onClick={() => setStep(hasExistingAccount ? 3 : 4)}
                                            >
                                                Go Back
                                            </Button>
                                            <Button
                                                type="button"
                                                className="w-full sm:w-auto px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-md font-semibold shadow-sm transition-colors order-1 sm:order-2"
                                                onClick={onHospitalDetailsSubmit}
                                            >
                                                Register Hospital
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div></div>
                )}

                {step === 6 && (
                    <div>
                        <div className="min-h-screen bg-white mx-5 pb-2">

                            <PublicHeader type="register-hospital" />


                            <div className='grid place-content-center gap-y-1 text-left'>
                                <AuthCard description={"Partner with MediConnect to scale your healthcare delivery and provide a modern, patient-first experience. Seamlessly manage your appointment schedules, coordinate staff, and track clinical data all in one secure platform."}>
                                    <h1 className="text-3xl text-text-success font-bold mb-4">Registration Request Submitted!</h1>
                                    <p>Your hospital registration has been forwarded to the system administrator for approval.</p>
                                    <div>
                                        <p>Login with your user account to access your dashoard.</p>
                                        <br />
                                        <Link to="/login"><Button className="rounded-xl my-2">Go to Login Page</Button></Link>
                                    </div>
                                </AuthCard>
                            </div>
                        </div>
                    </div>
                )}
            </div >
        </>
    )
}

export default RegisterHospitalPage
