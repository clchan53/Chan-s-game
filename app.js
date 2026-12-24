// 6歲兒童互動溫習網主程式（所有邏輯於瀏覽器端獨立執行）

// 本機儲存鍵名與每次溫習題數
const STORAGE_KEY = "kids_study_app_v1";
const QUESTIONS_PER_ROUND = 10;

// 科目設定對照表
const SUBJECT_CONFIG = {
  math: { name: "數學挑戰", badgeClass: "badge-math" },
  english: { name: "英文樂園", badgeClass: "badge-english" },
  chinese: { name: "中文天地", badgeClass: "badge-chinese" },
  science: { name: "科學探索", badgeClass: "badge-science" },
  fillblank: { name: "詞語填充", badgeClass: "badge-fillblank" },
  enfill: { name: "英文填充", badgeClass: "badge-enfill" }
};

// 科學科單元中繼資料
const SCIENCE_MODULES = {
  all: { label: "全部單元（10題）" },
  m1: { label: "M1 身體" },
  m2: { label: "M2 科技" },
  m3: { label: "M3 動植物" },
  m4: { label: "M4 地球" }
};

// 是非題固定選項文字
const TF_TRUE = "✓ True（正確）";
const TF_FALSE = "✗ False（錯誤）";

// 英文題庫（包含看圖／看中文選字與小一基礎文法，共 26 題）
const ENGLISH_BANK = [
  // 基礎生活單字（18 題）
  { category: "看圖選生字", emoji: "🍎", prompt: "「蘋果」的英文是哪一個？", answer: "apple", distractors: ["banana", "orange", "pear"], speakText: "apple", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🐶", prompt: "「小狗」的英文是哪一個？", answer: "dog", distractors: ["cat", "bird", "fish"], speakText: "dog", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🐱", prompt: "「小貓」的英文是哪一個？", answer: "cat", distractors: ["dog", "pig", "duck"], speakText: "cat", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🚌", prompt: "「巴士／公車」的英文是哪一個？", answer: "bus", distractors: ["car", "bike", "train"], speakText: "bus", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "☀️", prompt: "「太陽」的英文是哪一個？", answer: "sun", distractors: ["moon", "star", "cloud"], speakText: "sun", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "📖", prompt: "「書本」的英文是哪一個？", answer: "book", distractors: ["pen", "desk", "bag"], speakText: "book", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "✏️", prompt: "「鉛筆」的英文是哪一個？", answer: "pencil", distractors: ["eraser", "ruler", "book"], speakText: "pencil", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🍌", prompt: "「香蕉」的英文是哪一個？", answer: "banana", distractors: ["apple", "grape", "mango"], speakText: "banana", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🐟", prompt: "「魚」的英文是哪一個？", answer: "fish", distractors: ["bird", "frog", "duck"], speakText: "fish", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🐦", prompt: "「小鳥」的英文是哪一個？", answer: "bird", distractors: ["fish", "rabbit", "bear"], speakText: "bird", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🚗", prompt: "「汽車」的英文是哪一個？", answer: "car", distractors: ["bus", "ship", "plane"], speakText: "car", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🏠", prompt: "「房子」的英文是哪一個？", answer: "house", distractors: ["school", "park", "shop"], speakText: "house", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🌳", prompt: "「樹」的英文是哪一個？", answer: "tree", distractors: ["flower", "grass", "leaf"], speakText: "tree", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🥛", prompt: "「牛奶」的英文是哪一個？", answer: "milk", distractors: ["water", "juice", "tea"], speakText: "milk", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🥚", prompt: "「雞蛋」的英文是哪一個？", answer: "egg", distractors: ["bread", "cake", "rice"], speakText: "egg", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "⭐", prompt: "「星星」的英文是哪一個？", answer: "star", distractors: ["sun", "moon", "sky"], speakText: "star", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "🎒", prompt: "「書包」的英文是哪一個？", answer: "schoolbag", distractors: ["pencil", "chair", "table"], speakText: "schoolbag", speakAfterAnswer: false },
  { category: "看圖選生字", emoji: "☂️", prompt: "「雨傘」的英文是哪一個？", answer: "umbrella", distractors: ["hat", "coat", "shoes"], speakText: "umbrella", speakAfterAnswer: false },

  // 基礎小一文法（8 題，作答後才可朗讀完整句子，避免提前破題）
  { category: "基礎文法", emoji: "👦", prompt: "I ___ a boy.（我是一個男孩）", answer: "am", distractors: ["is", "are", "be"], speakText: "I am a boy.", speakAfterAnswer: true },
  { category: "基礎文法", emoji: "😊", prompt: "She ___ happy.（她很開心）", answer: "is", distractors: ["am", "are", "do"], speakText: "She is happy.", speakAfterAnswer: true },
  { category: "基礎文法", emoji: "🤝", prompt: "They ___ good friends.（他們是好朋友）", answer: "are", distractors: ["is", "am", "was"], speakText: "They are good friends.", speakAfterAnswer: true },
  { category: "基礎文法", emoji: "🎂", prompt: "He ___ six years old.（他六歲了）", answer: "is", distractors: ["am", "are", "has"], speakText: "He is six years old.", speakAfterAnswer: true },
  { category: "單複數練習", emoji: "🐱🐱", prompt: "Two ___（兩隻小貓）", answer: "cats", distractors: ["cat", "cates", "catses"], speakText: "Two cats", speakAfterAnswer: true },
  { category: "單複數練習", emoji: "🚌🚌🚌", prompt: "Three ___（三輛巴士）", answer: "buses", distractors: ["bus", "buss", "busies"], speakText: "Three buses", speakAfterAnswer: true },
  { category: "介詞練習", emoji: "📦🐱", prompt: "The cat is ___ the box.（小貓在盒子裡面）", answer: "in", distractors: ["on", "under", "to"], speakText: "The cat is in the box.", speakAfterAnswer: true },
  { category: "介詞練習", emoji: "📖🪑", prompt: "The book is ___ the desk.（書本在書桌上面）", answer: "on", distractors: ["in", "at", "by"], speakText: "The book is on the desk.", speakAfterAnswer: true }
];

// 中文題庫（包含無歧義量詞與基礎反義詞／生活常識，共 24 題）
const CHINESE_BANK = [
  // 量詞配搭（16 題，干擾項皆避免與該名詞構成另一組合理量詞）
  { category: "量詞配搭", emoji: "🐶", prompt: "一（　）小狗", answer: "隻", distractors: ["本", "張", "輛"] },
  { category: "量詞配搭", emoji: "📖", prompt: "一（　）書本", answer: "本", distractors: ["隻", "雙", "條"] },
  { category: "量詞配搭", emoji: "🚗", prompt: "一（　）汽車", answer: "輛", distractors: ["棵", "雙", "本"] },
  { category: "量詞配搭", emoji: "☂️", prompt: "一（　）雨傘", answer: "把", distractors: ["粒", "雙", "本"] },
  { category: "量詞配搭", emoji: "🌳", prompt: "一（　）大樹", answer: "棵", distractors: ["隻", "本", "雙"] },
  { category: "量詞配搭", emoji: "📄", prompt: "一（　）白紙", answer: "張", distractors: ["隻", "輛", "雙"] },
  { category: "量詞配搭", emoji: "🍎", prompt: "一（　）蘋果", answer: "個", distractors: ["雙", "張", "輛"] },
  { category: "量詞配搭", emoji: "🐟", prompt: "一（　）小魚", answer: "條", distractors: ["張", "本", "輛"] },
  { category: "量詞配搭", emoji: "✏️", prompt: "一（　）鉛筆", answer: "支", distractors: ["雙", "輛", "棵"] },
  { category: "量詞配搭", emoji: "🌸", prompt: "一（　）鮮花", answer: "朵", distractors: ["雙", "輛", "本"] },
  { category: "量詞配搭", emoji: "👟", prompt: "一（　）鞋子", answer: "雙", distractors: ["張", "棵", "本"] },
  { category: "量詞配搭", emoji: "👩‍🏫", prompt: "一（　）老師", answer: "位", distractors: ["雙", "輛", "棵"] },
  { category: "量詞配搭", emoji: "✈️", prompt: "一（　）飛機", answer: "架", distractors: ["本", "雙", "棵"] },
  { category: "量詞配搭", emoji: "👕", prompt: "一（　）衣服", answer: "件", distractors: ["本", "輛", "棵"] },
  { category: "量詞配搭", emoji: "🧢", prompt: "一（　）帽子", answer: "頂", distractors: ["本", "雙", "條"] },
  { category: "量詞配搭", emoji: "🏠", prompt: "一（　）房子", answer: "間", distractors: ["雙", "支", "朵"] },

  // 反義詞與基礎詞語（8 題）
  { category: "反義詞", emoji: "🐘🐜", prompt: "「大」的反義詞是什麼？", answer: "小", distractors: ["多", "長", "快"] },
  { category: "反義詞", emoji: "🦒🐭", prompt: "「高」的反義詞是什麼？", answer: "矮", distractors: ["瘦", "慢", "少"] },
  { category: "反義詞", emoji: "🧺", prompt: "「多」的反義詞是什麼？", answer: "少", distractors: ["短", "低", "小"] },
  { category: "反義詞", emoji: "🐇🐢", prompt: "「快」的反義詞是什麼？", answer: "慢", distractors: ["矮", "輕", "短"] },
  { category: "反義詞", emoji: "📏", prompt: "「長」的反義詞是什麼？", answer: "短", distractors: ["小", "少", "冷"] },
  { category: "反義詞", emoji: "🔥🧊", prompt: "「熱」的反義詞是什麼？", answer: "冷", distractors: ["暗", "舊", "慢"] },
  { category: "生活詞語", emoji: "🌅", prompt: "太陽早上從哪一邊升起？", answer: "東邊", distractors: ["西邊", "南邊", "北邊"] },
  { category: "生活詞語", emoji: "🌧️", prompt: "下雨天出門通常要帶什麼？", answer: "雨傘", distractors: ["太陽眼鏡", "游泳圈", "雪橇"] }
];

// 科學題庫（依據小一第一學期科學溫習工作紙 Modules 1–4 編寫，共 38 題）
const SCIENCE_BANK = [
  // Module 1：My Body（8 題）
  { module: "m1", category: "M1: My Body", emoji: "👀", prompt: "I use my eyes to ___.", zhHint: "我用眼睛來＿＿＿。", answer: "see", distractors: ["smell", "hear", "taste"], speakText: "I use my eyes to see.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m1", category: "M1: My Body", emoji: "👃", prompt: "I use my nose to ___.", zhHint: "我用鼻子來＿＿＿。", answer: "smell", distractors: ["see", "hear", "touch"], speakText: "I use my nose to smell.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m1", category: "M1: My Body", emoji: "👂", prompt: "I use my ears to ___.", zhHint: "我用耳朵來＿＿＿。", answer: "hear", distractors: ["see", "taste", "smell"], speakText: "I use my ears to hear.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m1", category: "M1: My Body", emoji: "👅", prompt: "I use my tongue to ___.", zhHint: "我用舌頭來＿＿＿。", answer: "taste", distractors: ["hear", "touch", "see"], speakText: "I use my tongue to taste.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m1", category: "M1: My Body", emoji: "✋", prompt: "I use my skin to ___.", zhHint: "我用皮膚來＿＿＿。", answer: "touch", distractors: ["taste", "smell", "hear"], speakText: "I use my skin to touch.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m1", category: "M1: My Body", emoji: "🦷", prompt: "Children have 20 ___ teeth.", zhHint: "小朋友有 20 顆＿＿＿牙（乳齒）。", answer: "baby", distractors: ["adult", "big", "water"], speakText: "Children have 20 baby teeth.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m1", category: "M1: My Body", emoji: "🥚🫧", prompt: "Egg experiment: A lot of ___ are on the eggshell in the beaker with vinegar.", zhHint: "雞蛋實驗：放了醋的燒杯裡，蛋殼上出現很多＿＿＿。", answer: "bubbles", distractors: ["flowers", "clouds", "leaves"], speakText: "A lot of bubbles are on the eggshell in the beaker with vinegar.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m1", category: "M1: My Body", emoji: "🧪🥚", prompt: "In the egg experiment, which beaker shows a lot of bubbles on the eggshell?", zhHint: "雞蛋實驗中，哪個燒杯裡的蛋殼會出現很多氣泡？", answer: "Beaker with vinegar", distractors: ["Beaker with water", "Empty beaker", "Beaker with ice"], speakText: "In the egg experiment, which beaker shows a lot of bubbles on the eggshell?", speakAfterAnswer: false, isTrueFalse: false },

  // Module 2：Technology in Our Daily Lives（10 題）
  { module: "m2", category: "M2: Technology", emoji: "📱", prompt: "True or False: Smartphones stop us from communicating with others.", zhHint: "是非題：智能手機會阻止我們與他人溝通。", answer: TF_FALSE, distractors: [TF_TRUE], speakText: "Smartphones stop us from communicating with others.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "💻📚", prompt: "True or False: We can use electronic products for learning.", zhHint: "是非題：我們可以用電子產品來學習。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "We can use electronic products for learning.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "🔉", prompt: "True or False: When using electronic products in public places, we should lower the volume.", zhHint: "是非題：在公眾地方使用電子產品時，我們應該調低音量。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "When using electronic products in public places, we should lower the volume.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "🪑📱", prompt: "True or False: We may feel back pain if we use electronic products in a poor posture.", zhHint: "是非題：如果以不良姿勢使用電子產品，我們可能會背痛。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "We may feel back pain if we use electronic products in a poor posture.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "🕑💻", prompt: "Using electronic products properly: Using them for long periods of time (e.g. until 2:00 AM) is proper.", zhHint: "是非題：長時間（例如用到凌晨兩點）使用電子產品是適當的。", answer: TF_FALSE, distractors: [TF_TRUE], speakText: "Using electronic products for long periods of time is proper.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "🎧🔉", prompt: "Using electronic products properly: Keeping the volume low is proper.", zhHint: "是非題：保持低音量是適當的做法。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "Keeping the volume low is proper.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "🖥️👀", prompt: "Using electronic products properly: Keeping a proper distance from the screen is proper.", zhHint: "是非題：與螢幕保持適當距離是適當的做法。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "Keeping a proper distance from the screen is proper.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "🙇📱", prompt: "Using electronic products properly: Using a smartphone with a rounded back is proper.", zhHint: "是非題：寒背（彎腰駝背）看手機是適當的做法。", answer: TF_FALSE, distractors: [TF_TRUE], speakText: "Using a smartphone with a rounded back is proper.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m2", category: "M2: Technology", emoji: "🚇🎧", prompt: "Which action shows GOOD manners when using electronic products in public places?", zhHint: "在公眾地方使用電子產品時，哪種行為有禮貌？", answer: "Wear headphones", distractors: ["Play videos loudly", "Speak loudly on the phone", "Turn volume to maximum"], speakText: "Which action shows good manners when using electronic products in public places?", speakAfterAnswer: false, isTrueFalse: false },
  { module: "m2", category: "M2: Technology", emoji: "🗣️🤫", prompt: "Which action shows GOOD manners on the phone in public places?", zhHint: "在公眾地方講電話時，哪種行為有禮貌？", answer: "Speak softly", distractors: ["Speak loudly on the phone", "Play videos loudly", "Shout to friends"], speakText: "Which action shows good manners on the phone in public places?", speakAfterAnswer: false, isTrueFalse: false },

  // Module 3：Animals and Plants in Hong Kong（9 題）
  { module: "m3", category: "M3: Animals & Plants", emoji: "🐶", prompt: "How does a dog move?", zhHint: "小狗怎樣移動？", answer: "walk", distractors: ["fly", "swim", "crawl"], speakText: "How does a dog move?", speakAfterAnswer: false, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "🐦", prompt: "How does a bird move?", zhHint: "小鳥怎樣移動？", answer: "fly", distractors: ["walk", "swim", "crawl"], speakText: "How does a bird move?", speakAfterAnswer: false, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "🐟", prompt: "How does a fish move in a pond?", zhHint: "魚兒在池塘裡怎樣移動？", answer: "swim", distractors: ["fly", "walk", "jump"], speakText: "How does a fish move in a pond?", speakAfterAnswer: false, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "🐶🥣", prompt: "Animals need ___, air and water to grow.", zhHint: "動物需要＿＿＿、空氣和水才能成長。", answer: "food", distractors: ["sunlight", "books", "toys"], speakText: "Animals need food, air and water to grow.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "🌱☀️", prompt: "Plants need ___, air and water to grow.", zhHint: "植物需要＿＿＿、空氣和水才能成長。", answer: "sunlight", distractors: ["food", "milk", "shoes"], speakText: "Plants need sunlight, air and water to grow.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "🌳👀", prompt: "What should we do when observing animals in a park?", zhHint: "在公園觀察動物時，我們應該怎樣做？", answer: "Observe carefully without touching them", distractors: ["Chase them", "Hurt them", "Feed them"], speakText: "What should we do when observing animals in a park?", speakAfterAnswer: false, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "📸🌸", prompt: "Which action is APPROPRIATE when observing plants?", zhHint: "觀察植物時，哪個行為是適當的？", answer: "Take photos of them", distractors: ["Eat the flowers", "Touch them", "Pull out the plants"], speakText: "Which action is appropriate when observing plants?", speakAfterAnswer: false, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "📝🌿", prompt: "Which other action is APPROPRIATE when observing plants?", zhHint: "觀察植物時，還有哪個行為是適當的？", answer: "Record how they change", distractors: ["Eat the flowers", "Touch them", "Pick the flowers"], speakText: "Which other action is appropriate when observing plants?", speakAfterAnswer: false, isTrueFalse: false },
  { module: "m3", category: "M3: Animals & Plants", emoji: "🌺🌴", prompt: "Which of the following is NOT a common plant in Hong Kong?", zhHint: "以下哪一種不是香港常見的植物？（依工作紙標準答案）", answer: "Coconut tree", distractors: ["Chinese Hibiscus", "Yellow Allamanda", "Hong Kong Orchid Tree"], speakText: "Which of the following is not a common plant in Hong Kong?", speakAfterAnswer: false, isTrueFalse: false },

  // Module 4 Unit 7：Getting to know the Earth（11 題）
  { module: "m4", category: "M4: The Earth", emoji: "☀️🌍", prompt: "What covers the Earth's surface? True or False: The Sun covers the Earth's surface.", zhHint: "是非題：太陽覆蓋著地球表面。", answer: TF_FALSE, distractors: [TF_TRUE], speakText: "Does the Sun cover the Earth's surface?", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "☁️🌍", prompt: "What covers the Earth's surface? True or False: Cloud covers the Earth's surface.", zhHint: "是非題：雲覆蓋著地球表面。", answer: TF_FALSE, distractors: [TF_TRUE], speakText: "Does cloud cover the Earth's surface?", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "⛰️🌍", prompt: "What covers the Earth's surface? True or False: Land covers the Earth's surface.", zhHint: "是非題：陸地覆蓋著地球表面。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "Does land cover the Earth's surface?", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "🌊🌍", prompt: "What covers the Earth's surface? True or False: Ocean covers the Earth's surface.", zhHint: "是非題：海洋覆蓋著地球表面。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "Does ocean cover the Earth's surface?", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "☄️🌍", prompt: "How does the atmosphere protect the Earth? True or False: It protects the Earth from meteors.", zhHint: "是非題：大氣層可以保護地球免受隕石撞擊。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "The atmosphere protects the Earth from meteors.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "🌡️🌍", prompt: "How does the atmosphere protect the Earth? True or False: It keeps the Earth warm.", zhHint: "是非題：大氣層可以讓地球保持溫暖。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "The atmosphere keeps the Earth warm.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "🌬️🌍", prompt: "How does the atmosphere protect the Earth? True or False: It provides air for the Earth.", zhHint: "是非題：大氣層為地球提供空氣。", answer: TF_TRUE, distractors: [TF_FALSE], speakText: "The atmosphere provides air for the Earth.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "🌍🌙", prompt: "How does the atmosphere protect the Earth? True or False: It keeps the distance with the moon.", zhHint: "是非題：大氣層用來保持地球與月球的距離。", answer: TF_FALSE, distractors: [TF_TRUE], speakText: "The atmosphere keeps the distance with the moon.", speakAfterAnswer: false, isTrueFalse: true },
  { module: "m4", category: "M4: The Earth", emoji: "🌊🌍", prompt: "___ covers more of the Earth's surface.", zhHint: "＿＿＿覆蓋了地球表面較大的面積。", answer: "Ocean", distractors: ["Land", "Atmosphere", "The Sun"], speakText: "Ocean covers more of the Earth's surface.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m4", category: "M4: The Earth", emoji: "⛰️🌍", prompt: "___ covers less of the Earth's surface.", zhHint: "＿＿＿覆蓋了地球表面較小的面積。", answer: "Land", distractors: ["Ocean", "Atmosphere", "Cloud"], speakText: "Land covers less of the Earth's surface.", speakAfterAnswer: true, isTrueFalse: false },
  { module: "m4", category: "M4: The Earth", emoji: "🌍", prompt: "Which planet do we live on? (\"This is the ___.\")", zhHint: "我們居住在哪一個星球？（這是＿＿＿。）", answer: "Earth", distractors: ["Ocean", "Land", "Atmosphere"], speakText: "This is the Earth.", speakAfterAnswer: true, isTrueFalse: false }
];

// 中文詞語填充：15 個指定詞語清單（依圖片編號順序）
const FILLBLANK_WORDS = [
  "蜜蜂", "叫醒", "活潑", "神奇", "喜歡",
  "怎樣", "運動", "追趕", "水果", "請求",
  "時候", "經過", "準時", "遊戲", "甚麼"
];

// 中文詞語填充題庫（每個詞語備有 2 句無歧義例句，共 30 句，每回合 15 題涵蓋全數 15 詞）
const FILLBLANK_BANK = [
  {
    word: "蜜蜂",
    sentences: [
      { emoji: "🐝🌸", before: "花園裡有一隻小", after: "在花朵上採蜜。", distractors: ["水果", "遊戲", "運動"] },
      { emoji: "🐝✨", before: "勤勞的小", after: "嗡嗡嗡地飛來飛去。", distractors: ["水果", "時候", "喜歡"] }
    ]
  },
  {
    word: "叫醒",
    sentences: [
      { emoji: "⏰👧", before: "每天早上，鬧鐘都會把小美", after: "。", distractors: ["經過", "喜歡", "準時"] },
      { emoji: "🛏️☀️", before: "媽媽輕輕拍拍弟弟，把他從睡夢中", after: "。", distractors: ["請求", "追趕", "運動"] }
    ]
  },
  {
    word: "活潑",
    sentences: [
      { emoji: "🐶✨", before: "這隻小狗很", after: "，整天在草地上跑來跑去。", distractors: ["準時", "甚麼", "經過"] },
      { emoji: "👧🎈", before: "妹妹性格開朗又", after: "，大家都很愛跟她玩。", distractors: ["怎樣", "時候", "水果"] }
    ]
  },
  {
    word: "神奇",
    sentences: [
      { emoji: "🪄🐇", before: "魔術師從空帽子裡變出一隻白兔，真是太", after: "了！", distractors: ["準時", "運動", "水果"] },
      { emoji: "🖌️✨", before: "這支", after: "的畫筆畫出來的東西都會動起來。", distractors: ["經過", "叫醒", "時候"] }
    ]
  },
  {
    word: "喜歡",
    sentences: [
      { emoji: "❤️🚲", before: "我最", after: "在週末和爸爸一起去公園騎單車。", distractors: ["經過", "準時", "甚麼"] },
      { emoji: "📚🦖", before: "哥哥很", after: "看恐龍圖書，每天都會讀一會兒。", distractors: ["叫醒", "請求", "時候"] }
    ]
  },
  {
    word: "怎樣",
    sentences: [
      { emoji: "🤔🗺️", before: "請問去圖書館應該", after: "走呢？", distractors: ["準時", "神奇", "蜜蜂"] },
      { emoji: "🧮🤔", before: "這道數學題有點難，你可以教我", after: "計算嗎？", distractors: ["活潑", "水果", "遊戲"] }
    ]
  },
  {
    word: "運動",
    sentences: [
      { emoji: "🏃‍♂️💪", before: "每天做適量的", after: "，身體才會強壯健康。", distractors: ["蜜蜂", "甚麼", "準時"] },
      { emoji: "⚽🏊", before: "跑步、游泳和打籃球都是很好的", after: "。", distractors: ["水果", "請求", "時候"] }
    ]
  },
  {
    word: "追趕",
    sentences: [
      { emoji: "🐱🦋", before: "小貓在草地上不停地", after: "一隻飛舞的蝴蝶。", distractors: ["準時", "神奇", "水果"] },
      { emoji: "🏃💨", before: "警察叔叔快步向前，終於", after: "上逃跑的小偷。", distractors: ["喜歡", "活潑", "遊戲"] }
    ]
  },
  {
    word: "水果",
    sentences: [
      { emoji: "🍎🍌", before: "蘋果、香蕉和橙子都是營養豐富的", after: "。", distractors: ["遊戲", "運動", "蜜蜂"] },
      { emoji: "🍇🍊", before: "晚飯後，媽媽切了一盤香甜的", after: "給大家吃。", distractors: ["蜜蜂", "時候", "怎樣"] }
    ]
  },
  {
    word: "請求",
    sentences: [
      { emoji: "🙏👩‍🏫", before: "小華禮貌地向老師", after: "幫忙，老師微笑著答應了。", distractors: ["經過", "追趕", "叫醒"] },
      { emoji: "✏️🙏", before: "弟弟因為忘記帶橡皮擦，只好", after: "同學借他用一下。", distractors: ["經過", "準時", "活潑"] }
    ]
  },
  {
    word: "時候",
    sentences: [
      { emoji: "🌧️☂️", before: "下雨的", after: "，出門記得要帶雨傘。", distractors: ["水果", "遊戲", "蜜蜂"] },
      { emoji: "🚦🚶", before: "過馬路的", after: "，我們要先看清楚左右兩邊的車輛。", distractors: ["運動", "神奇", "活潑"] }
    ]
  },
  {
    word: "經過",
    sentences: [
      { emoji: "🚶‍♂️🥐", before: "每天上學時，我都會", after: "一間香噴噴的麵包店。", distractors: ["準時", "活潑", "甚麼"] },
      { emoji: "🚌🌳", before: "巴士剛才", after: "公園門口，現在已經開遠了。", distractors: ["叫醒", "請求", "水果"] }
    ]
  },
  {
    word: "準時",
    sentences: [
      { emoji: "⌚🏫", before: "小明是個好學生，每天早上都會", after: "回到學校，從不遲到。", distractors: ["神奇", "水果", "甚麼"] },
      { emoji: "🚆⌚", before: "火車在上午九點", after: "開出，一分鐘也沒有延誤。", distractors: ["活潑", "喜歡", "蜜蜂"] }
    ]
  },
  {
    word: "遊戲",
    sentences: [
      { emoji: "🤸‍♂️🎲", before: "小息時，同學們在操場上一起玩捉迷藏", after: "。", distractors: ["水果", "蜜蜂", "時候"] },
      { emoji: "🧩😊", before: "這個拼圖", after: "很有趣，我和妹妹玩得很開心。", distractors: ["運動", "蜜蜂", "請求"] }
    ]
  },
  {
    word: "甚麼",
    sentences: [
      { emoji: "🎒❓", before: "你的書包裡裝著", after: "東西，怎麼這麼重？", distractors: ["準時", "經過", "運動"] },
      { emoji: "🍱❓", before: "請問你今天午餐想吃", after: "呢？", distractors: ["活潑", "叫醒", "經過"] }
    ]
  }
];

// 英文短文填充：考試範圍 8 個固定選項（對應 is (not) / am (not) / are (not) / has / have）
const ENFILL_OPTIONS = ["is", "is not", "am", "am not", "are", "are not", "has", "have"];

// 英文疑問詞填充：7 個固定選項（完全對應工作紙排列順序）
const QWORD_OPTIONS = ["What", "Where", "When", "Who", "Why", "How", "How old"];

// 英文短文填充：文法秘笈對照表
const ENFILL_GRAMMAR_TIPS = [
  "👤 I（我）→ 「是」用 am / am not ｜ 「有」用 have",
  "🐾 He / She / It / 單數名詞 → 「是」用 is / is not ｜ 「有」用 has",
  "👨‍👩‍👧‍👦 We / They / You / 複數（A and B）→ 「是」用 are / are not ｜ 「有」用 have",
  "🔎 留意上下文反義線索（如 small ↔ big、love ↔ afraid、early ↔ late），需要否定時記得加 not！"
];

// 英文疑問詞填充：疑問詞秘笈對照表
const QWORD_GRAMMAR_TIPS = [
  "❓ What（甚麼）→ 問事物、顏色、名稱（例如：green / mango / pencils）",
  "📍 Where（哪裡）→ 問地點、位置（例如：the library / in the classroom）",
  "⏰ When（何時）→ 問時間、日期（例如：in the morning / at ten o'clock / in October）",
  "👤 Who（誰）→ 問人物（例如：My dad / Miss Lam / My sister）",
  "💡 Why（為甚麼）→ 問原因，答句常見關鍵字 Because...",
  "🚌 How（怎樣）→ 問方法、交通工具、感受（例如：by school bus / happy / L-I-L-Y）",
  "🎂 How old（幾歲）→ 問年齡（例如：four years old / six years old）"
];

// 英文短文填充題庫（3 篇 10 格情境短文，共 30 題，對應模擬試題與考試範圍）
const ENFILL_STORIES = {
  s1: {
    title: "短文1：Amy 的小兔",
    items: [
      { emoji: "👧", before: "My name ", after: " Amy.", answer: "is", zhHint: "「My name（我的名字）」是單數，介紹名字用 is。" },
      { emoji: "🎂", before: "I ", after: " six years old.", answer: "am", zhHint: "主詞是 I（我），表示年齡要用 am。" },
      { emoji: "🐰🏠", before: "I ", after: " a small rabbit at home.", answer: "have", zhHint: "主詞是 I（我），表示「擁有」要用 have（不是 has）。" },
      { emoji: "🐰📏", before: "I have a small rabbit at home. It ", after: " big.", answer: "is not", zhHint: "前一句說兔子是 small（小），所以牠「不是」big → 用 is not。" },
      { emoji: "🐰👂", before: "It ", after: " long ears.", answer: "has", zhHint: "主詞是 It（單數動物），表示「有長耳朵」要用 has。" },
      { emoji: "👦👧🐰", before: "My brother and I ", after: " kind to our rabbit.", answer: "are", zhHint: "「My brother and I」是兩個人（複數），配 are。" },
      { emoji: "👫🐾", before: "My friends May and Roy ", after: " animal lovers too.", answer: "are", zhHint: "「May and Roy」是兩個人，表示「是愛動物的人」，用 are。" },
      { emoji: "🐠🏫", before: "They ", after: " a fish tank in their classroom.", answer: "have", zhHint: "主詞是 They（他們），表示「擁有一個魚缸」要用 have。" },
      { emoji: "😊🐾", before: "We ", after: " happy when we play with animals.", answer: "are", zhHint: "主詞是 We（我們），配形容詞 happy 要用 are。" },
      { emoji: "❤️🐰", before: "We love animals so we ", after: " afraid of them.", answer: "are not", zhHint: "前面說很愛動物（love animals），所以「不害怕」→ 用 are not。" }
    ]
  },
  s2: {
    title: "短文2：Tom 的校園",
    items: [
      { emoji: "👦", before: "Hello! My name ", after: " Tom.", answer: "is", zhHint: "「My name」是單數，介紹名字用 is。" },
      { emoji: "🎒", before: "I ", after: " a Primary 1 student.", answer: "am", zhHint: "主詞是 I（我），介紹身分要用 am。" },
      { emoji: "⏰🏫", before: "I always go to school early. I ", after: " late for school.", answer: "am not", zhHint: "前面說總是早到（early），所以「沒有遲到」→ I 配 am not。" },
      { emoji: "💙🎒", before: "I ", after: " a blue schoolbag.", answer: "have", zhHint: "主詞是 I（我），表示「擁有書包」要用 have。" },
      { emoji: "🧑✨", before: "My best friend Leo ", after: " tall and polite.", answer: "is", zhHint: "「My best friend Leo」是一個人（單數），配形容詞用 is。" },
      { emoji: "🐶🐶", before: "He ", after: " two cute puppies at home.", answer: "has", zhHint: "主詞是 He（單數），表示「有兩隻小狗」要用 has。" },
      { emoji: "👦👦🏫", before: "Leo and I ", after: " in Class 1A.", answer: "are", zhHint: "「Leo and I」是兩個人（複數），配 are。" },
      { emoji: "✨🏫", before: "Our classroom ", after: " dirty. It is very clean.", answer: "is not", zhHint: "後面說很乾淨（very clean），所以「不髒」→ 單數配 is not。" },
      { emoji: "👩‍🏫👨‍🏫", before: "Miss Chan and Mr. Wong ", after: " our teachers.", answer: "are", zhHint: "兩位老師是複數，表示「是我們的老師」要用 are。" },
      { emoji: "📚📖", before: "We ", after: " many storybooks in the reading corner.", answer: "have", zhHint: "主詞是 We（我們），表示「有很多故事書」要用 have。" }
    ]
  },
  s3: {
    title: "短文3：公園與寵物",
    items: [
      { emoji: "☀️🌳", before: "Today ", after: " Sunday. My family goes to the park.", answer: "is", zhHint: "「Today（今天）」是單數，配 is。" },
      { emoji: "👧⚽", before: "My sister Kitty ", after: " a red ball.", answer: "has", zhHint: "「My sister Kitty」是一個人（單數），表示「擁有」用 has。" },
      { emoji: "🐦💛", before: "Look at that bird! It ", after: " black. It is yellow.", answer: "is not", zhHint: "後面說牠是黃色（yellow），所以「不是黑色」→ It 配 is not。" },
      { emoji: "🐦🪶", before: "The bird ", after: " two small wings.", answer: "has", zhHint: "「The bird」是一隻鳥（單數），表示「有翅膀」用 has。" },
      { emoji: "🐶❤️", before: "I like dogs, so I ", after: " scared of them.", answer: "am not", zhHint: "前面說喜歡狗（like dogs），所以「不害怕」→ I 配 am not。" },
      { emoji: "👨‍👩‍👧🪑", before: "My parents ", after: " sitting on the bench.", answer: "are", zhHint: "「My parents（父母）」是兩個人（複數），配 are。" },
      { emoji: "🍎💧", before: "They ", after: " some apples and water in the bag.", answer: "have", zhHint: "主詞是 They（他們），表示「擁有蘋果和水」用 have。" },
      { emoji: "🌳🌳", before: "The trees in the park ", after: " tall and green.", answer: "are", zhHint: "「The trees」是複數名詞，配形容詞用 are。" },
      { emoji: "👧👦🎈", before: "Kitty and I ", after: " tired. We still want to play!", answer: "are not", zhHint: "後面說還想繼續玩（still want to play），所以「不累」→ 複數配 are not。" },
      { emoji: "👨‍👩‍👧‍👦😊", before: "I ", after: " a wonderful time with my family.", answer: "have", zhHint: "主詞是 I（我），固定搭配 have a wonderful time 用 have。" }
    ]
  }
};

// 英文疑問詞填充題庫（Exercise 1 原卷模擬＋校園與生活延伸對話，共 21 題）
const QWORD_STORIES = {
  qw1: {
    title: "疑問詞1：Ken的間尺",
    items: [
      { emoji: "😢📏", before: "Amy: Ken, ", after: " do you cry?", replyBefore: "Ken: ", replyClue: "Because", replyAfter: " I can't find my favourite ruler.", answer: "Why", zhHint: "答句有「Because（因為）」，問原因要用 Why。" },
      { emoji: "🎨📏", before: "Amy: ", after: " colour is it?", replyBefore: "Ken: It is ", replyClue: "green", replyAfter: ".", answer: "What", zhHint: "答句回答顏色「green（綠色）」，問「甚麼顏色」用 What。" },
      { emoji: "🎁👨", before: "Amy: ", after: " buys you the ruler?", replyBefore: "Ken: ", replyClue: "My dad", replyAfter: " buys me the ruler on my birthday.", answer: "Who", zhHint: "答句是人物「My dad（爸爸）」，問「誰」用 Who。" },
      { emoji: "📚🔍", before: "Amy: Oh, you must be sad. ", after: " do you lose it?", replyBefore: "Ken: I take it to ", replyClue: "the library", replyAfter: ", but now I can't find it.", answer: "Where", zhHint: "答句是地點「the library（圖書館）」，問「哪裡」用 Where。" },
      { emoji: "🌅📚", before: "Amy: ", after: " do you go to the library?", replyBefore: "Ken: I go there ", replyClue: "in the morning today", replyAfter: ".", answer: "When", zhHint: "答句是時間「in the morning today（今天早上）」，問「何時」用 When。" },
      { emoji: "😊📏", before: "Amy: ", after: " do you feel now?", replyBefore: "Ken: I feel ", replyClue: "happy", replyAfter: " now because we found my ruler!", answer: "How", zhHint: "答句回答感受「happy（開心）」，問「感覺怎樣」用 How。" },
      { emoji: "🎂👦", before: "Amy: By the way, ", after: " is your little brother?", replyBefore: "Ken: He is ", replyClue: "four years old", replyAfter: ".", answer: "How old", zhHint: "答句回答年齡「four years old（四歲）」，問「幾歲」用 How old。" }
    ]
  },
  qw2: {
    title: "疑問詞2：校園日常",
    items: [
      { emoji: "🎂👧", before: "Ben: ", after: " are you, Lily?", replyBefore: "Lily: I am ", replyClue: "six years old", replyAfter: ".", answer: "How old", zhHint: "答句回答年齡「six years old」，問「幾歲」用 How old。" },
      { emoji: "🚌🏫", before: "Ben: ", after: " do you go to school every day?", replyBefore: "Lily: I go to school ", replyClue: "by school bus", replyAfter: ".", answer: "How", zhHint: "答句是交通方式「by school bus（搭校巴）」，問「怎樣去」用 How。" },
      { emoji: "👩‍🏫📖", before: "Ben: ", after: " is your English teacher?", replyBefore: "Lily: ", replyClue: "Miss Lam", replyAfter: " is my English teacher.", answer: "Who", zhHint: "答句是人物「Miss Lam（林老師）」，問「誰」用 Who。" },
      { emoji: "🏫📍", before: "Ben: ", after: " is your classroom?", replyBefore: "Lily: It is ", replyClue: "on the second floor", replyAfter: ".", answer: "Where", zhHint: "答句是位置「on the second floor（二樓）」，問「哪裡」用 Where。" },
      { emoji: "✏️🎒", before: "Ben: ", after: " is in your pencil case?", replyBefore: "Lily: There are ", replyClue: "two pencils and an eraser", replyAfter: ".", answer: "What", zhHint: "答句是物品「鉛筆和橡皮擦」，問「有甚麼」用 What。" },
      { emoji: "⏰🔔", before: "Ben: ", after: " is recess time?", replyBefore: "Lily: It is ", replyClue: "at ten o'clock", replyAfter: ".", answer: "When", zhHint: "答句是時間「at ten o'clock（十點）」，問「何時」用 When。" },
      { emoji: "🎨🐾", before: "Ben: ", after: " do you like art lessons?", replyBefore: "Lily: ", replyClue: "Because", replyAfter: " I love drawing animals.", answer: "Why", zhHint: "答句有「Because（因為）」，問原因用 Why。" },
      { emoji: "🍱🏫", before: "Ben: ", after: " do you eat lunch?", replyBefore: "Lily: I eat lunch ", replyClue: "in the classroom", replyAfter: ".", answer: "Where", zhHint: "答句是地點「in the classroom（在課室裡）」，問「哪裡」用 Where。" },
      { emoji: "🥭😋", before: "Ben: ", after: " is your favourite fruit?", replyBefore: "Lily: My favourite fruit is ", replyClue: "mango", replyAfter: ".", answer: "What", zhHint: "答句是事物名稱「mango（芒果）」，問「甚麼」用 What。" },
      { emoji: "🔤✍️", before: "Ben: ", after: " do you spell your name?", replyBefore: "Lily: ", replyClue: "L-I-L-Y", replyAfter: ", Lily.", answer: "How", zhHint: "答句回答拼寫方式「L-I-L-Y」，問「怎樣拼」用 How。" }
    ]
  }
};

// 疑問詞綜合模式額外補充題（與 qw1、qw2 合計共 21 題）
const QWORD_EXTRA_ITEMS = [
  { emoji: "💯😄", before: "Mum: ", after: " are you smiling, Sam?", replyBefore: "Sam: ", replyClue: "Because", replyAfter: " I get full marks in the test!", answer: "Why", zhHint: "答句有「Because（因為）」，問原因用 Why。" },
  { emoji: "🎉📅", before: "Dad: ", after: " is your birthday?", replyBefore: "Sam: My birthday is ", replyClue: "in October", replyAfter: ".", answer: "When", zhHint: "答句是月份時間「in October（十月）」，問「何時」用 When。" },
  { emoji: "👧🐶", before: "Mum: ", after: " is playing with the dog?", replyBefore: "Sam: ", replyClue: "My sister", replyAfter: " is playing with it.", answer: "Who", zhHint: "答句是人物「My sister（姐姐／妹妹）」，問「誰」用 Who。" },
  { emoji: "🐶🎂", before: "Dad: ", after: " is our puppy?", replyBefore: "Sam: It is ", replyClue: "two years old", replyAfter: ".", answer: "How old", zhHint: "答句是年齡「two years old（兩歲）」，問「幾歲」用 How old。" }
];

// 應用程式執行狀態
const state = {
  stats: {
    totalStars: 0,
    todayDate: "",
    todayRounds: 0,
    soundEnabled: true
  },
  subject: "math",
  scienceModule: "all",
  enfillStory: "s1",
  questions: [],
  currentIndex: 0,
  roundStars: 0,
  wrongItems: [],
  answered: false,
  showMathHint: true,
  showZhHint: false,
  showWordBank: false,
  isReviewMode: false
};

// 快取常用 DOM 元素
const dom = {
  totalStars: document.getElementById("total-stars"),
  todayRounds: document.getElementById("today-rounds"),
  soundToggle: document.getElementById("sound-toggle"),
  homeView: document.getElementById("home-view"),
  quizView: document.getElementById("quiz-view"),
  resultView: document.getElementById("result-view"),
  resetStatsBtn: document.getElementById("reset-stats-btn"),
  backHomeBtn: document.getElementById("back-home-btn"),
  subjectBadge: document.getElementById("subject-badge"),
  questionCounter: document.getElementById("question-counter"),
  roundStars: document.getElementById("round-stars"),
  progressFill: document.getElementById("progress-fill"),
  scienceModuleBar: document.getElementById("science-module-bar"),
  enfillStoryBar: document.getElementById("enfill-story-bar"),
  categoryTag: document.getElementById("category-tag"),
  hintToggleBtn: document.getElementById("hint-toggle-btn"),
  wordbankBtn: document.getElementById("wordbank-btn"),
  wordbankPanel: document.getElementById("wordbank-panel"),
  zhHintBtn: document.getElementById("zh-hint-btn"),
  speakBtn: document.getElementById("speak-btn"),
  visualAid: document.getElementById("visual-aid"),
  questionText: document.getElementById("question-text"),
  questionReply: document.getElementById("question-reply"),
  questionZhHint: document.getElementById("question-zh-hint"),
  optionsGrid: document.getElementById("options-grid"),
  feedbackBox: document.getElementById("feedback-box"),
  feedbackText: document.getElementById("feedback-text"),
  nextBtn: document.getElementById("next-btn"),
  resultEmoji: document.getElementById("result-emoji"),
  resultTitle: document.getElementById("result-title"),
  resultSummary: document.getElementById("result-summary"),
  wrongReview: document.getElementById("wrong-review"),
  wrongList: document.getElementById("wrong-list"),
  retryWrongBtn: document.getElementById("retry-wrong-btn"),
  playAgainBtn: document.getElementById("play-again-btn"),
  resultHomeBtn: document.getElementById("result-home-btn")
};

// 延遲初始化的 Web Audio API 環境
let audioCtx = null;

/**
 * 取得當地日期字串（YYYY-MM-DD），用於判斷是否跨日重設今日回合數
 */
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * 從 localStorage 載入統計紀錄，若跨日則自動將今日回合歸零
 */
function loadStats() {
  const today = getTodayString();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.stats.totalStars = Number.isFinite(parsed.totalStars) ? parsed.totalStars : 0;
      state.stats.todayDate = typeof parsed.todayDate === "string" ? parsed.todayDate : today;
      state.stats.todayRounds = Number.isFinite(parsed.todayRounds) ? parsed.todayRounds : 0;
      state.stats.soundEnabled = typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true;
    } else {
      state.stats.todayDate = today;
    }
  } catch (err) {
    // 若瀏覽器停用儲存空間或資料異常，維持預設值
    state.stats.todayDate = today;
  }

  if (state.stats.todayDate !== today) {
    state.stats.todayDate = today;
    state.stats.todayRounds = 0;
    saveStats();
  }
}

