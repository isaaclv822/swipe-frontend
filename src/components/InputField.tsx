import React from "react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const InputField: React.FC<InputFieldProps> = ({ label, ...inputProps }) => (
  <div style={{ marginBottom: "1em" }}>
    {label && <label style={{ display: "block", marginBottom: "0.3em" }}>{label}</label>}
    <input {...inputProps} />
  </div>
);

export default InputField;
