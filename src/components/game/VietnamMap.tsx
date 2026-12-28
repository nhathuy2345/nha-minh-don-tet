'use client';

export interface MapPlayer {
  key: string;
  name: string;
  lat: number;
  lng: number;
  city?: string;
}

interface VietnamMapProps {
  players: MapPlayer[];
  myKey: string;
}

// Khung tọa độ địa lý Việt Nam để quy đổi lat/lng sang SVG (viewBox 0 0 320 520)
const MIN_LAT = 8.2;
const MAX_LAT = 23.6;
const MIN_LNG = 102.0;
const MAX_LNG = 110.2;

export function projectToMap(lat: number, lng: number) {
  const clampedLat = Math.min(MAX_LAT, Math.max(MIN_LAT, lat));
  const clampedLng = Math.min(MAX_LNG, Math.max(MIN_LNG, lng));

  const x = ((clampedLng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 220 + 45;
  const y = ((MAX_LAT - clampedLat) / (MAX_LAT - MIN_LAT)) * 460 + 25;
  return { x, y };
}

// Đường bao địa lý thực tế của đất liền Việt Nam [lng, lat]
const VIETNAM_BORDER_COORDS: [number, number][] = [
  [105.35, 23.39], // Lũng Cú, Hà Giang
  [106.05, 23.05], // Cao Bằng
  [106.75, 22.80], // Lạng Sơn
  [107.98, 21.55], // Móng Cái, Quảng Ninh
  [107.08, 20.95], // Hạ Long
  [106.68, 20.82], // Hải Phòng
  [106.15, 20.10], // Nam Định / Ninh Bình
  [105.82, 19.75], // Thanh Hóa
  [105.72, 18.80], // Vinh, Nghệ An
  [106.45, 18.05], // Hà Tĩnh
  [106.65, 17.45], // Đồng Hới, Quảng Bình
  [107.25, 16.90], // Quảng Trị
  [107.65, 16.45], // Huế
  [108.22, 16.05], // Đà Nẵng
  [108.65, 15.40], // Quảng Nam / Quảng Ngãi
  [109.10, 14.50], // Bình Định
  [109.25, 13.75], // Quy Nhơn
  [109.32, 13.05], // Phú Yên
  [109.42, 12.65], // Mũi Đôi, Khánh Hòa
  [109.20, 12.22], // Nha Trang
  [109.15, 11.55], // Ninh Thuận
  [108.25, 10.92], // Phan Thiết, Bình Thuận
  [107.50, 10.50], // Bà Rịa - Vũng Tàu
  [106.85, 10.35], // Cần Giờ
  [106.45, 9.75],  // Bến Tre / Trà Vinh
  [105.95, 9.25],  // Sóc Trăng / Bạc Liêu
  [105.15, 8.60],  // Đất Mũi, Cà Mau
  [104.80, 8.75],  // Mũi Cà Mau (Tây)
  [104.85, 9.45],  // Rạch Giá, Kiên Giang
  [104.45, 10.38], // Hà Tiên
  [105.10, 10.75], // An Giang
  [105.85, 10.95], // Đồng Tháp / Long An
  [106.25, 11.45], // Tây Ninh
  [106.95, 11.95], // Bình Phước
  [107.55, 12.35], // Đắk Nông
  [107.45, 13.20], // Đắk Lắk
  [107.55, 14.45], // Kon Tum / Gia Lai
  [107.25, 15.65], // Nam Giang, Quảng Nam
  [106.55, 16.55], // Hướng Hóa, Quảng Trị
  [105.75, 17.55], // Minh Hóa, Quảng Bình
  [104.95, 18.55], // Hương Sơn, Hà Tĩnh
  [104.05, 19.35], // Kỳ Sơn, Nghệ An
  [104.45, 20.15], // Mường Lát, Thanh Hóa
  [103.55, 20.85], // Sơn La
  [102.15, 22.40], // A Pa Chải, Điện Biên
  [102.85, 22.75], // Lai Châu
  [103.95, 22.65], // Lào Cai
  [104.85, 22.95], // Hà Giang (Tây)
];

const VIETNAM_PATH_D =
  VIETNAM_BORDER_COORDS.map(([lng, lat], idx) => {
    const { x, y } = projectToMap(lat, lng);
    return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ') + ' Z';

export type VietnamRegion = 'Bắc' | 'Trung' | 'Nam';

export interface VietnamCity {
  name: string;
  lat: number;
  lng: number;
  region: VietnamRegion;
}

export const REGION_CULTURE: Record<
  VietnamRegion,
  { specialty: string; wish: string }
> = {
  Bắc: {
    specialty: 'Bánh chưng · Hoa đào · Quất cảnh',
    wish: 'Chúc năm mới An Khang - Thịnh Vượng - Vạn Sự Như Ý!',
  },
  Trung: {
    specialty: 'Bánh tét · Mai vàng · Hoa cúc',
    wish: 'Chúc năm mới Bình An - Hạnh Phúc - Đong Đầy Yêu Thương!',
  },
  Nam: {
    specialty: 'Mâm ngũ quả nhiều biến thể · Bánh tét · Mai vàng',
    wish: 'Chúc năm mới Phát Tài - Phát Lộc - Cả Nhà Sum Vầy!',
  },
};

export const VIETNAM_CITIES: VietnamCity[] = [
  // 6 Thành phố trực thuộc Trung ương
  { name: 'Hà Nội', lat: 21.0285, lng: 105.8542, region: 'Bắc' },
  { name: 'TP. Hồ Chí Minh', lat: 10.8231, lng: 106.6297, region: 'Nam' },
  { name: 'Hải Phòng', lat: 20.8449, lng: 106.6881, region: 'Bắc' },
  { name: 'Đà Nẵng', lat: 16.0544, lng: 108.2022, region: 'Trung' },
  { name: 'Cần Thơ', lat: 10.0452, lng: 105.7469, region: 'Nam' },
  { name: 'Huế', lat: 16.4637, lng: 107.5909, region: 'Trung' },
  // Các tỉnh (sắp xếp theo Bắc - Trung - Nam)
  { name: 'Tuyên Quang', lat: 21.8233, lng: 105.2140, region: 'Bắc' },
  { name: 'Cao Bằng', lat: 22.6657, lng: 106.2579, region: 'Bắc' },
  { name: 'Lai Châu', lat: 22.3862, lng: 103.4703, region: 'Bắc' },
  { name: 'Lào Cai', lat: 22.4809, lng: 103.9755, region: 'Bắc' },
  { name: 'Thái Nguyên', lat: 21.5672, lng: 105.8252, region: 'Bắc' },
  { name: 'Điện Biên', lat: 21.3860, lng: 103.0230, region: 'Bắc' },
  { name: 'Lạng Sơn', lat: 21.8537, lng: 106.7615, region: 'Bắc' },
  { name: 'Sơn La', lat: 21.3256, lng: 103.9188, region: 'Bắc' },
  { name: 'Phú Thọ', lat: 21.3227, lng: 105.4019, region: 'Bắc' },
  { name: 'Bắc Ninh', lat: 21.1861, lng: 106.0763, region: 'Bắc' },
  { name: 'Quảng Ninh', lat: 20.9599, lng: 107.0425, region: 'Bắc' },
  { name: 'Hưng Yên', lat: 20.6464, lng: 106.0511, region: 'Bắc' },
  { name: 'Ninh Bình', lat: 20.2506, lng: 105.9745, region: 'Bắc' },
  { name: 'Thanh Hóa', lat: 19.8067, lng: 105.7852, region: 'Trung' },
  { name: 'Nghệ An', lat: 18.6796, lng: 105.6813, region: 'Trung' },
  { name: 'Hà Tĩnh', lat: 18.3428, lng: 105.9057, region: 'Trung' },
  { name: 'Quảng Trị', lat: 16.8163, lng: 107.1003, region: 'Trung' },
  { name: 'Quảng Ngãi', lat: 15.1214, lng: 108.8044, region: 'Trung' },
  { name: 'Gia Lai', lat: 13.9833, lng: 108.0000, region: 'Trung' },
  { name: 'Đắk Lắk', lat: 12.6667, lng: 108.0500, region: 'Trung' },
  { name: 'Khánh Hòa', lat: 12.2388, lng: 109.1967, region: 'Trung' },
  { name: 'Lâm Đồng', lat: 11.9404, lng: 108.4583, region: 'Trung' },
  { name: 'Đồng Nai', lat: 10.9453, lng: 106.8243, region: 'Nam' },
  { name: 'Tây Ninh', lat: 11.3352, lng: 106.1099, region: 'Nam' },
  { name: 'Đồng Tháp', lat: 10.4938, lng: 105.6882, region: 'Nam' },
  { name: 'Vĩnh Long', lat: 10.2397, lng: 105.9572, region: 'Nam' },
  { name: 'An Giang', lat: 10.5216, lng: 105.1259, region: 'Nam' },
  { name: 'Cà Mau', lat: 9.1768, lng: 105.1524, region: 'Nam' },
];

export default function VietnamMap({ players, myKey }: VietnamMapProps) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 320 520"
        className="h-full max-h-full w-auto max-w-full drop-shadow-[0_0_26px_rgba(243,198,35,0.58)]"
        aria-label="Bản đồ Việt Nam hình chữ S"
      >
        <defs>
          <linearGradient id="vnOrangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE08A" />
            <stop offset="50%" stopColor="#F3AE34" />
            <stop offset="100%" stopColor="#C96C20" />
          </linearGradient>
        </defs>

        {/* Dải đất liền hình chữ S Việt Nam */}
        <path
          d={VIETNAM_PATH_D}
          fill="url(#vnOrangeGrad)"
          stroke="#FFE8A3"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Đảo Phú Quốc */}
        <ellipse
          cx={projectToMap(10.22, 103.98).x}
          cy={projectToMap(10.22, 103.98).y}
          rx="3.5"
          ry="5.5"
          fill="url(#vnOrangeGrad)"
          stroke="#FFE8A3"
          strokeWidth="1.2"
        />

        {/* Quần đảo Hoàng Sa & Trường Sa */}
        <g fill="#F3AE34" stroke="#FFE8A3" strokeWidth="1.2">
          <circle cx="268" cy="242" r="4" />
          <circle cx="277" cy="246" r="2.5" />
          <circle cx="264" cy="251" r="2.5" />
          <text x="252" y="266" fill="#FFE8A3" fontSize="9" fontWeight="600">
            Hoàng Sa
          </text>

          <circle cx="274" cy="378" r="4" />
          <circle cx="284" cy="384" r="2.5" />
          <circle cx="268" cy="388" r="2.5" />
          <text x="252" y="403" fill="#FFE8A3" fontSize="9" fontWeight="600">
            Trường Sa
          </text>
        </g>

        {/* Điểm vị trí của mọi người đang online */}
        {players.map((p) => {
          const { x, y } = projectToMap(p.lat, p.lng);
          const isMe = p.key === myKey;
          return (
            <g key={p.key} transform={`translate(${x}, ${y})`}>
              <circle
                r={isMe ? 11 : 8}
                fill={isMe ? 'rgba(250, 204, 21, 0.35)' : 'rgba(255, 255, 255, 0.25)'}
                className="animate-ping"
              />
              <circle
                r={isMe ? 5.5 : 4.5}
                fill={isMe ? '#facc15' : '#ffffff'}
                stroke="#7c2d12"
                strokeWidth="1.5"
              />
              <text
                y={-9}
                textAnchor="middle"
                fill={isMe ? '#fef08a' : '#ffffff'}
                fontSize="10"
                fontWeight="700"
                className="drop-shadow"
              >
                {p.name}
                {p.city ? ` (${p.city})` : ''}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
