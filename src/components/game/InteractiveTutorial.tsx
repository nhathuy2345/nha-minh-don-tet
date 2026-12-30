'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useEffect, useRef, useState } from 'react';
import { TET_QUOTES } from '@/data/tetContent';

interface InteractiveTutorialProps {
  onComplete: () => void;
}

const STEPS = [
  {
    title: 'Bước 1: Chọn không gian & chủ đề Tết',
    body: 'Bạn có thể chọn Nhà Quê, Nhà Phố hoặc Nhà Gỗ và thay đổi thẻ chủ đề Tết theo sở thích.',
  },
  {
    title: 'Bước 2: Chuẩn bị Tết cùng gia đình',
    body: 'Thực hiện chuỗi nhiệm vụ Rước Ông Công, dọn nhà, gói bánh, bày mâm ngũ quả và mời người thân hợp tác.',
  },
  {
    title: 'Bước 3: Gửi lời chúc & lưu Nhật ký Tết',
    body: 'Mỗi lời chúc và hoạt động đều tăng độ Ấm áp, mở khóa câu chuyện gia đình và lưu vào Nhật ký Tết.',
  },
];

export default function InteractiveTutorial({ onComplete }: InteractiveTutorialProps) {
  const [step, setStep] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const finish = () => {
    dialogRef.current?.close();
    onComplete();
  };

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-x-0 bottom-4 mx-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-2xl backdrop:bg-black/45 sm:inset-y-0 sm:m-auto"
      aria-label="Hướng dẫn tương tác"
      onCancel={(event) => { event.preventDefault(); finish(); }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') setStep((s) => Math.min(STEPS.length - 1, s + 1));
        if (event.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
      }}
    >
      <div className="flex items-center justify-between text-xs font-bold text-red-700">
        <span>Hướng dẫn ({step + 1}/{STEPS.length})</span>
        <button onClick={finish} className="text-amber-800 hover:underline">
          Bỏ qua (Esc)
        </button>
      </div>
      <h3 className="mt-2 text-base font-extrabold text-red-900">{current.title}</h3>
      <p className="mt-1.5 text-sm text-amber-900">{current.body}</p>
      <p className="mt-3 rounded-xl bg-amber-100/80 px-3 py-2 text-xs italic text-amber-900">
        “{TET_QUOTES[step % TET_QUOTES.length]}”
      </p>
      <div className="mt-4 flex justify-between gap-2">
        <button
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold disabled:opacity-40"
        >
          <GameIcon name="back" label="Quay lại" /> Trước
        </button>
        {isLast ? (
          <button
            onClick={finish}
            className="rounded-xl bg-red-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-800"
          >
            Bắt đầu đón Tết <GameIcon name="lixi" />
          </button>
        ) : (
          <button
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            className="rounded-xl bg-red-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-800"
          >
            Tiếp theo <GameIcon name="next" />
          </button>
        )}
      </div>
    </dialog>
  );
}
