export interface ShopItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  defaultPosition?: { posX: number; posY: number };
}

export interface DecorationBundle {
  id: string;
  name: string;
  description: string;
  price: number;
  itemIds: string[];
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'mai-vang', name: 'Cây mai vàng', price: 2500, imageUrl: '/images/items/mai.png' },
  { id: 'dao-phai', name: 'Cây đào phai', price: 3000, imageUrl: '/images/items/dao.png' },
  { id: 'cay-quat', name: 'Cây quất', price: 1800, imageUrl: '/images/items/quat.png' },
  { id: 'den-long', name: 'Đèn lồng đỏ', price: 800, imageUrl: '/images/items/den-long.png' },
  { id: 'cau-doi', name: 'Câu đối đỏ', price: 600, imageUrl: '/images/items/cau-doi-do.png' },
  {
    id: 'bo-ban-ghe',
    name: 'Bộ bàn ghế phòng khách',
    price: 4200,
    imageUrl: '/images/items/bo-ban-ghe.png',
    defaultPosition: { posX: 68, posY: 38 },
  },
];

export const DECORATION_BUNDLES: DecorationBundle[] = [
  {
    id: 'sac-xuan',
    name: 'Sắc Xuân Mai Vàng',
    description: 'Cây mai vàng và đèn lồng đỏ',
    price: 2800,
    itemIds: ['mai-vang', 'den-long'],
  },
  {
    id: 'dao-hong',
    name: 'Đào Hồng Đón Lộc',
    description: 'Cây đào phai và câu đối đỏ',
    price: 3000,
    itemIds: ['dao-phai', 'cau-doi'],
  },
  {
    id: 'sum-vay',
    name: 'Sân Nhà Sum Vầy',
    description: 'Cây quất, đèn lồng và câu đối',
    price: 2600,
    itemIds: ['cay-quat', 'den-long', 'cau-doi'],
  },
];

