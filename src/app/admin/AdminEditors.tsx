'use client';

import { useEffect, useState, type FormEvent } from 'react';
import GameImage from '@/components/game/GameImage';
import { TET_DAILY_CHAIN } from '@/data/tetContent';
import assets from '@/data/images.generated.json';
import { ITEM_ART_BUCKET, type GameConfig } from '@/lib/game-config';
import { supabase } from '@/lib/supabase';
import { adminRequest, formatAdminDate, type AdminBundle, type AdminItem, type AdminPlayer, type SaveAdmin } from './admin-api';
import styles from './admin.module.css';

interface EditorProps {
  save: SaveAdmin;
  busy: boolean;
}

const itemImages = Object.keys(assets).filter(path => path.startsWith('/images/items/'));
const IMAGE_TYPES: Record<string, string> = { 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg' };

export function ItemsEditor({ items, save, busy }: EditorProps & { items: AdminItem[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const active = items.find(item => item.id === selected);
  const shown = items.filter(item => `${item.name} ${item.id}`.toLowerCase().includes(filter.trim().toLowerCase()));

  return (
    <div className={styles.split}>
      <section className={styles.panel}>
        <div className={styles.panelHeading}><h2>Danh mục vật phẩm</h2><button type="button" onClick={() => setSelected(null)}>Thêm mới</button></div>
        <label>Tìm vật phẩm<input type="search" value={filter} onChange={event => setFilter(event.target.value)} /></label>
        <div className={styles.list}>
          {shown.map(item => (
            <button className={styles.listRow} type="button" key={item.id} aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
              <GameImage src={item.image_url} alt="" className={styles.thumbnail} />
              <span><strong>{item.name}</strong><small>{item.price.toLocaleString('vi-VN')} xu</small></span>
              <span className={styles.pill} data-muted={!item.enabled}>{item.enabled ? 'Đang bán' : 'Đã ẩn'}</span>
            </button>
          ))}
          {!shown.length && <p className={styles.muted}>Không tìm thấy vật phẩm.</p>}
        </div>
      </section>
      <ItemForm key={active ? JSON.stringify(active) : 'new'} item={active} busy={busy} save={save} onSaved={setSelected} />
    </div>
  );
}

function ItemForm({ item, busy, save, onSaved }: EditorProps & { item?: AdminItem; onSaved: (id: string) => void }) {
  const [image, setImage] = useState(item?.image_url ?? itemImages[0]);
  const [file, setFile] = useState<File>();
  const [uploaded, setUploaded] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading || busy) return;
    setError('');
    const values = new FormData(event.currentTarget);
    const id = String(values.get('id')).trim();
    let imageUrl = uploaded ?? image;
    if (file && !uploaded) {
      const extension = IMAGE_TYPES[file.type];
      if (!extension || file.size > 2_097_152) {
        setError('Chọn ảnh PNG, WebP hoặc JPEG tối đa 2 MB.');
        return;
      }
      setUploading(true);
      const filename = `${crypto.randomUUID()}.${extension}`;
      try {
        const { error: uploadError } = await supabase.storage.from(ITEM_ART_BUCKET).upload(filename, file);
        if (uploadError) throw uploadError;
        imageUrl = `storage:${filename}`;
        setUploaded(imageUrl);
      } catch {
        setError('Không tải được ảnh lên. Hãy kiểm tra kết nối và quyền quản trị.');
        return;
      } finally {
        setUploading(false);
      }
    }
    if (await save('item', { id, name: values.get('name'), price: Number(values.get('price')), imageUrl, enabled: values.has('enabled') })) {
      onSaved(id);
    }
  }

  return (
    <form className={styles.panel} onSubmit={submit}>
      <h2>{item ? 'Sửa vật phẩm' : 'Thêm vật phẩm'}</h2>
      <label>Mã vật phẩm<input required name="id" readOnly={Boolean(item)} defaultValue={item?.id} pattern={'[a-z0-9][a-z0-9\\-]{1,47}'} placeholder="long-den-vang" /></label>
      <label>Tên hiển thị<input name="name" required minLength={2} maxLength={80} defaultValue={item?.name} /></label>
      <label>Giá bán (xu)<input name="price" type="number" required min={0} max={1000000} defaultValue={item?.price ?? 0} /></label>
      <label>Hình vật phẩm
        <select value={image} onChange={event => { setImage(event.target.value); setUploaded(undefined); }}>
          {item?.image_url.startsWith('storage:') && <option value={item.image_url}>Ảnh đã tải lên</option>}
          {itemImages.map(path => <option key={path} value={path}>{path.split('/').at(-1)}</option>)}
        </select>
      </label>
      <label>Tải ảnh mới<input type="file" accept="image/png,image/webp,image/jpeg" onChange={event => { setFile(event.target.files?.[0]); setUploaded(undefined); }} /></label>
      <p className={styles.muted}>PNG, WebP hoặc JPEG, tối đa 2 MB.</p>
      <GameImage src={uploaded ?? image} alt="Xem trước vật phẩm" className={styles.preview} />
      <label className={styles.checkbox}><input type="checkbox" name="enabled" defaultChecked={item?.enabled ?? true} /> Hiển thị trong cửa hàng</label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.primary} type="submit" disabled={busy || uploading}>{uploading ? 'Đang tải ảnh…' : 'Lưu vật phẩm'}</button>
    </form>
  );
}