/**
 * 將目前統計紀錄寫入 localStorage
 */
function saveStats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stats));
  } catch (err) {
    // 略過無痕模式或儲存空間限制造成的寫入錯誤
  }
}

/**
 * 更新頂部星星、回合數與音效按鈕顯示
 */
function renderHeaderStats() {
  dom.totalStars.textContent = String(state.stats.totalStars);
  dom.todayRounds.textContent = String(state.stats.todayRounds);
  dom.soundToggle.textContent = state.stats.soundEnabled ? "🔊 音效開" : "🔇 音效關";
}

/**
 * 取得或建立 Web Audio API 的 AudioContext
 */
function getAudioContext() {
  if (!state.stats.soundEnabled) return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * 播放單個合成音符
 */
function playTone(ctx, freq, startOffset, duration, type = "sine", gainValue = 0.14) {
  const startTime = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(gainValue, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

/**
 * 播放答對提示音（輕快上升兩音）
 */
function playCorrectSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.12, "triangle");
  playTone(ctx, 659.25, 0.1, 0.18, "triangle");
}

/**
 * 播放答錯提示音（溫和低音）
 */
function playWrongSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 310, 0, 0.16, "sine", 0.12);
  playTone(ctx, 250, 0.14, 0.2, "sine", 0.12);
}

