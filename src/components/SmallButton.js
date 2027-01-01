import React from "react";
import { buttonClass } from "./buttonStyles";

export default function SmallButton({ primary, ...props }) {
  return (
    <button
      type="button"
      className={buttonClass(primary ? "primary" : "secondary", "small")}
      {...props}
    />
  );
}
