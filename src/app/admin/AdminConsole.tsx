'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import Link from 'next/link';
import { GameIcon } from '@/components/game/TetIcons';
import { supabase } from '@/lib/supabase';
import { BundlesEditor, ContentEditor, GameplayEditor, ItemsEditor, PlayersEditor } from './AdminEditors';
import { adminRequest, formatAdminDate, type AdminDashboard, type SaveAdmin } from './admin-api';
import styles from './admin.module.css';

const ADMIN_USERNAME = 'AdminNMDT';
const ADMIN_AUTH_EMAIL = 'adminnmdt@nhaminhdontet.example';

const sections = [
  { id: 'overview', title: 'Tổng quan', icon: 'house' },
  { id: 'content', title: 'Nội dung', icon: 'book' },
  { id: 'gameplay', title: 'Lối chơi', icon: 'journey' },
  { id: 'items', title: 'Vật phẩm', icon: 'gift' },
  { id: 'bundles', title: 'Bộ trang trí', icon: 'sofa' },
  { id: 'players', title: 'Tài khoản', icon: 'friends' },
] as const;

const auditLabels: Record<string, string> = {
  announcement: 'Cập nhật thông báo', settings: 'Sửa thông số', journey: 'Sửa chặng',
  item: 'Lưu vật phẩm', bundle: 'Lưu bộ trang trí', player: 'Cập nhật tài khoản',
};

export default function AdminConsole() {
  const [session, setSession] = useState<Session | null>();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <main className={styles.gate}><p role="status">Đang kiểm tra phiên đăng nhập…</p></main>;
  if (!session) return <AdminLogin />;
  return <AdminWorkspace key={session.user.id}
    accountLabel={session.user.email === ADMIN_AUTH_EMAIL ? ADMIN_USERNAME : session.user.email} />;
}

function AdminLogin() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const login = String(form.get('login')).trim();
    const email = login.toLowerCase() === ADMIN_USERNAME.toLowerCase() ? ADMIN_AUTH_EMAIL : login;
    setBusy(true);
    setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({
      email, password: String(form.get('password')),
    });
    if (authError) setError('Không đăng nhập được. Kiểm tra tên tài khoản hoặc email, mật khẩu và kết nối.');
    setBusy(false);
  }

  return (
    <main className={styles.gate}>
      <form className={`${styles.panel} ${styles.login}`} onSubmit={signIn}>
        <GameIcon name="house" size={34} />
        <h1>Quản trị Đón Tết Nhà Mình</h1>
        <label>Tên tài khoản hoặc email<input name="login" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder={ADMIN_USERNAME} required /></label>
        <label>Mật khẩu<input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <button className={styles.primary} disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
        <Link href="/">Về trang chủ</Link>
      </form>
    </main>
  );
}

