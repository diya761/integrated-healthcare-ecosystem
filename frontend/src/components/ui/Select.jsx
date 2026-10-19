import React from "react";

function Select({ 
  label = "", 
  placeholder = "", 
  options = [], 
  error, 
  disabled = false,
  emptyOption = false,
  emptyLabel = "None", 
  required = false,
  className,
  ...props 
}) {
  return (
    <div className="mb-3 w-full">
      {label && (
        <label className="mb-1.5 block text-md font-semibold text-[#174d49]">
          {label} {required && <span className="text-red-700">*</span>}
        </label>
      )}
      
      <select
        disabled={disabled}
        className={className || `w-full rounded-xl border bg-white px-4 py-3 text-md outline-none transition-all duration-200 ${
          error 
            ? "border-red-300 focus:border-red-400 focus:ring-4 focus:ring-red-50" 
            : "border-[#dce9e6] focus:border-[#1a6a56] focus:ring-4 focus:ring-[#e5f6f1]"
        } ${
          disabled 
            ? "text-gray-400 bg-gray-50 border-gray-100 cursor-not-allowed pointer-events-none" 
            : "text-black"
        }`}
        defaultValue=""
        {...props}
      >
        {placeholder && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}

        {emptyOption && (
          <option value="" disabled hidden>
            {emptyLabel}
          </option>
        )}

        {options.map((option) => {
          const isObject = typeof option === "object" && option !== null;
          const value = isObject ? option.value : option;
          const labelText = isObject ? option.label : option;

          return (
            <option key={value} value={value}>
              {labelText} 
            </option>
          );
        })}
      </select>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default Select;
