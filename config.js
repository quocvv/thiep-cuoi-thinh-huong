/**
 * Cấu hình nội dung thiệp cưới online
 * Chỉnh sửa thông tin tại đây để cập nhật toàn bộ thiệp mà không cần sửa HTML/JS.
 */
window.WEDDING_CONFIG = {
  pageTitle: "Phạm Văn Thịnh ♥ Nguyễn Lan Hương | Thiệp Cưới Online",

  // Dán link Web App Google Apps Script vào đây để nhận RSVP & Sổ lưu bút về Google Sheets
  // (Hướng dẫn cài đặt 2 phút trong file google-apps-script.gs)
  backendUrl: "",

  couple: {
    groomShort: "Phạm Thịnh",
    brideShort: "Lan Hương",
    groomFull: "Phạm Văn Thịnh",
    brideFull: "Nguyễn Lan Hương",
    groomRole: "Út Nam",
    brideRole: "Út Nữ",
    groomBio:
      "Tính cách hài hước, vui vẻ và luôn mang tiếng cười đến mọi người.",
    brideBio:
      "Là người chăm chỉ, kiên nhẫn và luôn giữ nụ cười trên môi. Thích nấu ăn và dành thời gian cho gia đình.",
    groomPhone: "0345476563",
    bridePhone: "0345818697",
  },

  families: {
    groom: {
      parentsTitle: "Ông Bà",
      father: "Phạm Văn Dư",
      mother: "Nguyễn Thị Len",
      address: "Thôn Canh Hoạch, xã Tiên Hoa, tỉnh Hưng Yên",
    },
    bride: {
      parentsTitle: "Ông Bà",
      father: "Nguyễn Văn Tưởng",
      mother: "Tô Thị Oanh",
      address: "TDP Mật Sơn, P. Chu Văn An, TP. Hải Phòng",
    },
  },

  ceremony: {
    // ISO date string cho bộ đếm ngược
    targetDateISO: "2027-01-17T09:30:00+07:00",
    coverDateLabel: "Chủ nhật, 17 tháng 1, 2027 · 09:30 AM",
    coverInviteText:
      "Kính mời Bạn & người thương đến dự buổi tiệc chung vui cùng gia đình",
    title: "Lễ Thành Hôn",
    time: "09:30",
    dayOfWeek: "CHỦ NHẬT",
    day: "17",
    month: "THÁNG 01",
    year: "2027",
    lunarDate: "(Tức ngày 10 tháng 12 năm Bính Ngọ)",
    calendarYear: 2027,
    calendarMonth: 1, // 1 = Tháng 1
    calendarHighlightDay: 17,
    calendarSubtitle: "Chủ nhật, 09:30 AM",
  },

  invitationPoem: [
    "Trọn một lời hẹn",
    "vẹn một đời thương",
  ],
  invitationBody: [
    "Trân trọng mời bạn đến dự",
    "Lễ Thành Hôn của chúng mình",
    "và cùng chia sẻ niềm hạnh phúc trọn vẹn nhất.",
  ],

  timeline: [
    { time: "07:00", title: "Đón khách", icon: "welcome" },
    { time: "11:00", title: "Lễ thành hôn", icon: "rings" },
    { time: "11:30", title: "Chụp ảnh lưu niệm", icon: "camera" },
    { time: "12:00", title: "Khai tiệc", icon: "toast" },
  ],

  story: {
    sinceYear: "2027",
    subtitle: "Hành trình yêu thương của chúng mình",
    photo:
      "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/7b1bf012-9dee-4b85-9fce-b0bd6ca529ec.webp",
    quote:
      "Từ những ngày bình yên giản dị đến khoảnh khắc nắm tay nhau bước sang chương mới của cuộc đời.",
  },

  dressCode: {
    description:
      "Quý khách vui lòng mặc trang phục lịch sự. Các gam màu pastel nhẹ nhàng được khuyến khích.",
    colors: [
      { name: "Be", hex: "#F5E6D3" },
      { name: "Trắng", hex: "#FFFFFF" },
      { name: "Hồng Pastel", hex: "#F4C2C2" },
    ],
  },

  gallery: [
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/c48212e4-0890-4343-a635-4194a53276fd.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/3c098e2f-b192-4fea-9810-50a0e102a14c.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/7c147560-3a8a-41f3-b150-a0adf66008dd.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/89422b20-8658-46e7-9095-82018cfcd2cc.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/281bc043-4edd-4007-88a5-ff2a820f06a8.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/642b4f6d-ecee-4480-8f44-b2641bb28b69.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/4b4fe7e8-4561-4e67-9423-1077f31c8e81.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/b4dc55ce-4c87-4e43-98f2-c12f167f0240.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/e4f2d7f6-de64-4c93-b7c8-0248d873978b.webp",
    "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/c7e50d8b-357f-48aa-9e34-795189260c4a.webp",
  ],

  locations: [
    {
      label: "Lễ Thành Hôn · Nhà Trai",
      address: "Tư gia nhà trai, Thôn Canh Hoạch, xã Tiên Hoa, tỉnh Hưng Yên",
      time: "Chủ Nhật, 17/01/2027 · 09:30",
      mapLink: "https://maps.app.goo.gl/sLncGcD7VGeZRg8b6",
      embedQuery: "Thôn Canh Hoạch, xã Tiên Hoa, tỉnh Hưng Yên",
    },
    {
      label: "Tư Gia · Nhà Gái",
      address: "Tư gia nhà gái, TDP Mật Sơn, P. Chu Văn An, TP. Hải Phòng",
      time: "Chủ Nhật, 17/01/2027",
      mapLink: "https://maps.app.goo.gl/unAwuxbUoyLMdAcLA",
      embedQuery: "TDP Mật Sơn, P. Chu Văn An, TP. Hải Phòng",
    },
  ],

  bankAccounts: {
    groom: {
      sideLabel: "Nhà trai",
      bankName: "MBBank",
      bankBin: "970422", // MB Bank VietQR code
      accountNumber: "140720036789",
      accountName: "PHAM VAN THINH",
    },
    bride: {
      sideLabel: "Nhà gái",
      bankName: "BIDV",
      bankBin: "970418", // BIDV VietQR code
      accountNumber: "4610214999",
      accountName: "NGUYEN LAN HUONG",
    },
  },

  ending: {
    photo:
      "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/7c147560-3a8a-41f3-b150-a0adf66008dd.webp",
    lines: [
      "Cảm ơn bạn đã ghé thăm tấm thiệp nhỏ này.",
      "Sự hiện diện và lời chúc của bạn",
      "là món quà ý nghĩa nhất với chúng mình.",
    ],
    signOff: "With love",
    signature: "Thịnh & Hương",
  },

  media: {
    musicUrl:
      "https://assets.ngaychungdoi.com/mp3/5f4c5139-a13a-4ff0-82a2-e3a61240042f.mp3",
    bgPattern:
      "https://assets.ngaychungdoi.com/card-assets/theme-backgrounds/long-phung/background.webp",
    dragonImg:
      "https://assets.ngaychungdoi.com/card-assets/theme-backgrounds/long-phung/rong.webp",
    phoenixImg:
      "https://assets.ngaychungdoi.com/card-assets/theme-backgrounds/long-phung/phuong.webp",
    coverBallroom: "assets/cover-ballroom.jpg",
    coupleMusicBox: "assets/couple-musicbox.jpg",
    // Ảnh nền Hero full-bleed (bạn có thể đổi sang bất kỳ ảnh nào trong gallery)
    heroBgPhoto:
      "https://assets.ngaychungdoi.com/uploads/4f27d964-7e88-4d75-b2dc-e6ae8e153ed2/c48212e4-0890-4343-a635-4194a53276fd.webp",
  },
};