/**
 * 播放完成回合的慶祝音效
 */
function playCompleteSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.12, "triangle");
  playTone(ctx, 659.25, 0.12, 0.12, "triangle");
  playTone(ctx, 783.99, 0.24, 0.14, "triangle");
  playTone(ctx, 1046.5, 0.38, 0.28, "triangle");
}

/**
 * 使用瀏覽器內建語音合成朗讀文字（支援英文 en-US 與粵語 zh-HK）
 */
function speakText(text, lang = "en-US") {
  if (!text || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    // 若系統未安裝語音引擎則安靜略過
  }
}

/**
 * 使用 Fisher-Yates 演算法隨機打亂陣列並回傳新陣列
 */
function shuffleArray(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 產生指定範圍內的隨機整數（含上下限）
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 為數學答案產生 3 個不重複且非負數的干擾選項
 */
function buildMathOptions(correctAnswer) {
  const options = new Set([correctAnswer]);
  const offsets = [-10, -3, -2, -1, 1, 2, 3, 10];

  for (const offset of shuffleArray(offsets)) {
    if (options.size >= 4) break;
    const candidate = correctAnswer + offset;
    if (candidate >= 0 && candidate <= 55) {
      options.add(candidate);
    }
  }

  while (options.size < 4) {
    options.add(randomInt(0, 50));
  }

  return shuffleArray(Array.from(options).map(String));
}

/**
 * 動態產生 50 以內的加減法題目（不重複算式、減法不出現負數）
 */
function generateMathQuestions(count) {
  const questions = [];
  const usedKeys = new Set();

  while (questions.length < count) {
    const isAddition = Math.random() < 0.5;
    let a;
    let b;
    let op;
    let answer;

    if (isAddition) {
      // 加法：總和不超過 50，兩數皆為正整數
      a = randomInt(1, 49);
      b = randomInt(1, 50 - a);
      op = "+";
      answer = a + b;
    } else {
      // 減法：被減數 3~50，結果至少為 1
      a = randomInt(3, 50);
      b = randomInt(1, a - 1);
      op = "-";
      answer = a - b;
    }

    const key = `${a}${op}${b}`;
    if (usedKeys.has(key)) continue;
    usedKeys.add(key);

    questions.push({
      subject: "math",
      category: isAddition ? "50以內加法" : "50以內減法",
      prompt: `${a} ${op} ${b} = ?`,
      answer: String(answer),
      options: buildMathOptions(answer),
      mathAid: { op, a, b }
    });
  }

  return questions;
}

/**
 * 從靜態題庫隨機抽取指定題數並打亂選項順序
 */
function pickBankQuestions(bank, subject, count) {
  return shuffleArray(bank)
    .slice(0, count)
    .map((item) => ({
      subject,
      category: item.category,
      emoji: item.emoji,
      prompt: item.prompt,
      answer: item.answer,
      options: shuffleArray([item.answer, ...item.distractors]),
      speakText: item.speakText || "",
      speakAfterAnswer: Boolean(item.speakAfterAnswer)
    }));
}

/**
 * 將單一科學題庫項目轉換為統一題目格式（是非題固定選項順序）
 */
function formatScienceItem(item) {
  return {
    subject: "science",
    category: item.category,
    emoji: item.emoji,
    prompt: item.prompt,
    zhHint: item.zhHint || "",
    answer: item.answer,
    options: item.isTrueFalse
      ? [TF_TRUE, TF_FALSE]
      : shuffleArray([item.answer, ...item.distractors]),
    speakText: item.speakText || "",
    speakAfterAnswer: Boolean(item.speakAfterAnswer),
    isTrueFalse: Boolean(item.isTrueFalse)
  };
}

/**
 * 依據所選科學單元出題：全部單元均衡抽 10 題，單一單元則練習該單元全部題目
 */
function pickScienceQuestions(moduleKey) {
  if (moduleKey === "all") {
    const selected = [];
    const selectedSet = new Set();

    // 每個單元先隨機抽選 2 題，確保四大單元都有覆蓋
    ["m1", "m2", "m3", "m4"].forEach((mod) => {
      const pool = shuffleArray(SCIENCE_BANK.filter((q) => q.module === mod));
      pool.slice(0, 2).forEach((item) => {
        selected.push(item);
        selectedSet.add(item);
      });
    });

    // 從剩餘題庫補滿至 10 題
    const remaining = shuffleArray(SCIENCE_BANK.filter((q) => !selectedSet.has(q)));
    selected.push(...remaining.slice(0, QUESTIONS_PER_ROUND - selected.length));

    return shuffleArray(selected).map(formatScienceItem);
  }

  const modulePool = SCIENCE_BANK.filter((q) => q.module === moduleKey);
  return shuffleArray(modulePool).map(formatScienceItem);
}

/**
 * 產生中文 15 個指定詞語的供詞填充題目（每回合涵蓋全部 15 個詞語）
 */
function generateFillBlankQuestions() {
  return shuffleArray(FILLBLANK_BANK).map((entry) => {
    const picked = entry.sentences[randomInt(0, entry.sentences.length - 1)];
    return {
      subject: "fillblank",
      category: "供詞填充",
      emoji: picked.emoji,
      before: picked.before,
      after: picked.after,
      prompt: `${picked.before}（　　）${picked.after}`,
      answer: entry.word,
      options: shuffleArray([entry.word, ...picked.distractors]),
      speakText: `${picked.before}${entry.word}${picked.after}`,
      speakLang: "zh-HK",
      speakAfterAnswer: true
    };
  });
}

/**
 * 轉換單一英文填充題目為統一格式（固定顯示全部 8 個考試範圍詞彙）
 */
function formatEnFillItem(item, categoryLabel) {
  return {
    subject: "enfill",
    category: categoryLabel,
    emoji: item.emoji,
    before: item.before,
    after: item.after,
    prompt: `${item.before}___${item.after}`,
    zhHint: item.zhHint,
    answer: item.answer,
    options: ENFILL_OPTIONS.slice(),
    preserveOptionOrder: true,
    speakText: `${item.before}${item.answer}${item.after}`,
    speakLang: "en-US",
    speakAfterAnswer: true
  };
}

/**
 * 轉換單一疑問詞填充題目為統一格式（固定顯示全部 7 個疑問詞）
 */
function formatQWordItem(item, categoryLabel) {
  const fullReply = `${item.replyBefore}${item.replyClue}${item.replyAfter}`;
  return {
    subject: "enfill",
    enfillKind: "qword",
    category: categoryLabel,
    emoji: item.emoji,
    before: item.before,
    after: item.after,
    replyBefore: item.replyBefore,
    replyClue: item.replyClue,
    replyAfter: item.replyAfter,
    prompt: `${item.before}___${item.after}`,
    zhHint: item.zhHint,
    answer: item.answer,
    options: QWORD_OPTIONS.slice(),
    preserveOptionOrder: true,
    speakText: `${item.before}${item.answer}${item.after} ${fullReply}`,
    speakLang: "en-US",
    speakAfterAnswer: true
  };
}

/**
 * 判斷目前英文填充選擇的是否為疑問詞題組
 */
function isQWordStory(storyKey) {
  return storyKey === "qw1" || storyKey === "qw2" || storyKey === "qwmix";
}

/**
 * 依據所選英文短文或疑問詞題組出題
 */
function pickEnFillQuestions(storyKey) {
  if (storyKey === "qwmix") {
    const allQWords = [
      ...QWORD_STORIES.qw1.items.map((item) => formatQWordItem(item, QWORD_STORIES.qw1.title)),
      ...QWORD_STORIES.qw2.items.map((item) => formatQWordItem(item, QWORD_STORIES.qw2.title)),
      ...QWORD_EXTRA_ITEMS.map((item) => formatQWordItem(item, "疑問詞生活對話"))
    ];
    return shuffleArray(allQWords).slice(0, QUESTIONS_PER_ROUND);
  }

  if (QWORD_STORIES[storyKey]) {
    const story = QWORD_STORIES[storyKey];
    return story.items.map((item) => formatQWordItem(item, story.title));
  }

  if (storyKey === "mix") {
    const allItems = [];
    Object.values(ENFILL_STORIES).forEach((story) => {
      story.items.forEach((item) => {
        allItems.push(formatEnFillItem(item, story.title));
      });
    });
    return shuffleArray(allItems).slice(0, QUESTIONS_PER_ROUND);
  }

  const story = ENFILL_STORIES[storyKey] || ENFILL_STORIES.s1;
  return story.items.map((item) => formatEnFillItem(item, story.title));
}

/**
 * 切換主要畫面（首頁 / 答題 / 結算）
 */
function showView(viewName) {
  dom.homeView.classList.toggle("hidden", viewName !== "home");
  dom.quizView.classList.toggle("hidden", viewName !== "quiz");
  dom.resultView.classList.toggle("hidden", viewName !== "result");
}

/**
 * 開始新的一回合溫習
 */
function startQuiz(subject, options = {}) {
  state.subject = subject;
  state.isReviewMode = false;
  state.showMathHint = true;
  state.showWordBank = false;

  if (subject === "math") {
    state.questions = generateMathQuestions(QUESTIONS_PER_ROUND);
  } else if (subject === "english") {
    state.questions = pickBankQuestions(ENGLISH_BANK, "english", QUESTIONS_PER_ROUND);
  } else if (subject === "science") {
    state.scienceModule = options.module || state.scienceModule || "all";
    state.questions = pickScienceQuestions(state.scienceModule);
  } else if (subject === "fillblank") {
    state.questions = generateFillBlankQuestions();
  } else if (subject === "enfill") {
    state.enfillStory = options.story || state.enfillStory || "s1";
    state.questions = pickEnFillQuestions(state.enfillStory);
  } else {
    state.questions = pickBankQuestions(CHINESE_BANK, "chinese", QUESTIONS_PER_ROUND);
  }

  beginQuestionLoop();
}

/**
 * 開始錯題重溫模式
 */
function startWrongReview() {
  if (state.wrongItems.length === 0) return;
  state.isReviewMode = true;
  state.questions = state.wrongItems.map((q) => ({
    ...q,
    options: q.isTrueFalse
      ? [TF_TRUE, TF_FALSE]
      : q.preserveOptionOrder
        ? q.options.slice()
        : shuffleArray(q.options)
  }));
  beginQuestionLoop();
}

/**
 * 重置單回合答題索引與分數並進入答題畫面
 */
function beginQuestionLoop() {
  state.currentIndex = 0;
  state.roundStars = 0;
  state.wrongItems = [];
  state.answered = false;

  const cfg = SUBJECT_CONFIG[state.subject];
  dom.subjectBadge.textContent = state.isReviewMode ? `${cfg.name}（錯題重溫）` : cfg.name;
  dom.subjectBadge.className = `subject-badge ${cfg.badgeClass}`;
  dom.roundStars.textContent = "⭐ 0";

  // 科學科非錯題模式顯示單元切換列並同步啟用狀態
  const showModuleBar = state.subject === "science" && !state.isReviewMode;
  dom.scienceModuleBar.classList.toggle("hidden", !showModuleBar);
  if (showModuleBar) {
    dom.scienceModuleBar.querySelectorAll(".module-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.module === state.scienceModule);
    });
  }

  // 英文填充非錯題模式顯示短文切換列並同步啟用狀態
  const showEnfillBar = state.subject === "enfill" && !state.isReviewMode;
  dom.enfillStoryBar.classList.toggle("hidden", !showEnfillBar);
  if (showEnfillBar) {
    dom.enfillStoryBar.querySelectorAll(".module-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.story === state.enfillStory);
    });
  }

  // 依科目切換參考表內容（中文 15 字表、英文動詞秘笈或疑問詞秘笈）
  if (state.subject === "fillblank") {
    renderWordBankPanel("fillblank");
  } else if (state.subject === "enfill") {
    renderWordBankPanel(isQWordStory(state.enfillStory) ? "qword" : "enfill");
  }

  showView("quiz");
  renderQuestion();
}

