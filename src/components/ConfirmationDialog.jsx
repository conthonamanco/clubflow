import { useEffect, useId, useRef } from "react";
import Icon from "./Icon.jsx";
export default function ConfirmationDialog({
  title,
  onClose,
  children,
  actions,
}) {
  const ref = useRef(null),
    titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="dialog"
    >
      <div className="dialog-heading">
        <h2 id={titleId}>{title}</h2>
        <button
          className="icon-button"
          type="button"
          aria-label="Đóng hộp thoại"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="dialog-content">{children}</div>
      <div className="dialog-actions">
        {actions || (
          <button className="button" type="button" onClick={onClose}>
            Đóng
          </button>
        )}
      </div>
    </dialog>
  );
}
