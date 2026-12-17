// 內容檔：相簿裡所有的文字和標記都在這裡，改完存檔重新整理頁面就會看到。
// 照片一律用 Drive 檔名（例如 'DSC07530'）來指，檔名清單在 photos.js。
// 目前都是占位文字，寫好再換掉就可以。

// 序言：一個字串是一段。
export const preface = [
  '（序言占位）那天的燈很暖，妳的手有一點冰。',
  '（序言占位）這本相簿，想把快門底下的我們，一頁一頁收好，留給以後的妳和我。',
];

// 章節：依拍攝順序排列。title 是章名草稿，photos 是這一章的照片檔名。
export const chapters = [
  {
    title: '舊書房裡，第一次並肩',
    photos: ['DSC07530', 'DSC07546', 'DSC07562', 'DSC07564', 'DSC07574', 'DSC07578'],
  },
  {
    title: '白色房間裡的小幸福',
    photos: ['DSC07622', 'DSC07651', 'DSC07666', 'DSC07740', 'DSC07745', 'DSC07747', 'DSC07748', 'DSC07753'],
  },
  {
    title: '白紗、捧花，和一點點調皮',
    photos: [
      'DSC07789', 'DSC07803', 'DSC07804', 'DSC07815', 'DSC07817', 'DSC07826',
      'DSC07837', 'DSC07841', 'DSC07849', 'DSC07866', 'DSC07871', 'DSC07895',
    ],
  },
  {
    title: '深藍色的晚上',
    photos: [
      'DSC07927', 'DSC07933', 'DSC07934', 'DSC07936', 'DSC07939', 'DSC07941',
      'DSC07950', 'DSC07961', 'DSC07964', 'DSC07965', 'DSC07967', 'DSC07974',
    ],
  },
];

// 註解：每張照片一句。沒寫到的照片會顯示 defaultCaption。
export const defaultCaption = '（註解占位）這一張，留給我們之間的小事。';
export const captions = {
  DSC07530: '（註解占位）例如：這張妳說腳很痛，但笑得最好看。',
};

// 天數文案：平常日顯示在首頁，{n} 會換成結婚第幾天。
export const dayCounterText = '我們結婚第 {n} 天';

// 週年文案：每年 5/2 顯示，{n} 會換成第幾週年。
export const anniversaryText = '（週年文案占位）結婚 {n} 週年，謝謝妳還在我身邊。';

// 隱藏留言：♡ 連點五下才看得到。
export const hiddenMessage = '（隱藏留言占位）被妳發現了，這是只寫給妳的話。';

// 分享圖：傳到 LINE 時的預覽圖。換掉時，index.html 的 og:image 也要換成同一張（node --test 會檢查）。
export const shareImage = 'DSC07530';

// 封面候選：首頁隨機封面只從這幾張抽。
export const coverCandidates = ['DSC07530', 'DSC07562', 'DSC07745', 'DSC07837', 'DSC07871'];

// 封面區塊文案。
export const coverText = {
  anotherLabel: '再看一張',
};

// 隱藏照片：♡ 彩蛋才會出現的那一張，留空 '' 代表還沒指定。
export const hiddenPhoto = '';

// ♡ 彩蛋文案與無障礙標籤。
export const heartText = {
  buttonSymbol: '♡',
  buttonLabel: '點一下送出愛心',
  reducedMotionFeedback: '悄悄送出一顆愛心 ♡',
  unlockedFeedback: '打開了只給妳的小祕密 ♡',
  dialogLabel: '隱藏留言',
  heading: '只給妳的小祕密',
  closeLabel: '關閉隱藏留言',
};

// 燈箱文案與無障礙標籤。
export const lightboxText = {
  dialogLabel: '照片燈箱',
  closeLabel: '關閉燈箱',
  prevLabel: '上一張照片',
  nextLabel: '下一張照片',
  counterTemplate: '{current} / {total}',
};

// PWA 設定：單一文字與圖示路徑來源，manifest.webmanifest 須與此保持一致（node --test 會檢查）。
export const pwaConfig = {
  name: '快門下的我們',
  shortName: '我們',
  description: '把快門底下的我們，一頁一頁收好。送給妳。',
  themeColor: '#fbf6ef',
  backgroundColor: '#fbf6ef',
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};