/**
 * 繪製數學數數圓點輔助區（每 5 顆一排，減法以劃線表示拿走）
 */
function renderMathVisualAid(mathAid) {
  dom.visualAid.innerHTML = "";
  if (!state.showMathHint) {
    const tip = document.createElement("span");
    tip.textContent = "已隱藏小圓點提示，先心算看看吧！";
    tip.style.color = "#64748b";
    tip.style.fontWeight = "700";
    dom.visualAid.appendChild(tip);
    return;
  }

  // 數字超過 15 時採用每 10 顆一排的精簡排列，方便數十位數
  const isCompact = mathAid.a > 15 || mathAid.b > 15;
  const groupClass = isCompact ? "dot-group compact" : "dot-group";

  if (mathAid.op === "+") {
    const groupA = document.createElement("div");
    groupA.className = groupClass;
    for (let i = 0; i < mathAid.a; i += 1) {
      const dot = document.createElement("span");
      dot.className = "dot dot-a";
      groupA.appendChild(dot);
    }

    const opSpan = document.createElement("span");
    opSpan.className = "math-op";
    opSpan.textContent = "+";

    const groupB = document.createElement("div");
    groupB.className = groupClass;
    for (let i = 0; i < mathAid.b; i += 1) {
      const dot = document.createElement("span");
      dot.className = "dot dot-b";
      groupB.appendChild(dot);
    }

    dom.visualAid.append(groupA, opSpan, groupB);
  } else {
    // 減法：先畫出 a 顆圓點，將最後 b 顆標示為劃掉
    const group = document.createElement("div");
    group.className = groupClass;
    const keepCount = mathAid.a - mathAid.b;
    for (let i = 0; i < mathAid.a; i += 1) {
      const dot = document.createElement("span");
      dot.className = i >= keepCount ? "dot dot-a crossed" : "dot dot-a";
      group.appendChild(dot);
    }
    dom.visualAid.appendChild(group);
  }
}

/**
 * 渲染當前題目、視覺輔助與選項按鈕
 */
function renderQuestion() {
  const total = state.questions.length;
  const q = state.questions[state.currentIndex];
  state.answered = false;

  dom.questionCounter.textContent = `第 ${state.currentIndex + 1} / ${total} 題`;
  dom.progressFill.style.width = `${(state.currentIndex / total) * 100}%`;
  dom.categoryTag.textContent = q.category;

  // 詞語填充與英文填充題以互動空格方框顯示，其餘題型顯示純文字
  const isFillBlank = q.subject === "fillblank";
  const isEnFill = q.subject === "enfill";
  const hasBlankSlot = isFillBlank || isEnFill;
  if (hasBlankSlot) {
    dom.questionText.innerHTML = "";
    const blankSlot = document.createElement("span");
    blankSlot.id = "blank-slot";
    blankSlot.className = "blank-slot";
    blankSlot.textContent = isEnFill ? "____" : "　　";
    dom.questionText.append(
      document.createTextNode(q.before),
      blankSlot,
      document.createTextNode(q.after)
    );
  } else {
    dom.questionText.textContent = q.prompt;
  }

  // 若為疑問詞對話題，顯示帶有關鍵字標記的答句線索
  const hasReply = Boolean(q.replyClue);
  dom.questionReply.classList.toggle("hidden", !hasReply);
  dom.questionReply.innerHTML = "";
  if (hasReply) {
    const clueMark = document.createElement("mark");
    clueMark.className = "clue-highlight";
    clueMark.textContent = q.replyClue;
    dom.questionReply.append(
      document.createTextNode(q.replyBefore || ""),
      clueMark,
      document.createTextNode(q.replyAfter || "")
    );
  }

  // 控制數學提示按鈕、參考表按鈕、中文／文法提示按鈕與語音發音按鈕顯示狀態
  const isMath = q.subject === "math";
  dom.hintToggleBtn.classList.toggle("hidden", !isMath);
  dom.hintToggleBtn.textContent = state.showMathHint ? "👀 隱藏小圓點提示" : "👀 顯示小圓點提示";

  dom.wordbankBtn.classList.toggle("hidden", !hasBlankSlot);
  if (isFillBlank) {
    dom.wordbankBtn.textContent = state.showWordBank ? "📋 隱藏15個生字表" : "📋 查看15個生字表";
  } else if (isEnFill) {
    dom.wordbankBtn.textContent = state.showWordBank ? "📘 隱藏文法秘笈" : "📘 查看文法秘笈";
  }
  dom.wordbankPanel.classList.toggle("hidden", !hasBlankSlot || !state.showWordBank);

  state.showZhHint = false;
  const hasZhHint = Boolean(q.zhHint);
  dom.zhHintBtn.classList.toggle("hidden", !hasZhHint);
  dom.zhHintBtn.textContent = isEnFill ? "💡 顯示文法提示" : "🀄 顯示中文提示";
  dom.questionZhHint.classList.add("hidden");
  dom.questionZhHint.textContent = q.zhHint || "";

  const canSpeakNow = Boolean(q.speakText) && !q.speakAfterAnswer;
  dom.speakBtn.classList.toggle("hidden", !canSpeakNow);
  dom.speakBtn.textContent = hasBlankSlot ? "🔊 朗讀完整句子" : "🔊 聽發音";

  // 視覺輔助區
  if (isMath && q.mathAid) {
    renderMathVisualAid(q.mathAid);
  } else {
    dom.visualAid.innerHTML = "";
    if (q.emoji) {
      const emojiEl = document.createElement("span");
      emojiEl.className = "visual-emoji";
      emojiEl.textContent = q.emoji;
      dom.visualAid.appendChild(emojiEl);
    }
  }

  // 生成選項按鈕（8 選項英文填充套用四欄精簡格線）
  dom.optionsGrid.className = q.options.length > 4 ? "options-grid options-grid-8" : "options-grid";
  dom.optionsGrid.innerHTML = "";
  q.options.forEach((optionText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = optionText.length > 18 ? "option-btn long-text" : "option-btn";
    btn.dataset.value = optionText;

    const keyBadge = document.createElement("span");
    keyBadge.className = "option-key";
    keyBadge.textContent = String(idx + 1);

    const textSpan = document.createElement("span");
    textSpan.textContent = optionText;

    btn.append(keyBadge, textSpan);
    btn.addEventListener("click", () => handleAnswer(optionText, btn));
    dom.optionsGrid.appendChild(btn);
  });

  // 隱藏上一題的回饋訊息
  dom.feedbackBox.className = "feedback-box hidden";
  dom.nextBtn.textContent = state.currentIndex === total - 1 ? "查看成績 →" : "下一題 →";
}

/**
 * 處理使用者點選答案
 */
function handleAnswer(selectedValue, selectedBtn) {
  if (state.answered) return;
  state.answered = true;

  const q = state.questions[state.currentIndex];
  const isCorrect = selectedValue === q.answer;
  const allButtons = Array.from(dom.optionsGrid.querySelectorAll(".option-btn"));

  // 鎖定所有選項並標示正確／錯誤樣式
  allButtons.forEach((btn) => {
    btn.disabled = true;
    if (btn.dataset.value === q.answer) {
      btn.classList.add("correct");
    }
  });

  if (isCorrect) {
    state.roundStars += 1;
    dom.roundStars.textContent = `⭐ ${state.roundStars}`;
    dom.roundStars.classList.remove("pop");
    // 觸發重繪以重播星星放大動畫
    void dom.roundStars.offsetWidth;
    dom.roundStars.classList.add("pop");

    dom.feedbackBox.className = "feedback-box feedback-correct";
    dom.feedbackText.textContent = "🎉 答對了！獲得 1 顆星星！";
    playCorrectSound();
  } else {
    selectedBtn.classList.add("wrong");
    state.wrongItems.push(q);
    dom.feedbackBox.className = "feedback-box feedback-wrong";
    dom.feedbackText.textContent = `💡 再接再厲！正確答案是「${q.answer}」`;
    playWrongSound();
  }

  // 若為中文詞語填充或英文填充題，將正確詞語填入句中空格以便閱讀完整句子
  if (q.subject === "fillblank" || q.subject === "enfill") {
    const blankSlot = document.getElementById("blank-slot");
    if (blankSlot) {
      blankSlot.textContent = q.answer;
      blankSlot.classList.add(isCorrect ? "filled-correct" : "filled-wrong");
    }
  }

  // 若為英文填充答錯，自動顯示該題文法解析以加深記憶
  if (!isCorrect && q.subject === "enfill" && q.zhHint) {
    state.showZhHint = true;
    dom.questionZhHint.classList.remove("hidden");
    dom.zhHintBtn.textContent = "💡 隱藏文法提示";
  }

  // 若為文法或填充題，作答後開放朗讀完整句子按鈕
  if (q.speakText && q.speakAfterAnswer) {
    dom.speakBtn.classList.remove("hidden");
  }

  // 若是英文生字題，作答後自動或維持發音輔助
  dom.progressFill.style.width = `${((state.currentIndex + 1) / state.questions.length) * 100}%`;
}

