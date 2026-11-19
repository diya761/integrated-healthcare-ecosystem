import React from "react";
import LoginImage from "../../assets/Login.png"

function AuthCard({ description, children }) {
  return (
    <div className="w-full max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_rgba(25,90,80,0.12)] ring-1 ring-emerald-50">
      <div className="grid min-h-[600px] md:grid-cols-2">

        {/* Left panel */}
        <div className="relative hidden overflow-hidden bg-[#eefaf7] md:flex md:flex-col">

          <div className="absolute p-27 -left-20 -top-20 h-52 w-52 rounded-full bg-[#d9f2eb]" />
          <div className="absolute p-10 -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#d5f1e9]" />

          <div className="relative z-10 m-10">
            <h1 className="text-3xl mt-3 font-bold tracking-tight text-[#0a2120]">
              Welcome to MediConnect
            </h1>

            <p className="mt-3 max-w-sm text-base leading-7 text-[#465b59]">
              {description}
            </p>
          </div>

          <div className="relative mt-auto z-0 flex-shrink-0">
              <span className=""><img src={LoginImage} className="object-cover w-full mb-0"/></span>
          </div>
        </div>

        {/* Right form */}
        <div className="flex flex-col justify-center sm:p-10">
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthCard;