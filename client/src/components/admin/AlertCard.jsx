const AlertCard = ({ type = "info", message, onClose }) => {
  if (!message) return null;

  const styles = {
    success: "border-green-200 bg-green-50 text-green-700",
    error: "border-red-200 bg-red-50 text-red-700",
    warning: "border-yellow-200 bg-yellow-50 text-yellow-700",
    info: "border-blue-200 bg-blue-50 text-blue-700",
  };

  return (
    <div
      className={`flex items-start justify-between rounded-lg border px-4 py-3 shadow-sm ${styles[type]}`}
    >
      <p className="text-sm font-medium">{message}</p>

      <button
        type="button"
        onClick={onClose}
        className="ml-4 text-sm font-semibold opacity-70 hover:opacity-100"
      >
        ✕
      </button>
    </div>
  );
};

export default AlertCard;