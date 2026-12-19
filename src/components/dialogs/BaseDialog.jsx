import { useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "../../i18n.js";
import "../../styles/dialog.css";

export function BaseDialog({ open, onClose, title, icon, size = "medium", className = "", children, footer, dismissOnBackdrop = false }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const heading = useId();

  useLayoutEffect(() => {
    if (!open) return;
    const element = ref.current;
    const trigger = document.activeElement;
    element.showModal();
    element.querySelector("[data-initial-focus]")?.focus();
    return () => {
      element.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <dialog ref={ref} className={"map-dialog " + className} data-size={size}
      aria-labelledby={heading}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (dismissOnBackdrop && event.target === ref.current) onClose();
      }}>
      <div className="dialog-panel">
        <div className="dialog-heading">
          {icon && <span aria-hidden="true">{icon}</span>}
          <h2 id={heading}>{title}</h2>
          <button type="button" className="dialog-close" aria-label={t("Close")} onClick={onClose}>×</button>
        </div>
        <div className="dialog-body">{children}</div>
        {footer && <div className="dialog-actions">{footer}</div>}
      </div>
    </dialog>, document.body
  );
}

export function MessageDialog({ message, action, onClose, ...props }) {
  const { t } = useTranslation();
  return (
    <BaseDialog size="small" dismissOnBackdrop {...props} onClose={onClose}
      footer={<button type="button" onClick={onClose}>{action || t("Close")}</button>}>
      <p>{message}</p>
    </BaseDialog>
  );
}
