import { useId } from "react";
export function Field({
  label,
  id,
  error,
  hint,
  children,
  className = "",
  ...props
}) {
  const generated = useId();
  const inputId = id || generated;
  const described =
    [error ? `${inputId}-error` : "", hint ? `${inputId}-hint` : ""]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={inputId}>{label}</label>
      {children ? (
        children(inputId, described)
      ) : (
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          {...props}
        />
      )}
      {hint && (
        <p className="field-hint" id={`${inputId}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-error" id={`${inputId}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
export function ErrorSummary({ errors }) {
  if (!errors.length) return null;
  return (
    <div className="alert alert-danger" role="alert">
      <strong>Cần kiểm tra lại thông tin</strong>
      <ul>
        {errors.map((e, i) => (
          <li key={`${e.field}-${i}`}>{e.message || e}</li>
        ))}
      </ul>
    </div>
  );
}
export function PageHeading({ step, title, description, children }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">
          KHÔNG GIAN TUYỂN THÀNH VIÊN <span>/ {step}</span>
        </p>
        <h1 tabIndex="-1" id="page-title">
          {title}
        </h1>
        <p className="page-description">{description}</p>
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  );
}
