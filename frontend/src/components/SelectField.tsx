import { useEffect, useRef, useState } from "react";

interface SelectFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  options: readonly string[];
  onChange: (name: string, value: string) => void;
  error?: string;
}

export default function SelectField({
  id,
  name,
  label,
  value,
  options,
  onChange,
  error,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function selectOption(option: string) {
    onChange(name, option);
    setOpen(false);
  }

  return (
    <div className="form-group" ref={containerRef}>
      <label htmlFor={id}>{label}</label>
      <div className={`custom-select ${error ? "input-error" : ""} ${open ? "open" : ""}`}>
        <button
          type="button"
          id={id}
          className="custom-select-trigger"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <span>{value}</span>
          <span className="custom-select-arrow">▾</span>
        </button>

        {open && (
          <ul className="custom-select-menu" role="listbox">
            {options.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option === value}
                  className={option === value ? "selected" : ""}
                  onClick={() => selectOption(option)}
                >
                  {option}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
