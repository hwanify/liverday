import { useEffect, useState } from 'react';

/** 웹: 홈 화면에 추가(PWA) 상태. 안드로이드 크롬은 한 번 누르기 설치, 아이폰은 방법 안내 */
export type InstallState = { standalone: boolean; platform: 'ios' | 'android' | 'other'; canPrompt: boolean };

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

let deferred: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    notify();
  });
}

function read(): InstallState {
  const nav = navigator as Navigator & { standalone?: boolean };
  const standalone = installed || window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true;
  const ua = navigator.userAgent;
  const platform = /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : 'other';
  return { standalone, platform, canPrompt: !!deferred };
}

export function useInstall(): InstallState {
  const [st, setSt] = useState<InstallState>(read);
  useEffect(() => {
    const l = () => setSt(read());
    listeners.add(l);
    l();
    return () => {
      listeners.delete(l);
    };
  }, []);
  return st;
}

export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const e = deferred;
  await e.prompt();
  const r = await e.userChoice;
  deferred = null;
  notify();
  return r.outcome === 'accepted';
}
