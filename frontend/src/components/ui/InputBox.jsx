import React from "react";

function InputBox({
  label = "",
  placeholder = "",
  type = "text",
  error,
  required = false,
  readOnly = false,
  className,
  ...props
}) {

  const isMuted = readOnly || props.disabled;

  return (
    <div className="mb-3 w-full">
      <label className="mb-1.5 block text-md font-semibold text-[#174d49]">
        {label} {required && <span className="text-red-700">*</span>}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        readOnly={readOnly}
        className= {className || `
          w-full rounded-xl border
          bg-white px-4 py-3
          text-md 
          outline-none
          transition-all duration-200
          placeholder:text-[#a2b7b5]
          ${
            error
              ? "border-red-300 focus:border-red-400 focus:ring-4 focus:ring-red-50"
              : "border-[#dce9e6] focus:border-[#1a6a56] focus:ring-4 focus:ring-[#e5f6f1]"
          }
          ${
            isMuted 
              ? "text-gray-400 bg-gray-50 border-gray-100 cursor-not-allowed pointer-events-none" 
              : "text-black"
          }
        `}
        {...props}
      />

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default InputBox;
