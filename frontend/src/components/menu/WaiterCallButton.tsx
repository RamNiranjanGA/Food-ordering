import { useState } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';

interface Props {
  tableId: string; // The slug like 'table-1'
  className?: string;
}

export function WaiterCallButton({ tableId, className = '' }: Props) {
  const [calling, setCalling] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleCall = async () => {
    if (calling || success) return;
    
    setCalling(true);
    try {
      const res = await fetch(`/api/tables/${tableId}/call-waiter`, { method: 'POST' });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 5000); // Reset after 5s
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCalling(false);
    }
  };

  return (
    <button 
      onClick={handleCall}
      disabled={calling || success}
      className={`flex items-center justify-center gap-1.5 py-1.5 px-3.5 rounded-xl shadow-sm transition-all font-extrabold text-[11px] border active:scale-95 ${
        success 
          ? 'bg-green-600 border-green-600 text-white animate-bounce' 
          : 'bg-white hover:bg-red-50 text-red-600 border-red-200 hover:border-red-300'
      } ${className}`}
      aria-label="Call Waiter"
    >
      {success ? (
        <>
          <CheckCircle2 size={13} />
          <span>Summoned!</span>
        </>
      ) : (
        <>
          <Bell size={13} className={calling ? 'animate-pulse' : ''} />
          <span>{calling ? 'Calling...' : 'Call Waiter'}</span>
        </>
      )}
    </button>
  );
}
