import { useMemo } from "react";
import { Link } from "react-router-dom";
import { BsArrowRight, BsCapsulePill } from "react-icons/bs";
import { FaPrescriptionBottleMedical } from "react-icons/fa6";
import { FiPackage } from "react-icons/fi";
import { GoAlertFill } from "react-icons/go";
import { useViewAllMedicinesQuery } from "../../services/medicineApi";

function MedicineHeadDashboard() {
  const {
    data: medicinesData,
    isLoading,
    isError,
    refetch,
  } = useViewAllMedicinesQuery();

  const medicines = useMemo(
    () =>
      Array.isArray(medicinesData)
        ? medicinesData
        : medicinesData?.medicines || [],
    [medicinesData]
  );

  const stats = useMemo(() => {
    const total = medicines.length;
    const rxRequired = medicines.filter((m) => m.requiresPrescription).length;
    const otcCount = total - rxRequired;

    const dosageMap = new Map();
    const manufacturerSet = new Set();
    let incompleteCount = 0;

    for (const med of medicines) {
      if (med.dosageForm) {
        dosageMap.set(med.dosageForm, (dosageMap.get(med.dosageForm) || 0) + 1);
      }
      if (med.manufacturer?.trim()) {
        manufacturerSet.add(med.manufacturer.trim());
      }
      if (!med.brandName?.trim() || !med.manufacturer?.trim() || !med.strength?.trim()) {
        incompleteCount += 1;
      }
    }

    const topDosageForms = [...dosageMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const recentMedicines = [...medicines].slice(-4).reverse();

    return {
      total,
      rxRequired,
      otcCount,
      dosageFormCount: dosageMap.size,
      manufacturerCount: manufacturerSet.size,
      incompleteCount,
      topDosageForms,
      recentMedicines,
    };
  }, [medicines]);

  if (isLoading) {
    return (
      <div className="space-y-4 px-6">
        <div className="h-28 animate-pulse rounded-2xl border border-slate-100 bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-100 bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="px-6">
        <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center">
          <GoAlertFill className="mx-auto text-2xl text-rose-600" />
          <p className="mt-2 text-sm font-semibold text-slate-900">
            Unable to load medicine catalogue overview
          </p>
          <button
            type="button"
            onClick={refetch}
            className="mt-3 rounded-xl bg-[#174d49] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123d39]"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#174d49]">
            Medicine Formulary Overview
          </h2>
          <p className="text-sm mt-1 text-slate-500">
            Catalogue coverage, prescription rules, and quick formulary actions
          </p>
        </div>

        <Link
          to="/manage-medicine"
          className="inline-flex items-center gap-2 rounded-xl bg-[#174d49] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#123d3b]"
        >
          Manage Medicines
          <BsArrowRight size={15} />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Total Medicines
            </span>
            <span className="rounded-lg bg-[#e8f2ef] p-2 text-[#174d49]">
              <BsCapsulePill size={16} />
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats.total}</p>
          <p className="mt-1 text-sm text-slate-500">
            Across {stats.dosageFormCount} dosage forms · {stats.manufacturerCount}{" "}
            manufacturers
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Prescription Required
            </span>
            <span className="rounded-lg bg-amber-50 p-2 text-amber-700">
              <FaPrescriptionBottleMedical size={16} />
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.rxRequired}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {stats.otcCount} Non-Prescription / OTC items
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Metadata Check
            </span>
            <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
              <FiPackage size={16} />
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.incompleteCount}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Entries missing brand, strength, or manufacturer
          </p>
        </div>
      </div>

      {/* Bottom Split: Dosage Form Distribution + Recent Catalogue Items */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-md font-bold uppercase tracking-wider text-slate-600">
              Top Dosage Forms
            </h3>
            <Link
              to="/manage-medicine"
              className="text-sm font-semibold text-[#174d49] hover:underline"
            >
              Full catalogue
            </Link>
          </div>

          {stats.topDosageForms.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No dosage form data available yet.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.topDosageForms.map(([form, count]) => {
                const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={form}>
                    <div className="flex justify-between text-md">
                      <span className="font-medium text-slate-800">{form}</span>
                      <span className="text-slate-500">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#174d49]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-md font-bold uppercase tracking-wider text-slate-600">
              Recent Catalogue Entries
            </h3>
            <Link
              to="/manage-medicine"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#174d49] hover:underline"
            >
              Manage all <BsArrowRight size={12} />
            </Link>
          </div>

          {stats.recentMedicines.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No medicines added yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentMedicines.map((med) => (
                <div
                  key={med.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {med.genericName}
                    </p>
                    <p className="truncate text-sm text-slate-500">
                      {[med.brandName, med.strength, med.dosageForm]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      med.requiresPrescription
                        ? "bg-amber-50 text-amber-800"
                        : "bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    {med.requiresPrescription ? "Rx" : "OTC"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MedicineHeadDashboard;