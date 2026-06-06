import Modal from './Modal';

interface Props {
  open: boolean;
  title: string;
  message: string;
  onConfirm(): void;
  onCancel(): void;
  danger?: boolean;
  icon?: string;
}

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, danger = true, icon = '🗑️' }: Props) {
  return (
    <Modal open={open} onClose={onCancel} title="" size="sm"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel}>Bekor qilish</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {danger ? 'O\'chirish' : 'Tasdiqlash'}
          </button>
        </>
      }
    >
      <div style={{ textAlign: 'center', paddingTop: 4 }}>
        <div className="confirm-icon">{icon}</div>
        <div className="confirm-title">{title}</div>
        <p className="confirm-sub">{message}</p>
      </div>
    </Modal>
  );
}