/**
 * 前往下一題或進入結算畫面
 */
function goToNextStep() {
  if (!state.answered) return;
  if (state.currentIndex < state.questions.length - 1) {
    state.currentIndex += 1;
    renderQuestion();
  } else {
    finishRound();
  }
}

/**
 * 完成本回合並顯示結算獎勵與錯題整理
 */
function finishRound() {
  const total = state.questions.length;
  const correctCount = state.roundStars;

  // 只有完整結束一般回合時，才累計今日回合數與總星星數
  if (!state.isReviewMode) {
    state.stats.totalStars += correctCount;
    state.stats.todayRounds += 1;
    saveStats();
    renderHeaderStats();
  }

  playCompleteSound();

  if (correctCount === total) {
    dom.resultEmoji.textContent = "🏆";
    dom.resultTitle.textContent = "滿分過關！太厲害了！";
  } else if (correctCount >= Math.ceil(total * 0.7)) {
    dom.resultEmoji.textContent = "🌟";
    dom.resultTitle.textContent = "表現很棒！繼續保持！";
  } else {
    dom.resultEmoji.textContent = "💪";
    dom.resultTitle.textContent = "完成溫習！多練習會越來越熟練！";
  }

  dom.resultSummary.textContent = state.isReviewMode
    ? `錯題重溫完成：答對 ${correctCount} / ${total} 題`
    : `本回合答對 ${correctCount} / ${total} 題，獲得 ${correctCount} 顆星星！`;

  // 顯示錯題回顧清單
  if (state.wrongItems.length > 0) {
    dom.wrongReview.classList.remove("hidden");
    dom.retryWrongBtn.classList.remove("hidden");
    dom.wrongList.innerHTML = "";
    state.wrongItems.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.prompt} → 正確答案：${item.answer}`;
      dom.wrongList.appendChild(li);
    });
  } else {
    dom.wrongReview.classList.add("hidden");
    dom.retryWrongBtn.classList.add("hidden");
  }

  showView("result");
}

/**
 * 綁定介面按鈕與鍵盤快捷鍵事件
 */
function bindEvents() {
  // 首頁六個科目按鈕
  document.querySelectorAll(".subject-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.subject === "science") {
        startQuiz("science", { module: state.scienceModule || "all" });
      } else if (btn.dataset.subject === "enfill") {
        startQuiz("enfill", { story: state.enfillStory || "s1" });
      } else {
        startQuiz(btn.dataset.subject);
      }
    });
  });

  // 科學科單元切換按鈕
  dom.scienceModuleBar.querySelectorAll(".module-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const selectedModule = pill.dataset.module;
      if (!selectedModule) return;
      startQuiz("science", { module: selectedModule });
    });
  });

  // 英文填充短文切換按鈕
  dom.enfillStoryBar.querySelectorAll(".module-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const selectedStory = pill.dataset.story;
      if (!selectedStory) return;
      startQuiz("enfill", { story: selectedStory });
    });
  });

  // 科學科中文提示／英文填充文法提示切換按鈕
  dom.zhHintBtn.addEventListener("click", () => {
    state.showZhHint = !state.showZhHint;
    dom.questionZhHint.classList.toggle("hidden", !state.showZhHint);
    const isEnFill = state.subject === "enfill";
    if (isEnFill) {
      dom.zhHintBtn.textContent = state.showZhHint ? "💡 隱藏文法提示" : "💡 顯示文法提示";
    } else {
      dom.zhHintBtn.textContent = state.showZhHint ? "🀄 隱藏中文提示" : "🀄 顯示中文提示";
    }
  });

  // 音效開關按鈕
  dom.soundToggle.addEventListener("click", () => {
    state.stats.soundEnabled = !state.stats.soundEnabled;
    saveStats();
    renderHeaderStats();
  });

  // 重設統計紀錄
  dom.resetStatsBtn.addEventListener("click", () => {
    const confirmed = window.confirm("確定要將累積星星與今日回合數歸零嗎？");
    if (!confirmed) return;
    state.stats.totalStars = 0;
    state.stats.todayRounds = 0;
    state.stats.todayDate = getTodayString();
    saveStats();
    renderHeaderStats();
  });

  // 數學圓點提示切換
  dom.hintToggleBtn.addEventListener("click", () => {
    state.showMathHint = !state.showMathHint;
    const q = state.questions[state.currentIndex];
    if (q && q.mathAid) {
      dom.hintToggleBtn.textContent = state.showMathHint ? "👀 隱藏小圓點提示" : "👀 顯示小圓點提示";
      renderMathVisualAid(q.mathAid);
    }
  });

  // 詞語填充 15 字表／英文文法秘笈切換按鈕
  dom.wordbankBtn.addEventListener("click", () => {
    state.showWordBank = !state.showWordBank;
    dom.wordbankPanel.classList.toggle("hidden", !state.showWordBank);
    if (state.subject === "enfill") {
      dom.wordbankBtn.textContent = state.showWordBank ? "📘 隱藏文法秘笈" : "📘 查看文法秘笈";
    } else {
      dom.wordbankBtn.textContent = state.showWordBank ? "📋 隱藏15個生字表" : "📋 查看15個生字表";
    }
  });

  // 朗讀發音按鈕（自動依題目語言切換英文或粵語）
  dom.speakBtn.addEventListener("click", () => {
    const q = state.questions[state.currentIndex];
    if (q && q.speakText) {
      speakText(q.speakText, q.speakLang || "en-US");
    }
  });

  // 下一題與返回首頁
  dom.nextBtn.addEventListener("click", goToNextStep);
  dom.backHomeBtn.addEventListener("click", () => showView("home"));
  dom.resultHomeBtn.addEventListener("click", () => showView("home"));
  dom.playAgainBtn.addEventListener("click", () => {
    if (state.subject === "science") {
      startQuiz("science", { module: state.scienceModule });
    } else if (state.subject === "enfill") {
      startQuiz("enfill", { story: state.enfillStory });
    } else {
      startQuiz(state.subject);
    }
  });
  dom.retryWrongBtn.addEventListener("click", startWrongReview);

  // 鍵盤操作支援（1~8 選答案，Enter / Space 下一題）
  document.addEventListener("keydown", (event) => {
    if (dom.quizView.classList.contains("hidden")) return;

    if (!state.answered && ["1", "2", "3", "4", "5", "6", "7", "8"].includes(event.key)) {
      const idx = Number(event.key) - 1;
      const buttons = dom.optionsGrid.querySelectorAll(".option-btn");
      if (buttons[idx]) {
        buttons[idx].click();
      }
    } else if (state.answered && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      goToNextStep();
    }
  });
}

/**
 * 依科目建立參考表內容（中文 15 字表、英文動詞秘笈或疑問詞秘笈）
 */
function renderWordBankPanel(mode = "fillblank") {
  dom.wordbankPanel.innerHTML = "";
  const isGrammar = mode === "enfill" || mode === "qword";
  dom.wordbankPanel.classList.toggle("grammar-panel", isGrammar);

  if (isGrammar) {
    const tips = mode === "qword" ? QWORD_GRAMMAR_TIPS : ENFILL_GRAMMAR_TIPS;
    tips.forEach((tip) => {
      const row = document.createElement("div");
      row.className = "grammar-tip-row";
      row.textContent = tip;
      dom.wordbankPanel.appendChild(row);
    });
  } else {
    FILLBLANK_WORDS.forEach((word, index) => {
      const item = document.createElement("span");
      item.className = "wordbank-item";
      item.textContent = `${index + 1}. ${word}`;
      dom.wordbankPanel.appendChild(item);
    });
  }
}

// 應用程式啟動入口
function init() {
  loadStats();
  renderHeaderStats();
  renderWordBankPanel();
  bindEvents();
  showView("home");
}

init();
