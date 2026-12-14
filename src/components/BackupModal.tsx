import React, { useState } from "react";
import { Download, Trash2, X } from "lucide-react";

interface BackupModalProps {
  isOpen: boolean;
  entryCount: number;
  prayerCount: number;
  onClose: () => void;
  onExportJson: () => void;
  onExportText: () => void;
  onClearAll: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  entryCount,
  prayerCount,
  onClose,
  onExportJson,
  onExportText,
  onClearAll,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#EBE5D8]/15 bg-[#121620] p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#EBE5D8]/10 pb-4">
          <div>
            <h2 id="backup-modal-title" className="font-sacred text-xl text-[#F3EBD8]">
              本機隱私儲存與紀錄備份
            </h2>
            <p className="text-xs text-[#9E978B] mt-1">
              所有反思與祈禱紀錄僅保存在此裝置瀏覽器內，絕不上傳雲端帳號。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            aria-label="關閉視窗"
            className="p-2 rounded-lg text-[#9E978B] hover:text-[#EBE5D8] hover:bg-[#EBE5D8]/8 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-sm text-[#EBE5D8]/85 flex items-center gap-3 tabular-nums">
          <span>已保存反思：{entryCount} 篇</span>
          <span aria-hidden="true" className="text-[#9E978B]">·</span>
          <span>串經祈禱紀錄：{prayerCount} 次</span>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onExportText}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-[#EBE5D8]/15 bg-[#171C28] hover:border-[#D9A74A]/50 text-sm text-[#EBE5D8] transition-colors"
          >
            <span>匯出為純文字靈修手札（.txt）</span>
            <Download className="w-4 h-4 text-[#D9A74A]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-[#EBE5D8]/15 bg-[#171C28] hover:border-[#D9A74A]/50 text-sm text-[#EBE5D8] transition-colors"
          >
            <span>匯出完整結構備份（.json）</span>
            <Download className="w-4 h-4 text-[#D9A74A]" aria-hidden="true" />
          </button>
        </div>

        <div className="border-t border-[#EBE5D8]/10 pt-5">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 text-xs text-[#C96868] hover:text-[#E28585] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>清除此裝置上的所有靈修紀錄</span>
            </button>
          ) : (
            <div className="rounded-lg border border-[#C96868]/35 bg-[#C96868]/10 p-4 space-y-3">
              <p className="text-xs text-[#F3D4D4] leading-relaxed">
                確定要清除全部本機紀錄嗎？此動作無法復原，建議先點擊上方匯出備份。
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#C96868] text-xs font-medium text-white hover:bg-[#B85757] transition-colors"
                >
                  確認清除全部資料
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3.5 py-2 rounded-lg border border-[#EBE5D8]/15 text-xs text-[#EBE5D8] hover:bg-[#EBE5D8]/8 transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
