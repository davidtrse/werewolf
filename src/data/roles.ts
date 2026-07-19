import type { RoleDefinition } from '../types'

export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    id: 'villager',
    name: 'Dân làng',
    team: 'village',
    description:
      'Không có khả năng đặc biệt. Ban ngày dùng lý lẽ và lá phiếu để tìm ra Sói.',
    actionType: 'none',
    nightOrder: 1000,
  },
  {
    id: 'cursed',
    name: 'Bán Sói / Người bị nguyền',
    team: 'village',
    description:
      'Ban đầu thuộc phe Dân làng. Nếu bị Sói cắn trúng, thay vì chết sẽ biến thành Sói và gia nhập phe Sói. Đêm sau khi bầy Sói thức dậy, quản trò nên khéo léo chạm vào người này để báo riêng rằng họ đã hoá Sói.',
    actionType: 'none',
    nightOrder: 1,
    passive: ['cursedConvert'],
  },
  {
    id: 'wolf',
    name: 'Sói',
    team: 'wolf',
    description:
      'Mỗi đêm, cùng các Sói khác thức dậy và chọn một người để cắn chết.',
    actionType: 'wolfKill',
    nightOrder: 1,
  },
  {
    id: 'alpha-wolf',
    name: 'Sói Chúa',
    team: 'wolf',
    description:
      'Thức dậy cùng bầy Sói để chọn nạn nhân. Một lần duy nhất trong ván, thay vì giết, có thể biến nạn nhân thành Sói (nạn nhân sống nhưng bí mật gia nhập phe Sói).',
    actionType: 'wolfKill',
    nightOrder: 0,
    passive: ['alphaConvert'],
  },
  {
    id: 'white-wolf',
    name: 'Sói Trắng',
    team: 'wolf',
    description:
      'Cách một đêm lại thức riêng một mình, có thể giết một Sói khác. Chơi một mình: chỉ thắng khi là người duy nhất còn sống sót.',
    actionType: 'whiteWolf',
    nightOrder: 1,
    everyOtherNight: true,
  },
  
  {
    id: 'guard',
    name: 'Bảo vệ',
    team: 'village',
    description:
      'Mỗi đêm chọn một người để bảo vệ khỏi Sói (không được chọn trùng người vừa bảo vệ đêm trước).',
    actionType: 'guard',
    nightOrder: 2,
  },
  {
    id: 'witch',
    name: 'Phù thủy',
    team: 'village',
    description:
      'Có một bình thuốc cứu (giải cứu nạn nhân của Sói) và một bình thuốc độc (giết một người bất kỳ), mỗi loại chỉ dùng được một lần trong ván.',
    actionType: 'witch',
    nightOrder: 3,
  },
  {
    id: 'seer',
    name: 'Tiên tri',
    team: 'village',
    description: 'Mỗi đêm được soi để biết một người chơi có phải là Sói hay không.',
    actionType: 'seer',
    nightOrder: 4,
  },
  {
    id: 'hunter',
    name: 'Thợ săn',
    team: 'village',
    description:
      'Mỗi đêm được hỏi trước: nếu qua đời, muốn bắn theo ai. Chỉ có hiệu lực nếu chết vào ban đêm — nếu bị dân làng treo cổ ban ngày thì không ai chết theo.',
    actionType: 'hunter',
    nightOrder: 5,
    passive: ['hunterRevenge'],
  },
  {
    id: 'cupid',
    name: 'Cupid',
    team: 'village',
    description:
      'Chỉ đêm đầu tiên, chọn hai người trở thành một cặp đôi. Nếu một người trong cặp chết, người còn lại chết theo vì đau khổ.',
    actionType: 'cupid',
    nightOrder: -1,
    oncePerGame: true,
  },
  {
    id: 'harlot',
    name: 'Gái điếm',
    team: 'village',
    description:
      'Mỗi đêm bí mật đi thăm một người. Nếu người đó bị Sói giết trong đêm, Gái điếm cũng chết theo.',
    actionType: 'harlot',
    nightOrder: 10,
  },
  {
    id: 'strongman',
    name: 'Lực Sỹ',
    team: 'village',
    description:
      'Nếu bị Sói cắn, không chết ngay mà sống sót thêm 1 ngày nữa — sẽ tắt thở khi kết quả đêm kế tiếp được công bố (trừ khi đêm đó lại được Bảo vệ/Phù thủy/Già Làng cứu).',
    actionType: 'none',
    nightOrder: 10,
    oncePerGame: true,
    passive: ['delayedWolfBite'],
  },
  {
    id: 'sick-patient',
    name: 'Con Bệnh',
    team: 'village',
    description:
      'Nếu bị Sói giết, đêm kế tiếp bầy Sói không thể giết được ai (bị phong ấn 1 đêm).',
    actionType: 'none',
    nightOrder: 10,
    oncePerGame: true,
    passive: ['sealsWolvesOnDeath'],
  },
  {
    id: 'village-chief',
    name: 'Trưởng Làng',
    team: 'village',
    description:
      'Khi biểu quyết ban ngày, lá phiếu của Trưởng Làng được tính là 2 phiếu (quản trò tự cộng khi kiểm phiếu ngoài đời trước khi nhập kết quả vào app).',
    actionType: 'none',
    oncePerGame: true,
    nightOrder: 10,
  },
  {
    id: 'little-girl',
    name: 'Cô Bé Tí Hí',
    team: 'village',
    description:
      'Từ đêm thứ 2, được hé mắt nhìn trộm khi bầy Sói thức dậy. Nếu bị Sói phát hiện, chết ngay lập tức (Sói không tốn lượt cắn để giết) — cái chết này Bảo vệ không che được, Phù thủy không dùng bình cứu được.',
    actionType: 'littleGirl',
    nightOrder: 7,
    activeFromNight: 2,
  },
  {
    id: 'elder',
    name: 'Già Làng',
    team: 'village',
    description: 'Tránh được 1 lần cắn của Sói trong suốt ván.',
    actionType: 'none',
    oncePerGame: true,
    nightOrder: 10,
    passive: ['elderImmunity'],
  },
  {
    id: 'tanner',
    name: 'Chán Đời',
    team: 'neutral',
    description:
      'Phe thứ ba, không thuộc phe Sói hay Dân làng, không có khả năng đặc biệt ban đêm. Chỉ thắng khi bị dân làng treo cổ (vote) vào ban ngày — nếu điều đó xảy ra, Chán Đời thắng ngay lập tức bất kể phe nào khác đang chiếm ưu thế.',
    actionType: 'none',
    nightOrder: 1000,
    passive: ['winsIfLynched'],
  },
]
