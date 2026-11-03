"use client";


interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
}

export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
}: DeleteConfirmModalProps) => {
  if (!isOpen) return null;

return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      {/* 縮小寬度至 max-w-xs、內距改為 p-5、圓角從 rounded-3xl 微調至 rounded-2xl 以維持比例 */}
      <div className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-xl border border-amber-100 animate-in zoom-in-95 duration-200 flex flex-col space-y-3.5">
        
        {/* 標題與說明文字（字體微調縮小） */}
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-serif text-base font-bold text-text">
            {title}
          </h3>
 
        </div>

        {/* 縮小版按鈕群組 */}
        <div className="flex items-center justify-end space-x-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            取消
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
          >
            確認刪除
          </button>
        </div>

      </div>
    </div>
  );
};