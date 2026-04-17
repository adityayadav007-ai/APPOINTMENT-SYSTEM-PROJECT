const ToastMessage = ({ toast }) => {
  if (!toast) return null;

  const tone = toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-accent text-white';

  return (
    <div className={`fixed right-6 top-6 z-50 w-full max-w-sm rounded-3xl p-4 shadow-2xl shadow-black/40 ${tone}`}>
      <p>{toast.message}</p>
    </div>
  );
};

export default ToastMessage;
