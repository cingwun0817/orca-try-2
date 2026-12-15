// 純邏輯模組：不碰 DOM，是唯一的測試接縫。
// ponytail: 結婚天數、週年、隨機抽選各自在 #5、#7 補上。

// 入口密碼：去掉非數字字元後等於結婚日
export const checkPassword = (input) => String(input).replace(/\D/g, '') === '20170502';
