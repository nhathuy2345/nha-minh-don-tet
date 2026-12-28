import { useCallback, useEffect, useRef } from 'react';
import { playChiuBum } from '@/lib/firework-audio';
import { useFireworkShow } from './useFireworkShow';

export function useLiveCanvas(active: boolean, isMuted: boolean) {
  const lastAutoSoundAtRef = useRef(0);
  const muted = useRef(isMuted);
  useEffect(() => {
    muted.current = !active || isMuted;
    return () => { muted.current = true; };
  }, [active, isMuted]);

  const playAuto = useCallback(() => {
    if (muted.current || Date.now() - lastAutoSoundAtRef.current < 3500) return;
    lastAutoSoundAtRef.current = Date.now();
    playChiuBum(true);
  }, []);
  const { canvasRef, launch } = useFireworkShow(active, 'live', playAuto);
  const triggerExtraBurst = () => {
    launch();
    lastAutoSoundAtRef.current = Date.now();
    playChiuBum(!muted.current);
  };
  return { canvasRef, lastAutoSoundAtRef, triggerExtraBurst };
}
