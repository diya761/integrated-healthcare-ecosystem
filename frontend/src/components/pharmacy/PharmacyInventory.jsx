
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import {
  useAddInventoryItemMutation,
  useEditInventoryItemMutation,
  useRemoveInventoryItemMutation,
  useViewInventoryQuery,
  useViewPharmacyQuery,
} from "../../services/pharmacyApi";

import { BsBoxSeamFill } from "react-icons/bs";
import { GoAlertFill } from "react-icons/go";
import { FaChartLine } from "react-icons/fa6";
import { RiPencilFill } from "react-icons/ri";
import { MdDelete } from "react-icons/md";
import {
  IoMdAdd,
  IoMdSearch
} from "react-icons/io";
import { FiPackage, FiMapPin, FiCalendar, FiArrowLeft } from "react-icons/fi";
import InventoryItemModal from "./InventoryItemModal";
import { FaStethoscope } from "react-icons/fa";
import { AiFillMedicineBox } from "react-icons/ai";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function SummaryCard({ title, value, description, icon, tone = "teal" }) {
  const tones = {
    teal: "bg-[#e8f2ef] text-[#174d49]",
    red: "bg-red-50 text-red-700",
    green: "bg-green-50 text-green-700",
    blue: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-md font-semibold text-slate-500">{title}</p>
          <h2 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </h2>
          <p className="mt-2 text-sm text-slate-500">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${tones[tone]
            }`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function InventorySkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-36 animate-pulse rounded-2xl bg-slate-100" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-2xl bg-slate-100"
          />
        ))}
      </div>

      <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
    </div>
  );
}


function PharmacyInventory() {
  const { pharmacyId } = useParams();
  const { pathname } = useLocation();

  const {
    data: pharmacy,
    isLoading: pharmacyLoading,
    isError: isPharmacyFetchError,
    refetch: refetchPharmacy,
  } = useViewPharmacyQuery(pharmacyId, { skip: !pharmacyId });

  const {
    data: inventory,
    isLoading: inventoryLoading,
    isError: isInventoryFetchError,
    refetch: refetchInventory,
  } = useViewInventoryQuery(pharmacyId, { skip: !pharmacyId });

  const [addItem, { isLoading: isAdding }] = useAddInventoryItemMutation();
  const [updateItem, { isLoading: isUpdating }] =
    useEditInventoryItemMutation();
  const [deleteItem, { isLoading: isDeleting }] =
    useRemoveInventoryItemMutation();

  const [modalMode, setModalMode] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [stockFilter, setStockFilter] = useState("all");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  const hospitalName = inventory?.hospitalName || "Hospital";
  const pharmacyName =
    pharmacy?.pharmacyName || inventory?.pharmacyName || "Pharmacy";

  const items = inventory?.items || [];

  const lowStockItems = useMemo(
    () =>
      items.filter(
        (item) =>
          Number(item.stockQuantity) <=
          Number(item.restockIndicatorLevel)
      ),
    [items]
  );

  const totalStockUnits = useMemo(
    () =>
      items.reduce(
        (total, item) => total + (Number(item.stockQuantity) || 0),
        0
      ),
    [items]
  );

  const totalValue = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          (Number(item.stockQuantity) || 0) *
          (Number(item.unitPrice) || 0),
        0
      ),
    [items]
  );

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !query ||
        item.medicineName?.toLowerCase().includes(query) ||
        item.shelfLocation?.toLowerCase().includes(query);

      const isLowStock =
        Number(item.stockQuantity) <=
        Number(item.restockIndicatorLevel);

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "low" && isLowStock) ||
        (stockFilter === "healthy" && !isLowStock);

      return matchesSearch && matchesStock;
    });
  }, [items, searchTerm, stockFilter]);

  const closeModal = () => {
    setModalMode(null);
    setSelectedItem(null);
  };

  const handleBack = () => {
    window.history.back();
  };

  const handleModalSubmit = async (payload) => {
    try {
      if (modalMode === "add") {
        const data = {
          pharmacyId: pharmacy.pharmacyId,
          ...payload,
        }
        console.log(`Inventory ${modalMode} payload:`, data);

        await addItem(data).unwrap();
      } else if (modalMode === "edit") {
        const data = {
          itemId: selectedItem.itemId,
          ...payload,
        }
        console.log(`Inventory ${modalMode} payload:`, data);

        await updateItem(data).unwrap();
      } else if (modalMode === "delete") {
        await deleteItem(selectedItem.itemId).unwrap();
      }
      closeModal();


    } catch (error) {
      console.error(error);

    }
  };

  const retryQueries = () => {
    refetchPharmacy();
    refetchInventory();
  };

  if (pharmacyLoading || inventoryLoading) {
    return (
      <div className="min-h-screen bg-white m-3 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <InventorySkeleton />
        </div>
      </div>
    );
  }

  if (isPharmacyFetchError || isInventoryFetchError) {
    return (
      <div className="min-h-screen p-5 sm:p-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-700">
            <GoAlertFill size={24} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Unable to load inventory
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            We couldn't retrieve the pharmacy details or inventory. Please
            try again.
          </p>

          <button
            type="button"
            onClick={retryQueries}
            className="mt-5 rounded-xl bg-[#174d49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123d39]"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen rounded-2xl bg-white m-3 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-4">
        {/* Page heading */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#e8f2ef] px-3 py-1.5 text-sm font-semibold text-[#174d49]">
                <FaStethoscope size={14} className="shrink-0" />
                <span className="truncate">{hospitalName}</span>
              </div>

              {/* Flex row for Back button + Heading */}
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  aria-label="Go back"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE9E6] bg-white text-[#174D49] transition hover:bg-[#E8F3EF]"
                >
                  <FiArrowLeft className="h-5 w-5" />
                </button>
                <h1 className="truncate text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {pharmacyName} Inventory
                </h1>
              </div>

              <p className="mt-1.5 text-base text-slate-500">
                Manage stock, monitor medicine availability, and keep inventory up to date.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalMode("add")}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#174d49] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d39] focus:outline-none focus:ring-4 focus:ring-[#174d49]/20"
            >
              <IoMdAdd size={20} /> Add item
            </button>
          </div>

          <div className="h-1 bg-gradient-to-r from-[#174d49] via-[#4c8a7d] to-[#dce9e6]" />
        </section>


        {/* Summary cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Medicine Types"
            value={items.length.toLocaleString("en-IN")}
            description="Distinct inventory records"
            icon={<BsBoxSeamFill size={20} />}
          />

          <SummaryCard
            title="Low-Stock Alerts"
            value={lowStockItems.length.toLocaleString("en-IN")}
            description={
              lowStockItems.length > 0
                ? "Items that need attention"
                : "All items are above their thresholds"
            }
            icon={<GoAlertFill size={20} />}
            tone={lowStockItems.length > 0 ? "red" : "green"}
          />

          <SummaryCard
            title="Total Stock Units"
            value={totalStockUnits.toLocaleString("en-IN")}
            description="Units across all medicines"
            icon={<FiPackage size={21} />}
            tone="blue"
          />

          <SummaryCard
            title="Inventory Value"
            value={formatCurrency(totalValue)}
            description="Estimated value of current stock"
            icon={<FaChartLine size={20} />}
            tone="amber"
          />
        </section>

        {/* Low stock notice */}
        {lowStockItems.length > 0 && (
          <section className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:items-center">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-700">
              <GoAlertFill size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-md font-bold text-rose-900">
                {lowStockItems.length}{" "}
                {lowStockItems.length === 1 ? "item needs" : "items need"}{" "}
                restocking
              </h2>
              <p className="mt-1 text-sm text-rose-800">
                Some medicines have reached or fallen below their configured
                stock threshold.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStockFilter("low")}
              className="shrink-0 rounded-lg border border-rose-200 bg-white px-3 py-2 text-md font-semibold text-rose-900 transition hover:bg-rose-100"
            >
              Review
            </button>
          </section>
        )}

        {/* Inventory table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:p-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Medicine stock
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredItems.length} of {items.length} inventory records
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <div className="relative min-w-0 flex-1 sm:min-w-70">
                <IoMdSearch
                  size={22}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search medicines or shelves..."
                  aria-label="Search inventory"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-md outline-none transition placeholder:text-slate-400 focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
                />
              </div>

              <select
                value={stockFilter}
                onChange={(event) => setStockFilter(event.target.value)}
                aria-label="Filter stock status"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-md text-slate-700 outline-none focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
              >
                <option value="all">All stock</option>
                <option value="low">Low stock</option>
                <option value="healthy">Stock healthy</option>
              </select>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="px-5 py-16 text-center sm:px-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f2ef] text-[#174d49]">
                <BsBoxSeamFill size={24} />
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                {items.length === 0
                  ? "Your inventory is empty"
                  : "No matching medicines"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                {items.length === 0
                  ? "Add your first medicine to start tracking stock and restocking levels."
                  : "Try another search term or change the stock filter."}
              </p>

              {items.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setModalMode("add")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174d49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123d39]"
                >
                  <IoMdAdd size={18} />
                  Add first medicine
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setStockFilter("all");
                  }}
                  className="mt-4 text-sm font-semibold text-[#174d49] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="bg-slate-50 text-sm font-semibold uppercase tracking-wider text-slate-600">
                    <th className="px-5 py-4">Medicine</th>
                    <th className="px-5 py-4">Shelf location</th>
                    <th className="px-5 py-4 text-right">Stock level</th>
                    <th className="px-5 py-4 text-right">Unit price</th>
                    <th className="px-5 py-4">Last restocked</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item) => {
                    const quantity = Number(item.stockQuantity) || 0;
                    const threshold =
                      Number(item.restockIndicatorLevel) || 0;
                    const isLowStock = quantity <= threshold;

                    return (
                      <tr
                        key={item.itemId}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f2ef] text-[#174d49]">
                              <BsBoxSeamFill size={17} />
                            </div>

                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">
                                {item.medicineName || "Unnamed medicine"}
                              </p>
                              <span
                                className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-sm font-medium ${isLowStock
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-emerald-50 text-emerald-700"
                                  }`}
                              >
                                {isLowStock ? "Low stock" : "In stock"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-2 text-md text-slate-700">
                            <FiMapPin className="shrink-0 text-slate-600" />
                            {item.shelfLocation || "Not assigned"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <p
                            className={`font-bold ${isLowStock
                              ? "text-rose-700"
                              : "text-slate-900"
                              }`}
                          >
                            {quantity.toLocaleString("en-IN")}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Alert at {threshold.toLocaleString("en-IN")}
                          </p>
                          <div className="ml-auto mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${isLowStock ? "bg-rose-500" : "bg-emerald-700"
                                }`}
                              style={{
                                width: `${threshold === 0
                                  ? quantity > 0
                                    ? 100
                                    : 0
                                  : Math.min(
                                    100,
                                    (quantity / threshold) * 100
                                  )
                                  }%`,
                              }}
                            />
                          </div>
                        </td>

                        <td className="px-5 py-4 text-right text-md font-semibold text-slate-800">
                          {formatCurrency(item.unitPrice)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-2 text-md text-slate-600">
                            <FiCalendar className="text-slate-600" />
                            {formatDate(item.lastRestockedDate)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItem(item);
                                setModalMode("edit");
                              }}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-[#c8ded7] hover:bg-[#e8f2ef] hover:text-[#174d49]"
                            >
                              <RiPencilFill size={20} />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItem(item);
                                setModalMode("delete");
                              }}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <MdDelete size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {modalMode && (
        <InventoryItemModal
          mode={modalMode}
          item={selectedItem}
          pharmacyName={pharmacyName}
          onClose={closeModal}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
}

export default PharmacyInventory;