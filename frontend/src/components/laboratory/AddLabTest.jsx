import React from 'react'
import { zodResolver } from '@hookform/resolvers/zod';
import { addLabTestSchema } from '../../schemas/requestSchema';
import { useForm } from 'react-hook-form';
import InputBox from '../ui/InputBox';
import { useAddLabTestMutation, useEditLabTestMutation } from '../../services/laboratoryApi';

function AddLabTest({
    editMode,
    editDetails,
    labId,
    resetModes }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(addLabTestSchema),
        defaultValues: editDetails || {
            name: "",
            description: "",
            price: 0.0
        }
    })


    const [editTest, { isLoading: testEditLoading, isSuccess: testEdited, isError: testEditError }] = useEditLabTestMutation();
    const [addTest, { isLoading: testAddLoading, isSuccess: testAdded, isError: testAddError }] = useAddLabTestMutation();

    const onTestSubmit = async (data) => {

        console.log(data);

        if (editMode) {
            try {
                const payload = { labTestId: editDetails.labTestId, ...data }
                console.log(payload);
                
                const response = await editTest(payload).unwrap();
                console.log("Edit Success:", response);
                resetModes();
            } catch (error) {
                console.error("Edit Failed:", error);
            }
        } else {
            try {
                console.log("Here...........");

                const response = await addTest({ labId: labId, ...data }).unwrap();
                console.log("Add Success:", response);
                resetModes();
            } catch (error) {
                console.error("Add Failed:", error);
            }
        }
    };

    const onInvalid = (data) => {console.log(data);
    }

    return (
        <>
                    {console.log(editDetails)
    }
            <form onSubmit={handleSubmit(onTestSubmit, onInvalid)}>

                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-bold text-slate-800">{editMode ? 'Edit Lab Test' : 'Create New Lab Test'}</h3>
                    <div className='flex flex-wrap gap-2 mb-2'>
                        <button
                            onClick={resetModes}
                            className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                        >
                            Cancel
                        </button>

                        {editMode ? (
                            <button
                                type='submit'
                                disabled={isSubmitting}
                                className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Saving...' : 'Save'}
                            </button>
                        ) : (
                            <button
                                type='submit'
                                disabled={isSubmitting}
                                className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit'}
                            </button>
                        )}

                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-x-3 mt-0 border-t-1 border-gray-300 pt-4">

                    <InputBox
                        label='Name'
                        required={true}
                        placeholder='Enter test name'
                        error={errors.name?.message}
                        {...register("name")}
                    />

                    <InputBox
                        label='Price'
                        required={true}
                        placeholder="Enter test's price"
                        error={errors.price?.message}
                        {...register("price", { valueAsNumber: true })}
                    />
                </div>

                <label htmlFor='description' className='mb-1.5 block text-md font-semibold text-gray-700'>
                    Description
                </label>
                <textarea
                    rows={2}
                    required
                    placeholder='Enter description for test'
                    className='w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-emerald-700 transition-colors placeholder:text-gray-400'
                    error={errors.description?.message}
                    {...register("description")}
                />

            </form>
        </>
    )
}

export default AddLabTest