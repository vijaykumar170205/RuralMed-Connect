import React from 'react';
import { useSocket } from '../context/SocketContext';
import { WifiOff, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const AlertBanner = () => {
  const { isOnline, liveAlert, clearLiveAlert } = useSocket();
  const { t } = useTranslation();

  return (
    <>
      {/* Offline Connectivity Warning Banner */}
      {!isOnline && (
        <div className="bg-[#FEF6E8] border-b border-[#F5A623] text-[#B87408] px-4 py-2 text-xs font-medium flex items-center justify-between sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <WifiOff className="w-4 h-4 text-[#F5A623] flex-shrink-0 animate-pulse" />
            <span>
              <strong>{t('common.offlineNotice')}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Floating Socket.IO Toast Notification */}
      {liveAlert && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white border border-[#9C8FC7] rounded-xl shadow-dropdown p-4 transition-all animate-bounce-short">
          <div className="flex items-start justify-between gap-3">
            <div className="mt-0.5">
              {liveAlert.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-[#2E9E6B]" />
              ) : liveAlert.type === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-[#F5A623]" />
              ) : (
                <Info className="w-5 h-5 text-[#5B4B8A]" />
              )}
            </div>
            <div className="flex-1 text-sm">
              <h4 className="font-semibold text-[#24203A]">{liveAlert.title}</h4>
              <p className="text-xs text-[#6B657F] mt-1">{liveAlert.message}</p>
            </div>
            <button
              onClick={clearLiveAlert}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AlertBanner;
