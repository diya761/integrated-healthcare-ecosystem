import React, { useState } from 'react';
import { IoClose, IoAddOutline } from 'react-icons/io5';
import { MdModeEdit } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";

import AddLabTest from './AddLabTest';
import { useAddLabTestMutation, useEditLabTestMutation, useGetLabTestsQuery, useRemoveLabTestMutation } from '../../services/laboratoryApi';

function ViewLabTests({ lab, onClose }) {
    const [addingTest, setAddingTest] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [activeTest, setActiveTest] = useState(null);

    const { data: tests, isLoading: loadingTests, isError: isTestError, error: testError } = useGetLabTestsQuery(
        lab.labId,
        { skip: !lab.labId }
    );


    const [removeTest, { isLoading: removingTest }] = useRemoveLabTestMutation();

    const handleRemoveTest = async (labTestId) => {
        if (window.confirm("Are you sure you want to delete this test?")) {
            try {
                await removeTest(labTestId).unwrap();
            } catch (error) {
                console.error("Failed to delete test:", error);
            }
        }
    };

    const openEditMode = (test) => {
        setActiveTest(test);
        setEditMode(true);
        setAddingTest(false);
    };

    const openAddMode = () => {
        setActiveTest(null);
        setAddingTest(true);
        setEditMode(false);
    };



    if (testError) console.log(testError);


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="relative w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-8 pt-8 pb-5">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">{lab.labName}</h2>
                        <p className="text-md text-slate-500 mt-1">Manage and view directory of lab tests</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={openAddMode}
                            className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-green-800 hover:bg-green-700 active:bg-green-800 rounded-xl transition-colors shadow-sm shadow-green-100"
                        >
                            <IoAddOutline size={20} />
                            Add Test
                        </button>
                        <button onClick={onClose} className="cursor-pointer rounded-xl p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-600 transition-colors" aria-label="Close">
                            <IoClose size={22} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">

                    {/* Add / Edit Form */}
                    {(addingTest || editMode) && (
                        <div className="mb-6 p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
                            <AddLabTest
                                editDetails={activeTest}
                                editMode={editMode}
                                labId={lab.labId}
                                resetModes={() => { setAddingTest(false); setEditMode(false); }}
                            />
                        </div>
                    )}

                    {/* Loading State */}
                    {loadingTests && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="bg-white border border-slate-100 rounded-xl p-5 space-y-3 animate-pulse">
                                    <div className="h-5 bg-slate-200 rounded w-2/3"></div>
                                    <div className="h-4 bg-slate-100 rounded w-full"></div>
                                    <div className="h-4 bg-slate-100 rounded w-5/6"></div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Error State */}
                    {isTestError && (
                        <div className="text-center py-8 bg-rose-50 border border-rose-100 rounded-xl p-4 text-rose-700 text-sm">
                            Failed to load lab tests. Please try again.
                        </div>
                    )}

                    {!loadingTests && !isTestError && (
                        tests && tests.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {tests.map(test => (
                                    <div
                                        key={test.labTestId}
                                        className="bg-white rounded-xl shadow-sm border border-slate-200/60 p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group"
                                    >
                                        <div>
                                            <div className="flex justify-between items-start mb-2 gap-3">
                                                <h3 className="font-bold text-xl text-slate-900 group-hover:text-green-700 transition-colors">
                                                    {test.name}
                                                </h3>

                                                {/* Action Buttons */}
                                                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => openEditMode(test)}
                                                        className="cursor-pointer p-1 text-slate-900 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors"
                                                        title="Edit Test"
                                                    >
                                                        <MdModeEdit size={20} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleRemoveTest(test.id)}
                                                        disabled={removingTest}
                                                        className="cursor-pointer p-1 text-slate-900 hover:text-red-800 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-50"
                                                        title="Delete Test"
                                                    >
                                                        <RiDeleteBin6Line size={20} />
                                                    </button>
                                                </div>
                                            </div>

                                            {test.description ? (
                                                <p className="text-md text-slate-600 mt-1 leading-relaxed">
                                                    {test.description}
                                                </p>
                                            ) : (
                                                <p className="text-md text-slate-400 italic mt-1">No description provided.</p>
                                            )}
                                        </div>

                                        {test.price && (
                                            <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between items-center text-md text-slate-500">
                                                <span>Price: <strong className="text-slate-700">&#8377;{test.price}</strong></span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* Empty State */
                            <div className="text-center py-12 bg-white border border-dashed border-slate-200 rounded-2xl p-6">
                                <p className="text-slate-600 text-md mb-4">No tests have been added to this directory yet.</p>
                                <button
                                    onClick={openAddMode}
                                    className="cursor-pointer text-md font-semibold text-green-900 hover:text-green-700 inline-flex items-center gap-1"
                                >
                                    Create the first test &rarr;
                                </button>
                            </div>
                        )
                    )}
                </div>

            </div>
        </div>
    );
}

export default ViewLabTests;
