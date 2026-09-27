interface ConfirmDialogProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({ message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 border border-gray-100 dark:border-gray-700">
        <p className="text-gray-800 dark:text-gray-100 font-semibold text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 rounded-full border-2 border-gray-200 dark:border-gray-600 py-2.5 font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
            Batal
          </button>
          <button onClick={onConfirm} className="flex-1 rounded-full bg-red-500 py-2.5 font-bold text-white hover:bg-red-600 transition">
            Ya
          </button>
        </div>
      </div>
    </div>
  );
}