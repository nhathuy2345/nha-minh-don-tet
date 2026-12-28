import {
  CollectionEntry,
  ExploreLocation,
  PlacedItem,
  RegionalCustom,
  StyleChoice,
  TetQuestStage,
  TetThemeCard,
  VirtualFamilyMember,
} from '@/types/game';

export const TET_CORE_MESSAGE =
  'Tết không chỉ là trang trí, mà là cùng nhau làm nên một mùa xuân.';

export const TET_PILLARS = [
  {
    id: 'sum-vay',
    title: 'Tết sum vầy',
    description: 'Trải nghiệm tạo ra không gian gần gũi cho mọi thành viên gia đình.',
  },
  {
    id: 'truyen-thong',
    title: 'Gìn giữ nét đẹp truyền thống',
    description: 'Mỗi hoạt động gắn với phong tục, câu chuyện và ý nghĩa cụ thể.',
  },
  {
    id: 'chia-se',
    title: 'Chia sẻ và tiếp sức',
    description: 'Lì xì, lời chúc và trợ giúp bạn bè đều có giá trị cộng đồng.',
  },
  {
    id: 'tu-chon',
    title: 'Đón năm mới theo cách của bạn',
    description: 'Người chơi được lựa chọn phong cách nhà và cách chuẩn bị Tết.',
  },
];

export const TET_QUOTES = [
  'Mỗi mâm bánh là một niềm vui.',
  'Trang trí nhà để đón Tết, làm việc cùng nhau để giữ ấm gia đình.',
  'Một lời chúc nhỏ, một mùa xuân lớn.',
  'Những phong tục xưa, được tiếp tục bằng cách của bạn.',
];

export const TET_DAILY_CHAIN: TetQuestStage[] = [
  {
    id: 'ruoc-ong-cong',
    dayLabel: '23 tháng Chạp',
    title: 'Rước Ông Công Ông Táo',
    description: 'Dọn bếp sạch sẽ, chuẩn bị cá chép tiễn Táo Quân về trời.',
    customMeaning: 'Gửi gắm lời cầu mong một năm bếp ấm, gia đạo bình an.',
    rewardCoins: 150,
    rewardWarmth: 15,
    rewardXp: 40,
  },
  {
    id: 'don-nha',
    dayLabel: '26 tháng Chạp',
    title: 'Dọn nhà đón xuân',
    description: 'Lau dọn bàn thờ, quét sân và sắp xếp lại không gian đón khách.',
    customMeaning: 'Gạt bỏ bộn bề năm cũ để đón sinh khí mới vào nhà.',
    rewardCoins: 180,
    rewardWarmth: 15,
    rewardXp: 45,
  },
  {
    id: 'goi-banh',
    dayLabel: '28 tháng Chạp',
    title: 'Gói bánh chưng, bánh tét',
    description: 'Quây quần bên nồi bánh, chia nhau từng chiếc lá dong xanh.',
    customMeaning: 'Biểu tượng của đất trời vuông tròn và lòng biết ơn tổ tiên.',
    rewardCoins: 220,
    rewardWarmth: 25,
    rewardXp: 60,
  },
  {
    id: 'mam-ngu-qua',
    dayLabel: '29 tháng Chạp',
    title: 'Bày mâm ngũ quả',
    description: 'Chọn năm loại quả tươi ngon đặt trang trọng trên bàn thờ gia tiên.',
    customMeaning: 'Thể hiện ước nguyện ngũ phúc lâm môn: Phú, Quý, Thọ, Khang, Ninh.',
    rewardCoins: 200,
    rewardWarmth: 20,
    rewardXp: 55,
  },
  {
    id: 'chuc-tet',
    dayLabel: 'Mùng 1 Tết',
    title: 'Chúc Tết & Trao lì xì',
    description: 'Gửi lời chúc đầu năm tới ông bà, cha mẹ và bạn bè thân thiết.',
    customMeaning: 'Lan tỏa hơi ấm tình thân và lời chúc bình an đầu xuân.',
    rewardCoins: 250,
    rewardWarmth: 30,
    rewardXp: 70,
  },
  {
    id: 'don-giao-thua',
    dayLabel: 'Đêm Giao Thừa',
    title: 'Đón Giao thừa sum vầy',
    description: 'Cùng cả nhà đếm ngược, thắp hương và đọc thư chúc tết.',
    customMeaning: 'Khoảnh khắc chuyển giao thiêng liêng nối liền các thế hệ.',
    rewardCoins: 350,
    rewardWarmth: 40,
    rewardXp: 100,
  },
];

