const Modal = ({ title, open, onClose, children, footer }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 modal-backdrop">
      <div className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-300 transition hover:text-white">Close</button>
        </div>
        <div>{children}</div>
        {footer && <div className="mt-6">{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;