function AdminWorkspace({ accountLabel }: { accountLabel?: string }) {
  const [active, setActive] = useState<(typeof sections)[number]['id']>('overview');
  const [dashboard, setDashboard] = useState<AdminDashboard>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const saving = useRef(false);
  const revision = useRef(0);

  async function refresh() {
    const request = ++revision.current;
    try {
      const result = await adminRequest<AdminDashboard>('dashboard');
      if (request === revision.current) setDashboard(result);
      return true;
    } catch (err) {
      if (request === revision.current) setError((err as Error).message);
      return false;
    }
  }

  useEffect(() => {
    let active = true;
    adminRequest<AdminDashboard>('dashboard').then(result => {
      if (active) setDashboard(result);
    }, (err: Error) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  const save: SaveAdmin = async (action, payload) => {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await adminRequest(action, payload);
      const refreshed = await refresh();
      setNotice(refreshed ? 'Đã lưu thay đổi.' : 'Đã lưu. Hãy làm mới để tải dữ liệu mới nhất.');
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  const signOut = () => supabase.auth.signOut({ scope: 'local' });

  if (!dashboard) return (
    <main className={styles.gate}>
      <section className={`${styles.panel} ${styles.login}`}>
        <h1>Quản trị Đón Tết Nhà Mình</h1>
        <p role={error ? 'alert' : 'status'}>{error || 'Đang kiểm tra quyền quản trị…'}</p>
        {error && <button onClick={() => { setError(''); void refresh(); }}>Kiểm tra lại</button>}
        <button onClick={() => void signOut()}>Đăng xuất</button>
        <Link href="/">Về trang chủ</Link>
      </section>
    </main>
  );

  return (
    <main className={styles.layout}>
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href="/"><GameIcon name="house" size={25} /><span>Đón Tết Nhà Mình</span></Link>
        <nav aria-label="Mục quản trị">
          {sections.map(section => (
            <button key={section.id} type="button" aria-current={active === section.id ? 'page' : undefined}
              onClick={() => { setActive(section.id); setNotice(''); setError(''); }}>
              <GameIcon name={section.icon} size={18} /> {section.title}
            </button>
          ))}
        </nav>
        <Link href="/game">Mở game</Link>
      </aside>
      <div className={styles.workspace}>
        <header className={styles.header}>
          <h1>{sections.find(section => section.id === active)?.title}</h1>
          <div><span>{accountLabel}</span><button type="button" onClick={() => void signOut()}>Đăng xuất</button></div>
        </header>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        {notice && <p role="status" className={styles.success}>{notice}</p>}
        {active === 'overview' && <Overview dashboard={dashboard} onRefresh={() => { setError(''); void refresh(); }} />}
        {active === 'content' && <ContentEditor config={dashboard.config} busy={busy} save={save} />}
        {active === 'gameplay' && <GameplayEditor config={dashboard.config} busy={busy} save={save} />}
        {active === 'items' && <ItemsEditor items={dashboard.items} busy={busy} save={save} />}
        {active === 'bundles' && <BundlesEditor bundles={dashboard.bundles} items={dashboard.items} busy={busy} save={save} />}
        {active === 'players' && <PlayersEditor busy={busy} save={save} />}
      </div>
    </main>
  );
}

function Overview({ dashboard, onRefresh }: { dashboard: AdminDashboard; onRefresh: () => void }) {
  const metrics = [
    { label: 'Đang chơi gần đây', value: dashboard.online, detail: 'Tài khoản vào game trong 5 phút qua' },
    { label: 'Hoạt động hôm nay', value: dashboard.activeToday, detail: 'Tính theo ngày Việt Nam' },
    { label: 'Tài khoản đăng ký', value: dashboard.accounts, detail: `${dashboard.createdToday.toLocaleString('vi-VN')} mới hôm nay` },
    { label: 'Có bản lưu', value: dashboard.withSave, detail: 'Tài khoản có tiến trình trên Supabase' },
    { label: 'Tạm khóa', value: dashboard.suspended, detail: 'Tài khoản đang bị chặn trong game' },
  ];

  return (
    <>
      <section aria-label="Thống kê người chơi">
        <div className={styles.panelHeading}><h2>Lượng người chơi</h2><button onClick={onRefresh}>Làm mới</button></div>
        <dl className={styles.metrics}>
          {metrics.map(metric => (
            <div key={metric.label}>
              <dt>{metric.label}</dt><dd>{metric.value.toLocaleString('vi-VN')}</dd><p>{metric.detail}</p>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.panel}>
        <h2>Thay đổi gần đây</h2>
        {!dashboard.audit.length && <p className={styles.muted}>Chưa có thay đổi qua trang quản trị.</p>}
        {dashboard.audit.length > 0 && <ul className={styles.audit}>
          {dashboard.audit.map(entry => (
            <li key={entry.id}>
              <span><strong>{auditLabels[entry.action] ?? entry.action}</strong><small>{entry.target}</small></span>
              <time dateTime={entry.created_at}>{formatAdminDate(entry.created_at)}</time>
            </li>
          ))}
        </ul>}
      </section>
    </>
  );
}
