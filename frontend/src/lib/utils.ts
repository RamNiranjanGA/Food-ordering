export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(date));
}

export function generateBillNumber(): string {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return String(randomPart);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PLACED: 'bg-yellow-500',
    ACCEPTED: 'bg-blue-500',
    PREPARING: 'bg-green-600',
    READY: 'bg-green-500',
    SERVED: 'bg-purple-500',
    PAID: 'bg-emerald-600',
    CANCELLED: 'bg-red-500',
    PENDING: 'bg-yellow-500',
  };
  return colors[status] || 'bg-gray-500';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PLACED: 'Order Placed',
    ACCEPTED: 'Accepted',
    PREPARING: 'Preparing',
    READY: 'Ready to Serve',
    SERVED: 'Served',
    PAID: 'Paid',
    CANCELLED: 'Cancelled',
    PENDING: 'Payment Pending',
  };
  return labels[status] || status;
}

export const ORDER_FLOW: string[] = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'PENDING', 'PAID'];

export const TAX_RATE = 0.0; // No GST/tax
export const HOTEL_NAME = 'Hotel kavitha';
export const HOTEL_ADDRESS = 'No 36, PG Nest, Bus Stop, opp. to Vadavalli, V.N.R.Nagar, Vadavalli, Coimbatore, Tamil Nadu 641041';
export const HOTEL_PHONE = '98430 47471';
export const HOTEL_GST = '29ABCDE1234F1Z5';
export const HOTEL_UPI_ID = 'kavithahotel47471-1@oksbi';

export interface TimingSlot {
  start: string;
  end: string;
  label: string;
}

export const CATEGORY_TIMINGS: Record<string, TimingSlot> = {
  breakfast: { start: '06:30', end: '12:30', label: '6:30 AM - 12:30 PM' },
  lunch: { start: '12:30', end: '17:30', label: '12:30 PM - 5:30 PM' },
  meals: { start: '12:30', end: '17:30', label: '12:30 PM - 5:30 PM' },
  dinner: { start: '17:30', end: '23:30', label: '5:30 PM - 11:30 PM' },
  starters: { start: '12:30', end: '23:30', label: '12:30 PM - 11:30 PM' },
  snacks: { start: '12:30', end: '23:30', label: '12:30 PM - 11:30 PM' },
};

export function getCategoryTimingStatus(categoryName: string, date: Date = new Date()) {
  const name = categoryName.toLowerCase().trim();
  const slot = CATEGORY_TIMINGS[name];
  if (!slot) {
    // Category not in timing map → always available
    return { isOpen: true, label: '', slot: null };
  }

  // Get IST time robustly using toLocaleString with en-GB (24h, no ambiguity)
  const istString = date.toLocaleString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  // istString is like "13:45" or "09:05"
  const parts = istString.split(':');
  let hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  if (hours === 24) hours = 0;

  const currentMinutes = hours * 60 + minutes;

  const [startH, startM] = slot.start.split(':').map(Number);
  const [endH, endM] = slot.end.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  const isOpen = currentMinutes >= startMinutes && currentMinutes < endMinutes;
  return { isOpen, label: slot.label, slot };
}

export function playNotificationSound(type: 'beep' | 'sms' = 'sms') {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (type === 'beep') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.15);
    } else {
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.15, start);
        gain.gain.exponentialRampToValueAtTime(0.01, start + duration - 0.05);
        osc.start(start);
        osc.stop(start + duration);
      };
      playTone(587.33, audioCtx.currentTime, 0.12); // D5
      playTone(880, audioCtx.currentTime + 0.12, 0.22); // A5
    }
  } catch (err) {
    console.error('AudioContext error:', err);
  }
}

export function notifyCustomer(text: string) {
  // 1. Text-to-speech voice notification
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang.includes('en-IN') || v.lang.includes('en-US') || v.lang.startsWith('en'));
      if (englishVoice) utterance.voice = englishVoice;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('Speech synthesis failed:', e);
    }
  }

  // 2. Browser native Notification
  try {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Kavitha Hotel', { body: text, icon: '/favicon.svg' });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('Kavitha Hotel', { body: text, icon: '/favicon.svg' });
          }
        });
      }
    }
  } catch (e) {
    console.error('Native notification failed:', e);
  }

  // 3. Dynamic Visual Toast Notification
  try {
    const toastId = 'kh-customer-toast';
    let container = document.getElementById(toastId);
    if (!container) {
      container = document.createElement('div');
      container.id = toastId;
      container.style.position = 'fixed';
      container.style.top = '20px';
      container.style.left = '50%';
      container.style.transform = 'translateX(-50%)';
      container.style.zIndex = '9999';
      container.style.width = 'calc(100% - 32px)';
      container.style.maxWidth = '380px';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '8px';
      document.body.appendChild(container);
    }

    const toastCard = document.createElement('div');
    toastCard.style.background = 'rgba(239, 68, 68, 0.95)';
    toastCard.style.backdropFilter = 'blur(12px)';
    toastCard.style.border = '1px solid rgba(255, 255, 255, 0.2)';
    toastCard.style.borderRadius = '16px';
    toastCard.style.padding = '14px 16px';
    toastCard.style.boxShadow = '0 10px 25px rgba(239, 68, 68, 0.3)';
    toastCard.style.color = '#ffffff';
    toastCard.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    toastCard.style.fontSize = '13px';
    toastCard.style.fontWeight = '700';
    toastCard.style.display = 'flex';
    toastCard.style.alignItems = 'center';
    toastCard.style.gap = '12px';
    toastCard.style.transition = 'all 0.3s ease';

    const iconWrapper = document.createElement('div');
    iconWrapper.style.width = '32px';
    iconWrapper.style.height = '32px';
    iconWrapper.style.borderRadius = '50%';
    iconWrapper.style.background = 'rgba(255, 255, 255, 0.2)';
    iconWrapper.style.display = 'flex';
    iconWrapper.style.alignItems = 'center';
    iconWrapper.style.justifyContent = 'center';
    iconWrapper.style.flexShrink = '0';
    iconWrapper.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
      </svg>
    `;
    
    const textNode = document.createElement('div');
    textNode.style.flexGrow = '1';
    textNode.innerText = text;

    const closeBtn = document.createElement('button');
    closeBtn.style.background = 'none';
    closeBtn.style.border = 'none';
    closeBtn.style.color = 'rgba(255, 255, 255, 0.6)';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.padding = '4px';
    closeBtn.style.display = 'flex';
    closeBtn.style.alignItems = 'center';
    closeBtn.style.justifyContent = 'center';
    closeBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    `;
    closeBtn.onclick = () => {
      toastCard.style.opacity = '0';
      toastCard.style.transform = 'scale(0.9)';
      setTimeout(() => toastCard.remove(), 300);
    };

    toastCard.appendChild(iconWrapper);
    toastCard.appendChild(textNode);
    toastCard.appendChild(closeBtn);
    container.appendChild(toastCard);

    setTimeout(() => {
      if (toastCard.parentNode) {
        toastCard.style.opacity = '0';
        toastCard.style.transform = 'scale(0.9)';
        setTimeout(() => toastCard.remove(), 300);
      }
    }, 5000);
  } catch (e) {
    console.error('Visual toast insertion failed:', e);
  }
}

