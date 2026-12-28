'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useFireworkShow } from '@/hooks/useFireworkShow';
import { useEffect, useState } from 'react';
import styles from '@/app/landing.module.css';
import { playChiuBum, stopAllFireworkSounds } from '@/lib/firework-audio';

export default function FireworkShowcase() {
  const { canvasRef, launch } = useFireworkShow(true, 'preview');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [burstCount, setBurstCount] = useState(0);

  useEffect(() => {
    if (soundEnabled) return stopAllFireworkSounds;
  }, [soundEnabled]);

  const launchFirework = (x?: number, y?: number) => {
    const pair = x === undefined;
    launch(x, y, pair);
    playChiuBum(soundEnabled);
    setBurstCount(count => count + (pair ? 2 : 1));
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    launchFirework((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  };

  return (
    <section className={styles.fireworkSection} id="events" aria-labelledby="firework-title">
      <div className={styles.fireworkCard}>
        <div className={styles.fireworkInfo}>
          <p className={styles.eyebrow}>Điểm nhấn Sự kiện Tết 2027</p>
          <h2 id="firework-title">Bắn pháo hoa như thế nào?</h2>
          <p className={styles.fireworkLead}>
            Khoảnh khắc giao thừa rực rỡ nhất trong <strong>Đón Tết Nhà Mình</strong> là khi cả gia đình cùng
            ngắm pháo hoa bung nở trên mái nhà thân quen.
          </p>

          <ul className={styles.fireworkSteps}>
            <li>
              <strong>Cách kích hoạt dễ dàng:</strong> Hoàn thành mốc nhiệm vụ giao thừa, mở khóa pháo trong kho vật
              phẩm, hoặc bấm nút / chạm trực tiếp lên bầu trời trong game để bắn bất kỳ lúc nào.
            </li>
            <li>
              <strong>Hiệu ứng & âm thanh sống động:</strong> Pháo hoa tầm cao nhiều sắc màu (vàng kim, đỏ đào, ánh
              mai), chùm sáng tỏa tròn kèm tiếng nổ vui tai — có thể bật/tắt tiếng linh hoạt.
            </li>
          </ul>

          <div className={styles.fireworkActions}>
            <button
              type="button"
              className={styles.fireworkTestBtn}
              onClick={() => launchFirework()}
            >
              <GameIcon name="firework" /> Bắn thử pháo hoa
            </button>
            <button
              type="button"
              className={styles.soundToggleBtn}
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? <><GameIcon name="sound" /> Tiếng nổ: Bật</> : <><GameIcon name="mute" /> Tiếng nổ: Tắt</>}
            </button>
          </div>
        </div>

        <div className={styles.fireworkStage}>
          <canvas
            ref={canvasRef}
            className={styles.fireworkCanvas}
            onClick={handleCanvasClick}
            aria-label="Bầu trời pháo hoa tương tác — chạm để bắn thử"
          />
          <div className={styles.fireworkOverlayHint}>
            <span>
              {burstCount === 0
                ? 'Chạm lên bầu trời hoặc bấm "Bắn thử pháo hoa"'
                : `Đã bắn ${burstCount} lượt pháo hoa · Chạm tiếp để bắn thêm!`}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
