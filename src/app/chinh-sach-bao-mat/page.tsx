import type { Metadata } from 'next';
import LegalPageLayout, { LegalSection } from '@/components/landing/LegalPageLayout';

export const metadata: Metadata = {
  title: 'Chính sách bảo mật — Đón Tết Nhà Mình',
  description:
    'Chính sách bảo mật thông tin người chơi và dữ liệu lưu trữ tiến trình của game web Đón Tết Nhà Mình.',
};

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    number: '01',
    title: 'Phạm vi áp dụng & thông tin thu thập',
    paragraphs: [
      'Game web Đón Tết Nhà Mình hoạt động trực tiếp trên trình duyệt và ưu tiên trải nghiệm nhẹ nhàng, an toàn cho mọi người chơi. Chúng tôi chỉ thu thập các thông tin tối thiểu cần thiết để lưu giữ tiến trình chơi của bạn.',
    ],
    bullets: [
      'Thông tin tài khoản (nếu bạn chọn đăng nhập): tên hiển thị, email hoặc mã định danh phiên chơi để đồng bộ ngôi nhà và vật phẩm Tết giữa máy tính và điện thoại.',
      'Dữ liệu trò chơi: kiểu nhà đã chọn, vật phẩm trang trí sân nhà, tiến độ nấu bánh chưng, nhiệm vụ hàng ngày và quà lì xì.',
      'Trong phòng Giao thừa, người tham gia có thể thấy tên hiển thị, lời chúc và tỉnh/thành bạn chủ động chọn. Mặc định vị trí được ẩn. Chọn “Không chia sẻ vị trí” hoặc rời phòng để ngừng chia sẻ.',
      'Khi bạn cho phép GPS, trình duyệt chỉ dùng tọa độ trên thiết bị để gợi ý tỉnh/thành gần nhất. Game chỉ gửi tên tỉnh/thành sau khi bạn chọn trong danh sách.',
      'Thông tin kỹ thuật cơ bản: trạng thái bật/tắt âm thanh, tùy chọn hiển thị trên trình duyệt.',
    ],
  },
  {
    number: '02',
    title: 'Mục đích sử dụng dữ liệu',
    paragraphs: [
      'Mọi dữ liệu được thu thập chỉ phục vụ trực tiếp cho việc vận hành trò chơi và nâng cao trải nghiệm đón xuân của bạn:',
    ],
    bullets: [
      'Lưu và khôi phục trạng thái trang trí sân nhà, kho vật phẩm và bảng thành tích Tết 2027.',
      'Đồng bộ dữ liệu khi bạn truy cập lại từ trình duyệt hoặc thiết bị khác (khi sử dụng tài khoản).',
      'Khắc phục lỗi kỹ thuật và tối ưu hiệu năng hiển thị trên máy tính và điện thoại.',
    ],
  },
  {
    number: '03',
    title: 'Lưu trữ cục bộ (LocalStorage) & Cookie',
    paragraphs: [
      'Để bạn có thể chơi ngay lập tức mà không cần tải ứng dụng, trình duyệt có thể lưu một phần dữ liệu phiên chơi và tùy chọn giao diện trong bộ nhớ cục bộ (localStorage) hoặc cookie phiên đăng nhập.',
      'Bạn hoàn toàn có thể xóa dữ liệu trình duyệt bất kỳ lúc nào trong phần cài đặt của trình duyệt đang sử dụng.',
    ],
  },
  {
    number: '04',
    title: 'Chia sẻ & bảo vệ thông tin',
    paragraphs: [
      'Chúng tôi cam kết không bán, cho thuê hoặc chia sẻ thông tin cá nhân của người chơi cho bên thứ ba vì mục đích thương mại.',
      'Dữ liệu phiên chơi và xác thực (nếu có) được truyền tải qua kết nối mã hóa HTTPS và chỉ lưu trữ trong phạm vi phục vụ trò chơi.',
    ],
  },
  {
    number: '05',
    title: 'Quyền của người chơi & cập nhật chính sách',
    paragraphs: [
      'Người chơi có quyền yêu cầu xem lại, chỉnh sửa tên hiển thị hoặc ngừng lưu trữ dữ liệu tài khoản bất cứ lúc nào. Khi có thay đổi quan trọng về chính sách bảo mật, nội dung cập nhật sẽ được công bố công khai ngay tại trang này.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      eyebrow="Minh bạch & An toàn"
      title="Chính sách bảo mật"
      subtitle="Cam kết bảo vệ thông tin cá nhân và tiến trình trải nghiệm của bạn tại Đón Tết Nhà Mình – Game web mừng xuân 2027."
      updatedAt="28/12/2026"
      activeTab="privacy"
      sections={PRIVACY_SECTIONS}
    />
  );
}