export function ContentEditor({ config, save, busy }: EditorProps & { config: GameConfig }) {
  const [stageId, setStageId] = useState(TET_DAILY_CHAIN[0].id);
  const stage = TET_DAILY_CHAIN.find(item => item.id === stageId) ?? TET_DAILY_CHAIN[0];
  const copy = config.journey[stage.id] ?? stage;

  return (
    <div className={styles.split}>
      <form className={styles.panel} key={config.announcement} onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        void save('announcement', { announcement: values.get('announcement') });
      }}>
        <h2>Thông báo trong game</h2>
        <label>Nội dung thông báo<textarea name="announcement" rows={5} maxLength={280} defaultValue={config.announcement} /></label>
        <p className={styles.muted}>Để trống để ẩn thông báo.</p>
        <button className={styles.primary} disabled={busy}>Lưu thông báo</button>
      </form>
      <form className={styles.panel} key={`${stage.id}:${copy.title}:${copy.description}`} onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        void save('journey', { id: stage.id, title: values.get('title'), description: values.get('description') });
      }}>
        <h2>Nội dung Hành trình Tết</h2>
        <label>Chặng<select value={stageId} onChange={event => setStageId(event.target.value as typeof stageId)}>
          {TET_DAILY_CHAIN.map(item => <option key={item.id} value={item.id}>{item.dayLabel} · {item.title}</option>)}
        </select></label>
        <label>Tiêu đề<input name="title" minLength={2} maxLength={100} required defaultValue={copy.title} /></label>
        <label>Mô tả<textarea name="description" rows={4} minLength={2} maxLength={500} required defaultValue={copy.description} /></label>
        <button className={styles.primary} disabled={busy}>Lưu chặng</button>
      </form>
    </div>
  );
}

