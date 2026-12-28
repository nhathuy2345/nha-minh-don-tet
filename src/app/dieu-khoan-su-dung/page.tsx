import type { Metadata } from 'next';
import LegalPageLayout, { LegalSection } from '@/components/landing/LegalPageLayout';

export const metadata: Metadata = {
  title: 'Điều khoản sử dụng — Đón Tết Nhà Mình',
  description:
    'Quy định và điều khoản sử dụng dành cho người chơi khi tham gia game web Đón Tết Nhà Mình – Mừng xuân 2027.',
};

const TERMS_SECTIONS: LegalSection[] = [
  {
    number: '01',
    title: 'Chấp nhận điều khoản',
    paragraphs: [
      'Khi truy cập website và tham gia trò chơi Đón Tết Nhà Mình, bạn đồng ý tuân thủ các điều khoản sử dụng dưới đây. Trò chơi được xây dựng nhằm mang lại không gian giải trí ấm áp, gắn kết gia đình trong dịp Tết 2027.',
    ],
  },
  {
    number: '02',
    title: 'Tính chất giải trí miễn phí',
    paragraphs: [
      'Đón Tết Nhà Mình là trò chơi web miễn phí hoàn toàn trên trình duyệt. Toàn bộ xu, lì xì, bánh chưng, pháo hoa và vật phẩm trang trí trong game chỉ mang giá trị giải trí ảo.',
    ],
    bullets: [
      'Không hỗ trợ quy đổi vật phẩm trong game thành tiền thật hoặc hiện vật bên ngoài.',
      'Không chứa yếu tố cá cược, đổi thưởng hay giao dịch tài chính trái phép.',
    ],
  },
  {
    number: '03',
    title: 'Quy tắc ứng xử của người chơi',
    paragraphs: [
      'Để giữ gìn không khí Tết văn minh, vui tươi cho cộng đồng và gia đình, người chơi vui lòng:',
    ],
    bullets: [
      'Sử dụng tên hiển thị lịch sự, không chứa nội dung phản cảm, kích động hoặc vi phạm pháp luật.',
      'Không can thiệp, phá hoại hệ thống, khai thác lỗi kỹ thuật hoặc sử dụng công cụ tự động gây ảnh hưởng đến trải nghiệm chung.',
      'Tự bảo quản thông tin đăng nhập (nếu tạo tài khoản đồng bộ) trên thiết bị cá nhân.',
    ],
  },
  {
    number: '04',
    title: 'Quyền sở hữu trí tuệ',
    paragraphs: [
      'Toàn bộ giao diện, hình ảnh minh họa ngôi nhà, vật phẩm trang trí ngày Tết, hiệu ứng pháo hoa, âm thanh và mã nguồn của Đón Tết Nhà Mình thuộc quyền quản lý của đội ngũ phát triển.',
      'Bạn có thể tự do chụp ảnh màn hình ngôi nhà đã trang trí để chia sẻ kỷ niệm xuân cùng gia đình và bạn bè.',
    ],
  },
  {
    number: '05',
    title: 'Thay đổi & gián đoạn dịch vụ',
    paragraphs: [
      'Chúng tôi có thể cập nhật thêm vật phẩm mới, điều chỉnh sự kiện Tết 2027 hoặc bảo trì hệ thống định kỳ nhằm mang lại trải nghiệm mượt mà hơn. Điều khoản sử dụng có thể được điều chỉnh khi cần thiết và hiển thị tại trang này.',
    ],
  },
];

export default function TermsOfUsePage() {
  return (
    <LegalPageLayout
      eyebrow="Quy định chung"
      title="Điều khoản sử dụng"
      subtitle="Những nguyên tắc đơn giản giúp không gian Đón Tết Nhà Mình luôn an toàn, thân thiện và trọn vẹn niềm vui ngày xuân."
      updatedAt="28/12/2026"
      activeTab="terms"
      sections={TERMS_SECTIONS}
    />
  );
}
