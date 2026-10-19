import React, { useEffect, useState } from 'react';
import { useGetHospitalDepartmentsQuery } from '../../services/hospitalApi';
import { useSelector } from 'react-redux';
import { useActivateDepartmentMutation, useAddDepartmentMutation, useDeactivateDepartmentMutation, useEditDeptMutation } from '../../services/departmentApi';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createDeptSchema } from '../../schemas/requestSchema';
import InputBox from '../ui/InputBox';
import Button from '../ui/Button';
import { MdDelete } from 'react-icons/md';
import { IoMdAdd } from "react-icons/io";
import ViewDepartmentDoctors from './ViewDepartmentDoctors';
import { RiPencilFill } from 'react-icons/ri';
import PaginationButtons from '../ui/PaginationButtons';
import { FaBuilding, FaCheckCircle } from 'react-icons/fa';
import { FaCircleMinus } from 'react-icons/fa6';
import StatCard from '../ui/StatCard';

function Department() {
  const [showAddForm, setShowAddForm] = useState(false);
  const { user } = useSelector(state => state.auth);
  const [selectedDept, setSelectedDept] = useState(null);
  const [viewDoctorDetails, setViewDoctorDetails] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [currentTab, setTab] = useState(1);

  const ifHospitalAdmin = user?.hospitalRoles
    ? Object.values(user.hospitalRoles).flat().includes("ROLE_HOSPITAL_ADMIN")
    : false;

  const hospitalId = ifHospitalAdmin && Object.keys(user.hospitalRoles).find(
    key => user.hospitalRoles[key].includes("ROLE_HOSPITAL_ADMIN")
  );

  const {
    data: depts,
    isLoading: deptLoading,
    isError: isDeptFetchError,
    error: deptFetchError
  } = useGetHospitalDepartmentsQuery(hospitalId, { skip: !hospitalId });

  const [addDept, { isLoading: addingDept }] = useAddDepartmentMutation();
  const [deactivate, { isLoading: deactivatingDept }] = useDeactivateDepartmentMutation();
  const [activate, { isLoading: activatingDept }] = useActivateDepartmentMutation();
  const [editingDept, { isLoading: editingDeptLoading }] = useEditDeptMutation();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  const currentDepts = depts?.slice(indexOfFirstRecord, indexOfLastRecord) || [];
  const totalPages = depts ? Math.ceil(depts.length / recordsPerPage) : 0;

  const { register, handleSubmit, resetField, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(createDeptSchema),
    defaultValues: { name: "" }
  });

  const statCards = [
    {
      name: 'Total Departments',
      value: depts?.length ?? 0,
      icon: FaBuilding,
      color: 'text-slate-700 bg-slate-100 border-slate-200',
      cardStyle: 'bg-white border-slate-200 hover:border-slate-300',
      tab: 1
    },
    {
      name: 'Active Departments',
      value: depts?.filter(ph => ph.active).length ?? 0,
      icon: FaCheckCircle,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      cardStyle: 'bg-white border-slate-200 hover:border-emerald-300',
      tab: 2
    },
    {
      name: 'Deactivated Departments',
      value: depts?.filter(ph => !ph.active).length ?? 0,
      icon: FaCircleMinus,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      cardStyle: 'bg-white border-slate-200 hover:border-rose-300',
      tab: 3
    },
  ];


  const onSubmit = async (data) => {
    if (!hospitalId) {

    }
    try {
      if (editDept) {
        const payload = { ...data, deptId: editDept };
        console.log(payload)

        await editingDept(payload).unwrap();

        setEditDept(null);
      } else {
        const payload = { ...data, hospitalId: hospitalId };
        console.log(payload)

        await addDept(payload).unwrap();
      }
      resetField("name");
      setShowAddForm(false);
      setEditDept(null);
      setViewDoctorDetails(false);
    } catch (err) {
      console.error("Failed to add department:", err);
    }
  };

  const handleDeactivate = async (deptId) => {
    try {
      await deactivate(deptId).unwrap();
    } catch (err) {
      console.error("Failed to deactivate department:", err);
    }
  };

  const handleActivate = async (deptId) => {
    try {

      const res = await activate(deptId).unwrap();

      console.log(res);

    } catch (err) {
      console.error("Failed to activate department:", err);
    }
  }


  const handleStaffDetails = (dept) => {
    setSelectedDept(dept);
    setViewDoctorDetails(true);
  }

  const onClose = () => {
    setShowAddForm(false);
    setEditDept(null);
    setViewDoctorDetails(false);
  }

  useEffect(() => {
    if (editDept) {
      const departmentToEdit = depts?.find(d => d.deptId === editDept);
      if (departmentToEdit) {
        setValue("name", departmentToEdit.deptName);
      }
    } else {
      setValue("name", "");
    }
  }, [editDept, depts, setValue]);

  return (
    <div className='w-full min-h-[50vh] flex items-top justify-center py-4'>
      <div className='w-full max-w-8xl mx-4 bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12 text-left'>

        {/* Header */}
        <div className="border-b border-slate-100 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl md:text-3xl font-bold text-[#174d49]"> Departments </h2>
            <p className="mt-2 text-lg text-[#36615b]">
              List of all departments belonging to the hospital you manage.
            </p>
          </div>
          <div>
            <Button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="rounded-xl px-6 py-2.5 text-md font-medium shadow-sm bg-[#174d49] text-white transition-all hover:opacity-90"
            >
              {showAddForm ? 'View List' : <span><IoMdAdd className='inline' /> Add Department</span>}
            </Button>
          </div>
        </div>

        {/* Dept Add Form */}
        {(showAddForm || editDept != null) ? (
          <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100 transition-all">
            <h3 className="text-xl font-bold text-[#174d49] mb-4">Create New Department</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="w-full">
                <InputBox
                  label='Department Name'
                  placeholder='Enter a name for department'
                  type='text'
                  required={true}
                  error={errors.name?.message}
                  {...register("name")}
                />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3 scroll-auto">
                <Button
                  type='button'
                  onClick={onClose}
                  className="rounded-xl px-6 py-2.5 text-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </Button>
                <Button
                  type='submit'
                  disabled={isSubmitting || addingDept}
                  className="rounded-xl px-8 py-2.5 text-md font-medium shadow-md transition-all hover:opacity-90 bg-[#174d49] text-white"
                >
                  {isSubmitting || addingDept ? 'Creating...' : 'Save Department'}
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <div className="px-4 bg-white rounded-b-none py-5 rounded-md shadow-sm">
              <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {statCards.map((card, index) => (
                        <StatCard
                            key={index}
                            title={card.name}
                            value={card.value}
                            icon={card.icon}
                            color={card.color}
                            tab={card.tab}
                            setTab={setTab}
                            cardStyle={card.cardStyle}
                        />
                    ))}
                </div>
            </div>

            {/* Loading and Error States */}
            {deptLoading && <p className="text-[#7a9692] text-center py-4">Loading departments...</p>}
            {isDeptFetchError && (
              <p className="text-red-500 text-center py-8">
                Error loading departments: {deptFetchError?.data?.message || 'Something went wrong.'}
              </p>
            )}

            {/* Departments List Grid */}
            {!deptLoading && !isDeptFetchError && depts && (
              <div className="overflow-hidden border border-slate-100 rounded-xlsm:justify-end gap-1 overflow-x-auto whitespace-nowrap scrollbar-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-5 py-2 md:px-10 md:py-4 text-left text-sm font-semibold uppercase tracking-wider text-[#174d49]">Department Name</th>
                      <th className="px-5 py-2 md:px-10 md:py-4 text-left text-sm font-semibold uppercase tracking-wider text-[#174d49]">Status</th>
                      <th className="px-5 py-2 md:px-10 md:py-4 text-right text-sm font-semibold uppercase tracking-wider text-[#174d49]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">

                    {depts.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="px-6 py-10 text-center text-md text-[#7a9692]">
                          No departments found. Click "Add Department" to create one.
                        </td>
                      </tr>
                    ) : (
                      currentDepts?.filter(dept => (currentTab === 2) ? dept.active : (currentTab === 3 ? !dept.active : dept))
                        .map((dept) => (
                          <tr key={dept.deptId} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-md font-medium text-slate-800">
                              {dept.deptName}
                            </td>
                            <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-md">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${dept.active !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                {dept.active !== false ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-right text-md font-medium">
                              {dept.active !== false ? (
                                <div className='flex flex-wrap justify-end items-center gap-3'>
                                  <button
                                    className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                                    onClick={() => handleStaffDetails(dept)}
                                  >
                                    Staff Details
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditDept(dept.deptId)}
                                    disabled={editDept != null}
                                    className="cursor-pointer text-slate-400 hover:text-rose-600 transition-colors rounded-lg pl-1 hover:bg-rose-50 inline-flex items-center justify-center"
                                  >
                                    <RiPencilFill size={20} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeactivate(dept.deptId)}
                                    disabled={deactivatingDept}
                                    className="cursor-pointer text-slate-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50 inline-flex items-center justify-center"
                                    title="Deactivate Department"
                                  >
                                    <MdDelete size={20} />
                                  </button>
                                </div>
                              ) :
                                <div className='flex flex-wrap justify-end items-center gap-3'>

                                  <button
                                    className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                                    onClick={() => handleActivate(dept.deptId)}
                                  >
                                    Activate
                                  </button>
                                </div>}

                            </td>
                          </tr>
                        )
                        )
                    )}
                  </tbody>
                </table>

                {!deptLoading && !isDeptFetchError && totalPages > 1 && (
                  <PaginationButtons currentPage={currentPage} setCurrentPage={setCurrentPage} totalPages={totalPages} />
                )}

              </div>
            )}
          </div>
        )}

      </div>
      {viewDoctorDetails && selectedDept && <ViewDepartmentDoctors dept={selectedDept} onClose={onClose} />}
    </div>
  );
}


export default Department;