export const STYLE_CHOICES: StyleChoice[] = [
  {
    id: 'incense-or-modern',
    prompt: 'Không khí phòng khách đêm Giao thừa',
    traditionalLabel: 'Dùng hương trầm truyền thống',
    traditionalEffect: 'Không gian trầm ấm, mở khóa câu chuyện "Mùi hương ký ức".',
    modernLabel: 'Trang trí đèn lồng & ánh sáng hiện đại',
    modernEffect: 'Ngôi nhà rực rỡ sắc xuân, tăng điểm thẩm mỹ cho khách ghé thăm.',
  },
  {
    id: 'music-or-story',
    prompt: 'Hoạt động cả nhà cùng làm sau bữa cơm tất niên',
    traditionalLabel: 'Nghe ông bà kể chuyện Tết xưa',
    traditionalEffect: 'Tăng +20 Ấm áp và mở khóa kỷ vật gia đình.',
    modernLabel: 'Chụp ảnh kỷ niệm & ghép nhạc xuân',
    modernEffect: 'Lưu khoảnh khắc vào Nhật ký Tết và nhận thêm xu.',
  },
];

export const REGIONAL_CUSTOMS: RegionalCustom[] = [
  {
    id: 'bac',
    regionName: 'Miền Bắc',
    flowers: 'Ở nhiều nơi: hoa đào, quất cảnh',
    dishes: 'Một số món thường gặp: bánh chưng, thịt đông, dưa hành, canh bóng',
    rituals: 'Một số gia đình cúng tất niên, xin chữ hoặc đi lễ chùa đầu năm.',
    meaning: 'Đây là vài nét thường gặp; phong tục thay đổi theo địa phương và từng gia đình.',
  },
  {
    id: 'trung',
    regionName: 'Miền Trung',
    flowers: 'Tùy địa phương: hoa mai vàng, hoa cúc',
    dishes: 'Một số món thường gặp: bánh tét, dưa món, nem chua, thịt ngâm nước mắm',
    rituals: 'Một số nơi dựng cây nêu; nghi lễ và mâm cỗ tùy phong tục địa phương, gia đình.',
    meaning: 'Phong tục miền Trung đa dạng theo địa phương; mỗi gia đình có cách chuẩn bị riêng.',
  },
  {
    id: 'nam',
    regionName: 'Miền Nam',
    flowers: 'Nhiều gia đình chọn hoa mai vàng hoặc vạn thọ',
    dishes: 'Một số món thường gặp: bánh tét nhân đậu thịt, thịt kho hột vịt, khổ qua nhồi thịt',
    rituals: 'Mâm ngũ quả có nhiều cách bày; một số nhà chọn mãng cầu, dừa, đu đủ, xoài, có nhà thêm sung. Cách đọc vui “cầu vừa đủ xài” cũng có nhiều dị bản.',
    meaning: 'Món ăn, cách bày mâm và lời chúc có nhiều biến thể giữa các tỉnh thành và từng gia đình.',
  },
];

