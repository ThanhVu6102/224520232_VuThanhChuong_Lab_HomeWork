export interface ProfileCard {
  profileId: string;
  name: string;
  age: number;
  vibe: string;
  bio: string;
  rule: string;
  accent: string;
}

export const DEFAULT_PROFILES: ProfileCard[] = [
  {
    profileId: 'p-01',
    name: 'Minh Anh',
    age: 22,
    vibe: 'Cà phê đêm & Rooftop Talk',
    bio: 'Thích đi dạo phố đi bộ lúc 10h tối, nghe indie và nói chuyện về vũ trụ.',
    rule: 'Không hỏi "mình là gì của nhau" trước buổi hẹn thứ 3.',
    accent: '#ec4899',
  },
  {
    profileId: 'p-02',
    name: 'Gia Huy',
    age: 24,
    vibe: 'Roadtrip Đà Lạt cuối tuần',
    bio: 'Chụp ảnh phim 35mm, pha pour-over chuẩn gu, chạy xe máy cực êm.',
    rule: 'Đi chơi hết mình, thứ Hai ai về deadline người nấy.',
    accent: '#38bdf8',
  },
  {
    profileId: 'p-03',
    name: 'Thảo Vy',
    age: 21,
    vibe: 'Boardgame & Matcha Latte',
    bio: 'Chiến thần Ma Sói, thích thử quán ăn mới ở quận 1 và quận 3.',
    rule: 'Chia bill rõ ràng, vui vẻ không ràng buộc.',
    accent: '#a855f7',
  },
  {
    profileId: 'p-04',
    name: 'Quốc Bảo',
    age: 23,
    vibe: 'Phim chiếu rạp suất khuya',
    bio: 'Fan cứng Nolan và A24, review phim siêu có tâm sau mỗi buổi xem.',
    rule: 'Không spoil phim, không ghost sau khi hẹn giờ.',
    accent: '#f59e0b',
  },
  {
    profileId: 'p-05',
    name: 'Khánh Linh',
    age: 22,
    vibe: 'Workshop gốm & Acoustic',
    bio: 'Cuối tuần làm gốm hoặc đi nghe live acoustic ở quán nhỏ yên tĩnh.',
    rule: 'Ưu tiên kết nối thật, nói không với drama.',
    accent: '#10b981',
  },
];
