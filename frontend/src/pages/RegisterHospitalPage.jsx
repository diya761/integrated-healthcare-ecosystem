import React, { useState } from 'react'
import HospitalRegisterCard from '../components/auth/HospitalRegisterCard';
import InputBox from '../components/ui/InputBox';
import Button from '../components/ui/Button';
import AuthCard from '../components/auth/AuthCard';
import { useForm } from 'react-hook-form'
import { loginSchema } from '../schemas/authSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import RegisterUserPage from './RegisterUserPage';
import { useLoginMutation } from '../services/authApi';
import { useRegisterHospitalMutation } from '../services/hospitalApi';
import { Link } from 'react-router-dom';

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
            <div className='grid place-content-center text-center'>
                {/* {Navbar} */}

                {step === 1 &&
                    <HospitalRegisterCard OnNext={handleHospitalDetails} hospitalData={hospitalData} />
                }

                {step === 2 &&
                    <AuthCard>
                        <h1 className='text-2xl text-green-950 p-4'>
                            Do you have an existing admin user account registered with the platform?
                        </h1>

                        <Button
                            type="button"
                            onClick={() => handleUserChoice(true, 3)}
                        >Yes</Button>

                        <Button
                            type="button"
                            onClick={() => handleUserChoice(false, 4)}
                        >No</Button>
                        <Button
                            type="button"
                            onClick={() => setStep(prev => prev - 1)}
                        >Go Back</Button>

                    </AuthCard>

                }

                {step === 3 &&
                    <AuthCard>
                        <form onSubmit={handleLoginSubmit(onLoginSubmit)}>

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
                            >Go Back</Button>
                            <Button
                                type='submit'
                            >
                                Next
                            </Button>
                        </form>
                    </AuthCard>
                }

                {step === 3 && !hasExistingAccount &&
                    <div>
                        <h1>No such account exists. Kindly register admin to proceed further</h1>

                        <Button type="button" onClick={() => setStep(4)}>Register Admin</Button>
                    </div>
                }

                {step === 4 && !hasExistingAccount &&
                    <RegisterUserPage onSuccess={(data) => handleAdminDetails(data)} UserDetails={userDetails}>
                        <Button
                            type="button"
                            onClick={() => setStep(prev => prev - 2)}
                        >Go Back</Button>
                    </RegisterUserPage>
                }

                {step === 5 && (
                    <div>
                        <h1>Hospital Details Preview</h1>
                        <div className="mb-5 p-4 border border-solid border-gray-300 rounded-md text-left">
                            {Object.entries(hospitalData).map(([key, value]) => {

                                if (typeof value === 'object' && value !== null) {
                                    return (
                                        <div key={key} className="mt-2">
                                            <strong className="capitalize text-gray-700 block mb-1">Address Details:</strong>
                                            <div className='mt-2 pl-6 border-l-4 border-solid border-green-950'>
                                                {Object.entries(value).map(([subKey, subValue]) => (
                                                    <div key={subKey} className='mb-1'>
                                                        <strong className="capitalize text-gray-700 block mb-1">{subKey.replace(/([A-Z])/g, ' $1')}:</strong> {subValue}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <div key={key} className='mb-2'>
                                        <strong className="capitalize text-gray-700 block mb-1">
                                            {key.replace(/([A-Z])/g, ' $1')}:
                                        </strong>{' '}
                                        {value}
                                    </div>
                                );
                            })}
                        </div>

                        <h3>Admin Email: {adminEmail}</h3>
                        <Button type="button" onClick={() => setStep(hasExistingAccount ? 3 : 4)}>Go Back</Button>
                        <Button type="button" onClick={onHospitalDetailsSubmit}> Register Hospital </Button>
                    </div>
                )}

                {step === 6 && (
                    <div>
                        <AuthCard>
                            <h1 className="text-3xl text-text-success font-bold mb-4">Registration Request Submitted!</h1>
                            <p>Your hospital registration has been forwarded to the system administrator for approval.</p>
                            <div>
                                <p>Login with your user account to access your dashoard.</p>
                                <br />
                                <Link to="/login"><Button>Go to Login Page</Button></Link>
                            </div>
                        </AuthCard>
                    </div>
                )}
            </div >
        </>
    )
}

export default RegisterHospitalPage