export const EXPLORE_LOCATIONS: ExploreLocation[] = [
  {
    id: 'lang-que',
    name: 'Làng Quê',
    subtitle: 'Đình làng & giếng nước',
    description: 'Nghe tiếng trống hội xuân và ghé thăm sân đình gói bánh tập thể.',
    rewardItem: 'Lá dong tươi',
    warmthBonus: 12,
  },
  {
    id: 'cho-tet',
    name: 'Chợ Tết',
    subtitle: 'Sắc hoa & hương quà quê',
    description: 'Chọn cành đào, câu đối đỏ và trò chuyện cùng bà con tiểu thương.',
    rewardItem: 'Câu đối đỏ',
    warmthBonus: 15,
  },
  {
    id: 'pho-co',
    name: 'Khu Phố Cổ',
    subtitle: 'Miền Trung • Đèn lồng & mái ngói rêu',
    description:
      'Ngày Tết miền Trung trời se lạnh, thưởng thức dưa món giòn đậm đà cùng mứt gừng cay ấm bên đòn bánh tét giữ trọn hương vị sum vầy.',
    rewardItem: 'Dưa món & Mứt gừng',
    warmthBonus: 18,
  },
  {
    id: 'cung-dinh',
    name: 'Cung Đình',
    subtitle: 'Di sản văn hóa xưa',
    description: 'Chiêm ngưỡng nghi thức lễ Tết cổ truyền và nhã nhạc cung đình.',
    rewardItem: 'Ấn phẩm Hoàng thành',
    warmthBonus: 25,
  },
  {
    id: 'cho-noi',
    name: 'Chợ Nổi',
    subtitle: 'Miền Nam • Ghe hoa & mâm ngũ quả',
    description:
      'Ghe xuồng tấp nập trên sông; chọn trái cây bày mâm ngũ quả Cầu - Dừa - Đủ - Xoài và nghe đờn ca tài tử.',
    rewardItem: 'Củ kiệu & Thịt kho',
    warmthBonus: 20,
  },
];

export const COLLECTION_CATALOG: CollectionEntry[] = [
  {
    id: 'col-banh-chung',
    category: 'banh',
    name: 'Bánh chưng xanh',
    description: 'Chiếc bánh vuông vức gói trọn hương vị nếp cái hoa vàng.',
    unlockHint: 'Hoàn thành nấu bánh hoặc nhiệm vụ Gói bánh.',
  },
  {
    id: 'col-cau-doi',
    category: 'cau-doi',
    name: 'Câu đối "Phúc Lộc Thọ"',
    description: 'Nét mực tàu trên giấy điều đỏ chúc gia đạo an khang.',
    unlockHint: 'Khám phá Chợ Tết hoặc treo câu đối trong nhà.',
  },
  {
    id: 'col-hoa-dao',
    category: 'hoa',
    name: 'Cành đào Nhật Tân',
    description: 'Sắc hồng dịu dàng báo hiệu mùa xuân miền Bắc.',
    unlockHint: 'Treo phụ kiện lên cây đào hoặc tìm được lá dong ở Sân Đình.',
  },
  {
    id: 'col-ao-dai',
    category: 'trang-phuc',
    name: 'Áo dài gấm truyền thống',
    description: 'Trang phục du xuân thanh lịch cho cả gia đình.',
    unlockHint: 'Đạt mốc tương tác với Gia đình ảo.',
  },
  {
    id: 'col-mam-ngu-qua',
    category: 'do-tet',
    name: 'Mâm ngũ quả sum vầy',
    description: 'Năm sắc quả tươi tượng trưng cho ngũ phúc đầu năm.',
    unlockHint: 'Hoàn thành nhiệm vụ Bày mâm ngũ quả.',
  },
];

export const VIRTUAL_FAMILY: VirtualFamilyMember[] = [
  {
    id: 'ong-ba',
    name: 'Ông Bà',
    role: 'Người chia sẻ ký ức gia đình',
    avatar: '👴👵',
    milestones: [
      { level: 1, title: 'Chuyện bếp hồng', story: 'Ông bà kể lại những đêm thức canh nồi bánh chưng thời xưa.' },
      { level: 2, title: 'Lời chúc đầu năm', story: 'Ông bà trao phong bao lì xì đỏ cùng lời dặn dò ấm áp.' },
    ],
  },
  {
    id: 'cha-me',
    name: 'Cha Mẹ',
    role: 'Người vun vén tổ ấm',
    avatar: '👨👩',
    milestones: [
      { level: 1, title: 'Chợ hoa sáng sớm', story: 'Cùng cha mẹ chọn cành hoa tươi nhất cho phòng khách.' },
      { level: 2, title: 'Bữa cơm tất niên', story: 'Cả nhà quây quần bên mâm cơm nóng hổi chiều 30 Tết.' },
    ],
  },
  {
    id: 'anh-em',
    name: 'Anh Chị Em',
    role: 'Người khuấy động không khí',
    avatar: '🧑👧',
    milestones: [
      { level: 1, title: 'Treo câu đối', story: 'Cùng nhau căn chỉnh từng dây đèn lồng và câu đối đỏ.' },
      { level: 2, title: 'Đêm Giao thừa', story: 'Đếm ngược cùng nhau và gửi lời chúc tới bạn bè khắp nơi.' },
    ],
  },
];

