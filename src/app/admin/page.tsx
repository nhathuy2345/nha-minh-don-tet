import type { Metadata } from 'next';
import AdminConsole from './AdminConsole';

export const metadata: Metadata = {
  title: 'Quản trị Đón Tết Nhà Mình',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsole />;
}
