import React, { useState } from 'react'
import HospitalRegisterCard from '../components/ui/HospitalRegisterCard';
import InputBox from '../components/ui/InputBox';
import Button from '../components/ui/Button';
import AuthCard from '../components/ui/AuthCard';
import { useForm } from 'react-hook-form'
import { loginSchema } from '../schemas/authSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import RegisterUserPage from './RegisterUserPage';
import { useLoginMutation, useLazyUserExistsQuery } from '../services/authApi';
import { useRegisterHospitalMutation } from '../services/hospitalApi';
import { Link } from 'react-router-dom';
import PublicHeader from '../components/ui/PublicHeader';
import { ImCross } from 'react-icons/im';

function RegisterHospitalPage() {
    const [step, setStep] = useState(1);
    const [verificationFailed, setVerificationFailed] = useState(false);

    const [hospitalData, setHospitalData] = useState(null);
    const [adminEmail, setAdminEmail] = useState("");
    const [userDetails, setUserDetails] = useState(null);
    const [needRegister, setNeedRegister] = useState(true);
    const [adminPassword, setPassword] = useState("");
    const [closeAlert, setCloseAlert] = useState(false);


    const [login, { isLoading: isLoginLoading, error: loginError }] = useLoginMutation();
    const [registerHospital, { isLoading, error: hospitalRegisterError }] = useRegisterHospitalMutation();
    const [userExists, { isLoading: verifyingUser, error: userError }] = useLazyUserExistsQuery();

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

    const handleUserEmail = async () => {
        try {
            const response = await userExists(adminEmail).unwrap();

            if (response) {
                setNeedRegister(false);
                setStep(3);
            } else {
                setStep(4);
                setNeedRegister(true);
            }
        } catch (error) {
            console.log(error);
        }

    }

    const onVerifyEmail = async (data) => {
        try {

            const response = await login({
                email: adminEmail,
                password: adminPassword
            }).unwrap();

            setStep(5);

        } catch (loginError) {
            setVerificationFailed(true);
            setStep(3);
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

                                    <h1 className='text-3xl font-bold mb-5  text-green-950 py-4'>
                                        Enter email for Hospital Admin's Account
                                    </h1>

                                    <InputBox
                                        label='Admin Email'
                                        placeholder='Enter email address'
                                        type='email'
                                        onChange={(e) => setAdminEmail(e.target.value)}
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleUserEmail}
                                        className="rounded-xl my-2"

                                    >Next</Button>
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

                {(step === 3 && !needRegister) &&
                    <div className="min-h-screen bg-white mx-5 pb-2">

                        <PublicHeader type="register-hospital" />

                        <div className='grid place-content-center gap-y-1 text-left'>
                            <AuthCard description={"Partner with MediConnect to scale your healthcare delivery and provide a modern, patient-first experience. Seamlessly manage your appointment schedules, coordinate staff, and track clinical data all in one secure platform."}>
                                <div className="mb-10">
                                    <h2 className="text-3xl font-bold text-[#174d49]">
                                        Verify your Admin Account
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-[#7a9692]">
                                        We found admin account exists with our system, please enter password to continue.
                                    </p>
                                </div>
                                <InputBox
                                    label='Password'
                                    placeholder='Enter your password'
                                    type='password'
                                    onChange={(e) => setPassword(e.target.value)}
                                />

                                <Button
                                    type='button'
                                    className="rounded-xl my-2"
                                    onClick={onVerifyEmail}
                                >
                                    Next
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => setStep(prev => prev - 1)}
                                    className="rounded-xl my-2"

                                >Go Back</Button>
                                {((step === 3 && verificationFailed) && !needRegister) &&
                                    <div className='my-5 text-text-error text-lg text-center'>
                                        <h1>Verification failed. Please try again.</h1>
                                        <p className='text-gray-700 text-sm pt-4'>Don't have an account?</p>
                                        <Button type="button" onClick={() => setStep(4)} className="rounded-xl my-2"
                                        >Create New Admin Account</Button>
                                    </div>
                                }
                            </AuthCard>
                        </div>
                    </div>
                }


                {(step === 4 && needRegister) &&
                    <RegisterUserPage registeringHospital={true} onSuccess={(data) => handleAdminDetails(data)} UserDetails={userDetails} adminEmail={adminEmail}>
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
                                                onClick={() => {
                                                    setStep(needRegister ? 4 : 3);
                                                    setVerificationFailed(false);
                                                }}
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

                                        {/* Error Notification */}
                                        {hospitalRegisterError && !closeAlert && (
                                            <div className="flex justify-between items-center gap-2 p-2.5 px-3 mt-8 max-w-full bg-red-50 border border-red-200 text-red-900 rounded-md shadow-sm text-sm" role="alert">
                                                <div className="flex-1">
                                                    <span className="font-semibold">Error: </span>
                                                    <span>{hospitalRegisterError?.data?.message || hospitalRegisterError?.data || "An error occurred while sending your request."}</span>
                                                </div>
                                                <button type="button" onClick={() => setCloseAlert(true)} className="p-1 rounded-md hover:bg-red-100 transition-colors" aria-label="Close alert">
                                                    <ImCross className="w-3 h-3 text-red-800" />
                                                </button>
                                            </div>
                                        )}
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
