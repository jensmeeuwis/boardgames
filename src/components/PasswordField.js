import React, { useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { inputClass } from "./Field";

// Wachtwoordveld met een oogje om te zien wat je typt
export default function PasswordField({ id, label, ...props }) {
  const [visible, setVisible] = useState(false);
  const toggleLabel = visible ? "Verberg wachtwoord" : "Toon wachtwoord";

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-200">
        {label}
      </label>
      <div className="relative">
        {/* Edge heeft een eigen oogje, dat verbergen we */}
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
          className={`${inputClass} !pr-12 [&::-ms-reveal]:hidden`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={toggleLabel}
          title={toggleLabel}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-xl text-gray-300 transition hover:text-white"
        >
          {visible ? <IoEyeOffOutline /> : <IoEyeOutline />}
        </button>
      </div>
    </div>
  );
}
