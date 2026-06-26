import { BellRing, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SSEEvent } from '@/types';
import { playNotificationSound } from '@/lib/utils';

interface WaiterAlertsProps {
  lastEvent: SSEEvent | null;
}

export function WaiterAlerts({ lastEvent }: WaiterAlertsProps) {
  const [alerts, setAlerts] = useState<{tableId: string; tableNumber: number; time: Date}[]>([]);

  // Request notifications permission on mount for the waiter
  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!lastEvent) return;

    if (lastEvent.type === 'WAITER_CALL') {
      const data = lastEvent.data as { tableId: string; tableNumber: number };
      
      setAlerts(prev => {
        // Only add if not already calling
        if (!prev.find(a => a.tableId === data.tableId)) {
          // Trigger native browser notification
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              const notification = new Notification('Waiter Call Alert', {
                body: `Table ${data.tableNumber} is calling for assistance!`,
                icon: '/favicon.svg',
                tag: `waiter-call-${data.tableId}`,
                requireInteraction: true
              });
              notification.onclick = () => {
                window.focus();
                notification.close();
              };
            } catch (e) {
              console.error('Failed to trigger native notification:', e);
            }
          }
          return [...prev, { ...data, time: new Date() }];
        }
        return prev;
      });
      playNotificationSound('sms');
    } else if (lastEvent.type === 'WAITER_DISMISS') {
        const data = lastEvent.data as { tableId: string };
        setAlerts(prev => prev.filter(a => a.tableId !== data.tableId));
    }
  }, [lastEvent]);

  const handleDismiss = async (tableId: string) => {
    // Optimistic remove
    setAlerts(prev => prev.filter(a => a.tableId !== tableId));
    
    // API call
    try {
      await fetch(`/api/tables/${tableId}/call-waiter`, { method: 'DELETE' });
    } catch (e) {
      console.error('Failed to dismiss alert', e);
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:top-4 md:left-auto md:right-4 z-50 flex flex-col gap-2 max-w-sm w-auto">
      {alerts.map(alert => (
        <div key={alert.tableId} className="bg-red-500 text-white p-3 md:p-4 rounded-xl shadow-2xl flex items-center justify-between border-l-4 border-red-900 animate-slide-up">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-white/20 rounded-full flex items-center justify-center animate-pulse shrink-0">
              <BellRing size={18} />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm md:text-lg truncate">Table {alert.tableNumber} Calling</div>
              <div className="text-[10px] md:text-xs text-red-100">Needs assistance</div>
            </div>
          </div>
          
          <button 
            onClick={() => handleDismiss(alert.tableId)}
            className="p-2 hover:bg-black/10 rounded-full transition"
          >
            <X size={20} />
          </button>
        </div>
      ))}
    </div>
  );
}