export function BundlesEditor({ bundles, items, save, busy }: EditorProps & { bundles: AdminBundle[]; items: AdminItem[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const bundle = bundles.find(entry => entry.id === selected);
  const [error, setError] = useState('');

  return (
    <div className={styles.split}>
      <section className={styles.panel}>
        <div className={styles.panelHeading}><h2>Danh mục bộ trang trí</h2><button type="button" onClick={() => { setSelected(null); setError(''); }}>Thêm mới</button></div>
        <div className={styles.list}>
          {bundles.map(entry => (
            <button className={styles.listRow} type="button" key={entry.id} aria-pressed={entry.id === selected} onClick={() => { setSelected(entry.id); setError(''); }}>
              <span><strong>{entry.name}</strong><small>{entry.item_ids.length} vật phẩm · {entry.price.toLocaleString('vi-VN')} xu</small></span>
              <span className={styles.pill} data-muted={!entry.enabled}>{entry.enabled ? 'Đang bày bán' : 'Đã ẩn'}</span>
            </button>
          ))}
        </div>
      </section>
      <form className={styles.panel} key={bundle ? JSON.stringify(bundle) : 'new'} onSubmit={async event => {
        event.preventDefault();
        setError('');
        const values = new FormData(event.currentTarget);
        const itemIds = values.getAll('itemIds');
        if (itemIds.length < 2 || itemIds.length > 6) { setError('Chọn từ 2 đến 6 vật phẩm.'); return; }
        const id = String(values.get('id')).trim();
        if (await save('bundle', { id, name: values.get('name'), description: values.get('description'), price: Number(values.get('price')), itemIds, enabled: values.has('enabled') })) setSelected(id);
      }}>
        <h2>{bundle ? 'Sửa bộ trang trí' : 'Thêm bộ trang trí'}</h2>
        <label>Mã bộ<input name="id" readOnly={Boolean(bundle)} required defaultValue={bundle?.id} pattern={'[a-z0-9][a-z0-9\\-]{1,47}'} placeholder="xuan-am-ap" /></label>
        <label>Tên bộ<input name="name" required minLength={2} maxLength={80} defaultValue={bundle?.name} /></label>
        <label>Mô tả<textarea name="description" rows={2} maxLength={200} defaultValue={bundle?.description} /></label>
        <label>Giá bán (xu)<input name="price" type="number" min={0} max={1000000} required defaultValue={bundle?.price ?? 0} /></label>
        <fieldset className={styles.choices}>
          <legend>Vật phẩm trong bộ</legend>
          {items.map(item => <label key={item.id} className={styles.checkbox}>
            <input type="checkbox" name="itemIds" value={item.id} defaultChecked={bundle?.item_ids.includes(item.id)} />
            {item.name}{item.enabled ? '' : ' (đã ẩn)'}
          </label>)}
        </fieldset>
        <p className={styles.muted}>Một bộ chỉ xuất hiện trong cửa hàng khi toàn bộ vật phẩm của bộ đang được bày bán.</p>
        <label className={styles.checkbox}><input type="checkbox" name="enabled" defaultChecked={bundle?.enabled ?? true} /> Hiển thị bộ</label>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.primary} disabled={busy}>Lưu bộ trang trí</button>
      </form>
    </div>
  );
}

export function GameplayEditor({ config, save, busy }: EditorProps & { config: GameConfig }) {
  return (
    <form className={`${styles.panel} ${styles.narrow}`} key={`${config.initialCoins}:${config.cookSeconds}:${config.cookEnergy}:${config.fireworkLimit}:${config.fireworkFinishedLimit}`} onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      void save('settings', {
        initialCoins: Number(values.get('initialCoins')),
        cookSeconds: Number(values.get('cookSeconds')),
        cookEnergy: Number(values.get('cookEnergy')),
        fireworkLimit: Number(values.get('fireworkLimit')),
        fireworkFinishedLimit: Number(values.get('fireworkFinishedLimit')),
      });
    }}>
      <h2>Thông số lối chơi</h2>
      <label>Xu khi bắt đầu game<input name="initialCoins" type="number" required min={0} max={100000} defaultValue={config.initialCoins} /></label>
      <label>Thời gian luộc bánh (giây)<input name="cookSeconds" type="number" required min={30} max={600} defaultValue={config.cookSeconds} /></label>
      <label>Năng lượng mỗi mẻ<input name="cookEnergy" type="number" required min={1} max={50} defaultValue={config.cookEnergy} /></label>
      <p className={styles.muted}>Xu khởi đầu áp dụng cho lượt chơi mới. Thông số nấu bánh được tải khi mở lại game và áp dụng cho mẻ tiếp theo.</p>
      <label>Pháo hoa mỗi ngày trước khi hoàn thành Sổ Du Xuân<input name="fireworkLimit" type="number" required min={0} max={100} defaultValue={config.fireworkLimit} /></label>
      <label>Pháo hoa mỗi ngày khi đã hoàn thành<input name="fireworkFinishedLimit" type="number" required min={0} max={100} defaultValue={config.fireworkFinishedLimit} /></label>
      <p className={styles.muted}>Hạn mức sau khi hoàn thành phải bằng hoặc cao hơn hạn mức ban đầu. Lượt đã dùng trong ngày vẫn được tính.</p>
      <button className={styles.primary} disabled={busy}>Lưu thông số</button>
    </form>
  );
}

