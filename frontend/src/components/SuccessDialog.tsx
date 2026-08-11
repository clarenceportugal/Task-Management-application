interface SuccessDialogProps {
  title: string;
  message: React.ReactNode;
  onClose: () => void;
}

export default function SuccessDialog({
  title,
  message,
  onClose,
}: SuccessDialogProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-icon confirm-icon-success">✓</div>
        <h2>{title}</h2>
        <div className="confirm-message">{message}</div>
        <div className="form-actions">
          <button className="btn btn-primary" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