export const TET_THEME_CARDS: TetThemeCard[] = [
  {
    id: 'tet-lang-que',
    name: 'Tết Làng Quê',
    tagline: 'Bình dị bên sân gạch, khói bếp và tiếng cười trẻ nhỏ.',
    accentClass: 'border-emerald-500 bg-emerald-50/90 text-emerald-950',
    highlight: 'Phù hợp với Nhà Quê & phong cách truyền thống',
  },
  {
    id: 'tet-nha-pho',
    name: 'Tết Nhà Phố',
    tagline: 'Rộn ràng sắc đèn, hiện đại mà vẫn giữ trọn tình thân.',
    accentClass: 'border-red-500 bg-red-50/90 text-red-950',
    highlight: 'Phù hợp với Nhà Phố & trang trí hiện đại',
  },
  {
    id: 'tet-mien-nui',
    name: 'Tết Miền Núi',
    tagline: 'Lấy cảm hứng từ hoa mận và sắc xuân vùng cao.',
    accentClass: 'border-amber-600 bg-amber-50/90 text-amber-950',
    highlight: 'Một chủ đề gợi cảm hứng; mỗi cộng đồng có phong tục riêng',
  },
];

export const FULL_FESTIVE_ITEMS: PlacedItem[] = [
  {
    id: 'quat-1',
    name: 'Cây quất nhỏ',
    imageUrl: '/images/items/quat.png',
    posX: 38,
    posY: 49,
    defaultPosX: 38,
    defaultPosY: 49,
    zIndex: 12,
    isReady: true,
  },
  {
    id: 'quat-2',
    name: 'Cây quất sân trước',
    imageUrl: '/images/items/quat.png',
    posX: 33,
    posY: 65,
    defaultPosX: 33,
    defaultPosY: 65,
    zIndex: 18,
    isReady: true,
  },
  {
    id: 'dao-left',
    name: 'Cây đào đón xuân',
    imageUrl: '/images/items/dao.png',
    posX: 20,
    posY: 57,
    defaultPosX: 20,
    defaultPosY: 57,
    zIndex: 15,
  },
  {
    id: 'mai-1',
    name: 'Cây mai vàng',
    imageUrl: '/images/items/mai.png',
    posX: 52,
    posY: 73,
    defaultPosX: 52,
    defaultPosY: 73,
    zIndex: 22,
  },
  {
    id: 'dao-1',
    name: 'Cây đào phai',
    imageUrl: '/images/items/dao.png',
    posX: 80,
    posY: 61,
    defaultPosX: 80,
    defaultPosY: 61,
    zIndex: 19,
  },
  {
    id: 'bo-ban-ghe-full',
    name: 'Bộ bàn ghế phòng khách',
    imageUrl: '/images/items/bo-ban-ghe.png',
    posX: 66,
    posY: 66,
    defaultPosX: 66,
    defaultPosY: 66,
    zIndex: 20,
    isReady: true,
  },
  {
    id: 'den-long-full',
    name: 'Đèn lồng đỏ',
    imageUrl: '/images/items/den-long.png',
    posX: 50,
    posY: 50,
    defaultPosX: 50,
    defaultPosY: 50,
    zIndex: 25,
  },
  {
    id: 'cau-doi-full',
    name: 'Câu đối đỏ',
    imageUrl: '/images/items/cau-doi-do.png',
    posX: 65,
    posY: 34,
    defaultPosX: 65,
    defaultPosY: 34,
    zIndex: 16,
  },
];