export function PlayersEditor({ save, busy }: EditorProps) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState({ search: '', offset: 0 });
  const [players, setPlayers] = useState<AdminPlayer[]>([]);
  const [selected, setSelected] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const player = players.find(item => item.id === selected);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    adminRequest<AdminPlayer[]>('players', query).then(rows => {
      if (active) setPlayers(rows);
    }, (err: Error) => {
      if (active) setError(err.message);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query]);

  return (
    <div className={styles.split}>
      <section className={styles.panel}>
        <h2>Danh sách tài khoản</h2>
        <form className={styles.search} onSubmit={event => { event.preventDefault(); setQuery({ search: search.trim(), offset: 0 }); }}>
          <label>Tên, email hoặc mã tài khoản<input type="search" value={search} maxLength={120} onChange={event => setSearch(event.target.value)} /></label>
          <button type="submit">Tìm</button>
        </form>
        {loading && <p role="status">Đang tải tài khoản…</p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        {!loading && !error && (
          <>
            <div className={styles.list}>
              {players.slice(0, 25).map(row => (
                <button className={styles.listRow} type="button" aria-pressed={row.id === selected} key={row.id} onClick={() => setSelected(row.id)}>
                  <span><strong>{row.name}</strong><small>{row.email ?? 'Tài khoản không có email'}</small></span>
                  <span className={styles.pill} data-muted={row.suspended}>{row.admin ? 'Quản trị' : row.suspended ? 'Tạm khóa' : 'Hoạt động'}</span>
                </button>
              ))}
              {!players.length && <p className={styles.muted}>Không tìm thấy tài khoản.</p>}
            </div>
            <div className={styles.pagination}>
              <button disabled={!query.offset} onClick={() => setQuery({ ...query, offset: query.offset - 25 })}>Trang trước</button>
              <span>Trang {query.offset / 25 + 1}</span>
              <button disabled={players.length <= 25} onClick={() => setQuery({ ...query, offset: query.offset + 25 })}>Trang sau</button>
            </div>
          </>
        )}
      </section>
      {player ? (
        <form className={styles.panel} key={JSON.stringify(player)} onSubmit={async event => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          if (await save('player', { id: player.id, name: values.get('name'), suspended: values.has('suspended'), reason: values.get('reason') })) {
            setQuery({ ...query });
          }
        }}>
          <h2>Chi tiết tài khoản</h2>
          <p className={styles.muted}>{player.email ?? player.id}</p>
          <dl className={styles.playerMeta}>
            <dt>Ngày tạo</dt><dd>{formatAdminDate(player.created_at)}</dd>
            <dt>Chơi gần nhất</dt><dd>{formatAdminDate(player.last_seen_at)}</dd>
          </dl>
          <label>Tên người chơi<input name="name" required minLength={2} maxLength={40} defaultValue={player.name} readOnly={player.admin} /></label>
          {!player.admin && <>
            <label className={styles.checkbox}><input name="suspended" type="checkbox" defaultChecked={player.suspended} /> Tạm khóa quyền chơi bằng tài khoản</label>
            <label>Ghi chú nội bộ<textarea name="reason" rows={3} maxLength={240} defaultValue={player.reason ?? ''} /></label>
            <button className={styles.primary} disabled={busy}>Lưu tài khoản</button>
          </>}
        </form>
      ) : (
        <section className={styles.panel}><h2>Chi tiết tài khoản</h2><p className={styles.muted}>Chọn một tài khoản để xem hoạt động hoặc đổi trạng thái.</p></section>
      )}
    </div>
  );
}
