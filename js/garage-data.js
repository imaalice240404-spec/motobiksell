export const GARAGE_CATEGORIES = Object.freeze([
  {
    id: "basics",
    name: "新手入門",
    english: "RIDER BASICS",
    description: "從選車、排氣量到裝備，建立安心上路的第一步。",
  },
  {
    id: "skills",
    name: "騎乘技巧",
    english: "RIDING SKILLS",
    description: "練習穩定的騎乘習慣，理解道路與環境變化。",
  },
  {
    id: "maintenance",
    name: "車輛保養",
    english: "MAINTENANCE",
    description: "認識日常檢查重點，並依車主手冊安排保養。",
  },
  {
    id: "safety",
    name: "安全知識",
    english: "SAFETY",
    description: "了解防護裝備、行前檢查與安全騎乘觀念。",
  },
  {
    id: "guide",
    name: "車款知識",
    english: "MOTORCYCLE GUIDE",
    description: "讀懂常見車型與規格，找到適合自己的騎乘方式。",
  },
]);

const coverImage = "images/knowledge/knowledge-placeholder.svg";
const editorialAuthor = "SPEED RIDER 編輯部（示範內容）";

export const GARAGE_ARTICLES = Object.freeze([
  {
    id: "basics-first-bike",
    title: "第一台機車怎麼選？先從每天的使用情境開始",
    subtitle: "把通勤距離、停車環境與騎乘經驗列入考量，比單看外型更實用。",
    category: "basics",
    tags: ["新手", "車款選擇", "裝備"],
    excerpt: "整理購車前可以先回答的幾個問題，幫助新手縮小車款範圍。",
    content: [
      { type: "paragraph", text: "第一台機車不必追求最多配備或最大排氣量。先釐清平日怎麼騎、在哪裡停車，以及自己能否輕鬆牽移，通常更能找到長期合用的車款。" },
      { type: "heading", text: "先盤點每天的路線" },
      { type: "list", items: ["記錄單趟距離、尖峰路況與常見坡道。", "確認住家或工作地的車位大小、出入口坡度及充電需求。", "若經常雙載或載物，實際確認坐墊、置物空間與乘坐姿勢。"] },
      { type: "heading", text: "安排試坐與試乘" },
      { type: "paragraph", text: "試坐時留意雙腳著地的穩定感、把手距離及轉向時的手部空間。實際試乘可協助感受車重與動力反應；請依店家要求完成預約與安全程序。" },
      { type: "callout", title: "購車前確認", text: "將總預算、保險與必要費用一併估算，並確認保固、保養據點與交車內容。規格及費用請以車商與相關業者最新資訊為準。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-11-28",
    updatedDate: "2026-12-02",
    readTime: 4,
    featured: true,
    relatedArticles: ["basics-bike-types", "basics-displacement", "safety-pre-ride"],
  },
  {
    id: "basics-bike-types",
    title: "Sport、Naked、Touring 與 Scooter：常見車型差異",
    subtitle: "車型名稱描述的是設計取向，不代表每台車的實際騎感都相同。",
    category: "basics",
    tags: ["新手", "車款選擇"],
    excerpt: "以騎乘姿勢、用途及日常便利性，認識四種常見機車類型。",
    content: [
      { type: "paragraph", text: "車型分類能提供初步方向，但不同品牌與車款的設定差異很大。比較時仍應查看實際座高、車重、把手位置及維修需求。" },
      { type: "heading", text: "四種常見取向" },
      { type: "list", items: ["Sport 仿賽：外觀與騎乘姿勢偏向運動化，部分車款手腕與腰部負擔較高。", "Naked 街車：通常採較直立的坐姿與外露機械外觀，通勤及休閒用途常見。", "Touring 跑旅：著重長途舒適與載物配置，車體和整備重量可能較高。", "Scooter 速克達：常見平踏板與置物設計，仍需依車型確認傳動、車重及用途。"] },
      { type: "heading", text: "用需求而不是標籤比較" },
      { type: "paragraph", text: "把每日路線、停車空間、乘坐人數與保養便利性列入試坐清單，再比較同級車款。必要時向門市詢問配備差異和保養方式。" },
      { type: "callout", title: "提醒", text: "分類名稱不是安全或性能保證。請以各車款公布的規格、試坐感受及合格駕駛資格作為選擇依據。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-11-22",
    updatedDate: "2026-11-22",
    readTime: 5,
    featured: false,
    relatedArticles: ["basics-first-bike", "guide-motorcycle-types", "basics-displacement"],
  },
  {
    id: "basics-displacement",
    title: "排氣量怎麼看？先理解需求與動力感受",
    subtitle: "排氣量只是規格的一部分，不能單獨代表加速、油耗或適合程度。",
    category: "basics",
    tags: ["新手", "引擎", "車款選擇"],
    excerpt: "了解排氣量與其他規格的關係，以及選車時應一起考慮的因素。",
    content: [
      { type: "paragraph", text: "排氣量以立方公分（cc）表示，是引擎規格之一。車輛動力還會受到引擎設計、車重、傳動設定與調校影響，因此不宜只依 cc 數推測實際性能。" },
      { type: "heading", text: "搭配其他條件一起看" },
      { type: "list", items: ["確認車重與座高是否適合自己的身形、停車環境及牽車需求。", "比較最大馬力、扭力的標示方式與資料來源，並留意測試條件可能不同。", "考量通勤路線、乘載需求、油耗資訊及日常保養成本。"] },
      { type: "heading", text: "從可控性開始" },
      { type: "paragraph", text: "新手可優先選擇自己能穩定停車、低速轉向並妥善控制的車款。試乘前確認駕照資格與店家規範，不熟悉的車輛不應在道路上勉強操作。" },
      { type: "callout", title: "資料確認", text: "不同市場與年份的規格可能不同，請以該車款最新型錄及主管機關規定為準。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-11-17",
    updatedDate: "2026-11-25",
    readTime: 4,
    featured: false,
    relatedArticles: ["basics-first-bike", "basics-bike-types", "guide-motorcycle-types"],
  },
  {
    id: "skills-riding-posture",
    title: "建立穩定騎乘姿勢：視線、手部與身體放鬆",
    subtitle: "舒適且可調整的姿勢，有助於保持操控與觀察周遭環境。",
    category: "skills",
    tags: ["安全", "新手"],
    excerpt: "從視線方向、手臂放鬆與停車前準備，建立基本騎乘習慣。",
    content: [
      { type: "paragraph", text: "騎乘姿勢會受到車型、身形與道路狀況影響。以下是一般性的練習方向，實際操作仍應遵守道路規則，並在安全、合法的環境中熟悉車輛。" },
      { type: "heading", text: "讓視線留在行進方向" },
      { type: "paragraph", text: "避免長時間盯著前輪或儀表，視線應隨道路與交通狀況調整。轉向前先觀察前方、側向與後方環境，再採取平順操作。" },
      { type: "heading", text: "手腳保持自然" },
      { type: "list", items: ["雙手穩定握把，避免不必要地僵硬或突然拉扯。", "身體保持可活動的姿勢，不要用手臂支撐全部上身重量。", "停車前提早觀察路面，選擇平穩位置並依車主手冊操作車輛。"] },
      { type: "callout", title: "練習建議", text: "若對低速操控或車輛控制不熟悉，先向合格教練或駕訓單位學習，不要在車流中自行練習高風險動作。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-11-15",
    updatedDate: "2026-11-15",
    readTime: 4,
    featured: false,
    relatedArticles: ["skills-rain-riding", "safety-pre-ride", "safety-helmet-gear"],
  },
  {
    id: "skills-rain-riding",
    title: "雨天騎乘前的準備：降低風險，保留反應空間",
    subtitle: "濕滑路面會改變輪胎抓地與煞車反應，行程安排也要更保守。",
    category: "skills",
    tags: ["安全", "雨天騎乘", "輪胎", "煞車"],
    excerpt: "出發前檢查裝備與輪胎，行進間避免急促操作並增加安全距離。",
    content: [
      { type: "paragraph", text: "降雨可能降低能見度與路面摩擦力，積水、標線、金屬蓋板和油污路段尤其需要謹慎。若天候或路況不適合騎乘，改期或改用其他交通方式是合理選項。" },
      { type: "heading", text: "出發前先確認" },
      { type: "list", items: ["確認雨衣不妨礙視線、手部操作或腿部活動。", "檢查輪胎外觀、胎壓及煞車狀況；胎壓依車主手冊或車身標示。", "擦拭頭燈、方向燈與後視鏡，確認燈具可正常使用。"] },
      { type: "heading", text: "行進間保持平順" },
      { type: "paragraph", text: "放慢速度並增加跟車距離，預留較大的觀察與反應空間。轉彎、煞車及加速採平順操作，避免在濕滑標線或積水處突然改變方向。" },
      { type: "callout", title: "安全優先", text: "遇到積水深度不明、淹水或強風等情況，勿冒險通過；尋找安全地點停靠並依當地交通及天候資訊決定後續行程。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-11-10",
    updatedDate: "2026-12-01",
    readTime: 5,
    featured: true,
    relatedArticles: ["safety-pre-ride", "maintenance-tires", "skills-riding-posture"],
  },
  {
    id: "skills-long-trip",
    title: "長途騎乘規劃：路線、休息與車況都要先準備",
    subtitle: "把休息點與替代路線排進計畫，避免疲勞時勉強趕路。",
    category: "skills",
    tags: ["安全", "長途旅行", "輪胎", "保養"],
    excerpt: "整理出發前的車況檢查、裝載方式與途中休息規劃。",
    content: [
      { type: "paragraph", text: "長途騎乘增加連續操作時間，也讓天候、路況與疲勞更難預測。計畫應保留彈性，不以固定抵達時間取代安全判斷。" },
      { type: "heading", text: "出發前規劃路線與車況" },
      { type: "list", items: ["查看路線、天氣、施工與補給點，預先找好安全休息位置。", "依車主手冊確認輪胎、燈具、煞車、油液與保養狀況。", "行李固定牢靠，避免遮擋燈具、車牌、視線或影響車輛平衡。"] },
      { type: "heading", text: "留意疲勞訊號" },
      { type: "paragraph", text: "注意力下降、頻繁打哈欠或反應變慢時，應在安全處休息。休息頻率依個人狀況與路況調整；感到疲倦時不要依賴咖啡或意志力繼續趕路。" },
      { type: "callout", title: "同行約定", text: "與同伴事先確認集合點、走散後的聯絡方式及各自可接受的騎乘節奏，避免以跟車壓力取代安全距離。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-11-05",
    updatedDate: "2026-11-05",
    readTime: 5,
    featured: false,
    relatedArticles: ["skills-rain-riding", "maintenance-tires", "safety-pre-ride"],
  },
  {
    id: "maintenance-tires",
    title: "輪胎與胎壓檢查：出發前花一點時間看一眼",
    subtitle: "依車輛標示確認胎壓，並留意磨耗、裂痕與異物等變化。",
    category: "maintenance",
    tags: ["保養", "輪胎", "安全"],
    excerpt: "認識日常輪胎檢視項目，以及發現異常時的安全處理方式。",
    content: [
      { type: "paragraph", text: "輪胎是車輛與路面接觸的重要部件。日常目視檢查不能取代專業檢修，但可以協助及早發現明顯異常。" },
      { type: "heading", text: "檢查哪些地方" },
      { type: "list", items: ["使用適當工具測量胎壓，並依車主手冊或車身標示的條件確認。", "觀察胎面磨耗指示、裂痕、鼓包、異物及不均勻磨耗。", "留意行駛時是否出現異常震動、偏移或胎壓警示。"] },
      { type: "heading", text: "異常時不要勉強上路" },
      { type: "paragraph", text: "發現明顯破損、鼓包、快速漏氣或操控異常，應在安全處停車並聯絡道路救援或合格維修人員。不要自行拔除可能造成漏氣的異物。" },
      { type: "callout", title: "胎壓參考", text: "胎壓數值會依車型、載重及測量條件不同。不要直接套用其他車輛或網路上未確認的數字。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-10-30",
    updatedDate: "2026-11-20",
    readTime: 4,
    featured: false,
    relatedArticles: ["skills-rain-riding", "skills-long-trip", "safety-pre-ride"],
  },
  {
    id: "maintenance-oil",
    title: "機油與定期保養：先看手冊，再建立自己的紀錄",
    subtitle: "機油規格與更換週期依車款而異，保養紀錄有助於追蹤車況。",
    category: "maintenance",
    tags: ["保養", "引擎"],
    excerpt: "整理閱讀保養手冊、觀察油液狀況及保存維修紀錄的基本方式。",
    content: [
      { type: "paragraph", text: "機油協助引擎潤滑與散熱，但不同引擎設計對油品規格和保養方式的要求不同。選購或更換前，應先確認車主手冊及車款資訊。" },
      { type: "heading", text: "建立正確的保養依據" },
      { type: "list", items: ["依手冊確認建議油品規格、檢查方式及保養里程或時間條件。", "記錄日期、里程、使用的零件或油品，以及執行保養的店家。", "若出現警示燈、異音、漏油或油位異常，不要只靠補充油液掩蓋問題。"] },
      { type: "heading", text: "不確定時詢問專業人員" },
      { type: "paragraph", text: "不熟悉量測或更換程序時，請交由合格維修人員處理。廢油與耗材也應依所在地規定回收，不要倒入排水系統或一般環境。" },
      { type: "callout", title: "週期提醒", text: "本文不提供通用更換里程。保養週期以該車款最新車主手冊及專業檢查結果為準。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-10-25",
    updatedDate: "2026-11-02",
    readTime: 4,
    featured: false,
    relatedArticles: ["maintenance-chain-brakes", "maintenance-tires", "safety-pre-ride"],
  },
  {
    id: "maintenance-chain-brakes",
    title: "鏈條與煞車日常觀察：異常就交給專業檢查",
    subtitle: "清潔與調整方式要依車款手冊，煞車異常不可忽視。",
    category: "maintenance",
    tags: ["保養", "煞車", "安全"],
    excerpt: "說明鏈條、煞車的日常觀察重點，以及何時應停止使用車輛。",
    content: [
      { type: "paragraph", text: "鏈條傳動與煞車系統的結構及維護方式依車型而異。日常可留意外觀與異常徵兆，但調整和維修應依手冊或交由專業人員處理。" },
      { type: "heading", text: "鏈條傳動車款" },
      { type: "paragraph", text: "觀察鏈條是否有明顯鏽蝕、損傷、異常鬆緊或不順暢。清潔、潤滑與張力檢查需使用適合的用品和方法，並遵循車主手冊；不熟悉時請交由維修人員處理。" },
      { type: "heading", text: "煞車狀況不可拖延" },
      { type: "list", items: ["留意煞車手感突然改變、異音、漏液或警示燈。", "煞車皮與煞車油的檢查方式及更換條件依車款手冊。", "若制動能力異常，應停止騎乘並聯絡合格維修或道路救援。"] },
      { type: "callout", title: "安全注意", text: "不要在支撐不穩或引擎運轉時觸碰傳動部件。涉及煞車的拆裝與修復應由具備適當能力的專業人員執行。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-10-18",
    updatedDate: "2026-10-18",
    readTime: 5,
    featured: false,
    relatedArticles: ["maintenance-oil", "maintenance-tires", "safety-pre-ride"],
  },
  {
    id: "safety-helmet-gear",
    title: "安全帽與護具怎麼挑？先確認合身與使用狀況",
    subtitle: "防護裝備應合身、狀態良好，並符合所在地適用規範。",
    category: "safety",
    tags: ["安全", "裝備", "新手"],
    excerpt: "從配戴穩定、視野及保養狀況，檢視安全帽與騎乘裝備。",
    content: [
      { type: "paragraph", text: "安全帽及其他防護裝備能提供一定程度的防護，但不能消除事故風險。選購前應確認所在地法規、產品標示與自身尺寸。" },
      { type: "heading", text: "安全帽合身檢查" },
      { type: "list", items: ["試戴時確認內襯貼合、不明顯晃動，且不造成局部疼痛。", "扣好帽帶後確認帽體穩定，並檢查視野及鏡片操作。", "檢查外殼、內襯與扣具是否受損；曾經受撞擊或狀態不明時，諮詢製造商或專業通路。"] },
      { type: "heading", text: "依環境搭配其他裝備" },
      { type: "paragraph", text: "手套、具保護設計的外套、長褲與包覆性鞋款可依氣候和行程選擇。確保裝備不會妨礙視線、操控、關節活動或車輛操作。" },
      { type: "callout", title: "購買前確認", text: "不要只依外觀或尺寸標籤判斷合適度；產品認證、使用期限與維護方式請以所在地規定及製造商說明為準。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-10-12",
    updatedDate: "2026-11-12",
    readTime: 4,
    featured: true,
    relatedArticles: ["safety-pre-ride", "skills-riding-posture", "skills-rain-riding"],
  },
  {
    id: "safety-pre-ride",
    title: "出發前的快速檢查：先確認看得到、停得下、車況正常",
    subtitle: "用固定順序檢視輪胎、燈具、煞車與周遭環境。",
    category: "safety",
    tags: ["安全", "輪胎", "煞車", "保養"],
    excerpt: "建立簡單的行前檢查習慣，發現異常時先處理再出發。",
    content: [
      { type: "paragraph", text: "行前檢查不需複雜工具，重點是留意明顯變化並依車主手冊執行。若發現可能影響行車安全的問題，不要勉強上路。" },
      { type: "heading", text: "依固定順序查看" },
      { type: "list", items: ["輪胎：查看外觀、異物、胎面狀況及適用的胎壓資訊。", "燈具與視線：確認頭燈、方向燈、煞車燈與後視鏡清晰可用。", "煞車與車身：留意操控手感、異音、漏液、鬆脫或警示燈。", "騎士與環境：扣妥安全帽，確認衣物不會捲入車輪或妨礙操作。"] },
      { type: "heading", text: "異常時先停下來" },
      { type: "paragraph", text: "出現煞車異常、輪胎損傷、燈具失效或不明警示時，先停在安全位置並諮詢合格維修人員。檢查結果無法確認時，不要以短程試騎代替專業檢修。" },
      { type: "callout", title: "每台車不同", text: "本清單是一般觀察提示，不能取代車主手冊、定期保養或專業檢查。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-10-08",
    updatedDate: "2026-11-30",
    readTime: 4,
    featured: false,
    relatedArticles: ["maintenance-tires", "maintenance-chain-brakes", "safety-helmet-gear"],
  },
  {
    id: "guide-motorcycle-types",
    title: "用座高、車重與扭力讀懂車款規格",
    subtitle: "數字能協助比較，但試坐與了解規格標示同樣重要。",
    category: "guide",
    tags: ["車款選擇", "新手", "引擎"],
    excerpt: "認識座高、車重、馬力與扭力的基本意義及比較時的注意事項。",
    content: [
      { type: "paragraph", text: "型錄上的規格適合用來縮小比較範圍，卻不能完全描述實際騎乘感受。車身重心、座墊寬度、懸吊設定和配備都可能影響操控感。" },
      { type: "heading", text: "幾個常見數值" },
      { type: "list", items: ["座高：以毫米標示的座墊高度參考值；座墊寬度和懸吊下沉也會影響雙腳著地感。", "車重：應留意標示是乾重、整備重或其他定義，並使用相同口徑比較。", "扭力與馬力：代表不同的動力資訊，還需配合轉速、傳動與車重理解。"] },
      { type: "heading", text: "試坐時檢查實際操作" },
      { type: "paragraph", text: "確認能否穩定扶車、推行、轉向與操作駐車架。若車輛重量或腳部支撐感讓你不安，應尋求門市協助，不要只依型錄數字下結論。" },
      { type: "callout", title: "公平比較", text: "不同品牌可能採用不同測量條件與規格定義。比較前先確認來源、年份及單位一致。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-10-02",
    updatedDate: "2026-10-02",
    readTime: 5,
    featured: false,
    relatedArticles: ["basics-displacement", "basics-bike-types", "basics-first-bike"],
  },
  {
    id: "guide-controls-and-features",
    title: "新車配備怎麼比較：從實際用途檢查操作介面",
    subtitle: "燈具、儀表與輔助系統的名稱相似，功能仍應逐項確認。",
    category: "guide",
    tags: ["車款選擇", "安全", "新手"],
    excerpt: "比較配備時先確認功能、操作方式與維護需求，不只看配備清單。",
    content: [
      { type: "paragraph", text: "車款配備可能因年式、版本與販售地區而變動。購車前應確認實車配置，了解操作方式以及是否需要額外維護。" },
      { type: "heading", text: "把配備放回日常情境" },
      { type: "list", items: ["儀表與燈具：確認白天及夜間的辨識度、操作方式和警示資訊。", "煞車或電子輔助：詢問系統何時介入、有哪些限制，以及警示燈代表什麼。", "置物與電源：確認尺寸、負載限制、供電方式及防水條件。"] },
      { type: "heading", text: "交車時熟悉操作" },
      { type: "paragraph", text: "請門市示範常用控制與儀表提示，並閱讀該車款手冊。騎乘時不要為了操作選單而分心，必要時先停在安全位置。" },
      { type: "callout", title: "版本確認", text: "本文不替代產品說明或法規資訊；配備名稱與功能以實際販售版本及製造商資料為準。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-09-26",
    updatedDate: "2026-10-01",
    readTime: 4,
    featured: false,
    relatedArticles: ["guide-motorcycle-types", "safety-pre-ride", "safety-helmet-gear"],
  },
  {
    id: "skills-emergency-braking",
    title: "理解煞車與安全距離：提早觀察，避免突然操作",
    subtitle: "保持可用的反應空間，並透過合格訓練熟悉車輛煞車。",
    category: "skills",
    tags: ["安全", "煞車", "新手"],
    excerpt: "從視線、跟車距離及練習環境，建立更穩定的風險管理習慣。",
    content: [
      { type: "paragraph", text: "道路上的煞車距離會受到速度、路面、輪胎、車況、載重與騎士反應影響。不存在適用所有情況的固定安全距離，應保留足以觀察與反應的空間。" },
      { type: "heading", text: "提早辨識變化" },
      { type: "list", items: ["持續觀察前方交通、路口與可能突然出現的障礙。", "依能見度、速度和路面狀況調整跟車距離，視線受阻時更保守。", "避免分心、貼近大型車尾或在不熟悉路面上急促操作。"] },
      { type: "heading", text: "在安全環境學習操作" },
      { type: "paragraph", text: "前後煞車的配置與建議操作依車款而異。請先閱讀車主手冊，並由合格教練在適當場地指導練習，不要在一般道路上刻意測試極限煞車。" },
      { type: "callout", title: "車況異常", text: "煞車手感、制動力或警示燈異常時，停止騎乘並安排專業檢查。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-09-20",
    updatedDate: "2026-09-20",
    readTime: 5,
    featured: false,
    relatedArticles: ["maintenance-chain-brakes", "skills-riding-posture", "safety-pre-ride"],
  },
  {
    id: "maintenance-suspension",
    title: "懸吊系統的日常觀察：留意漏油與異常回饋",
    subtitle: "前後懸吊設定因車款而異，異常聲響或操控變化應安排檢查。",
    category: "maintenance",
    tags: ["保養", "安全", "新手"],
    excerpt: "認識避震器外觀與行車回饋的觀察重點，不自行拆解受力部件。",
    content: [
      { type: "paragraph", text: "懸吊系統協助車輪跟隨路面並影響車輛穩定性。車款結構、調整方式與保養需求各有不同，日常觀察不能代替技師檢查。" },
      { type: "heading", text: "可以留意的變化" },
      { type: "list", items: ["查看避震器周圍是否有明顯油漬、損傷或鬆動。", "留意行駛時反覆彈跳、異常聲響、偏移或操控感突然改變。", "清潔與調整方式依車主手冊，不要在支撐不穩時拆解懸吊部件。"] },
      { type: "heading", text: "何時尋求檢查" },
      { type: "paragraph", text: "發現漏油、碰撞損傷或車輛明顯不穩時，先停止騎乘並聯絡合格維修人員。不要用提高速度或改變未確認的設定來掩蓋異常。" },
      { type: "callout", title: "調整提醒", text: "預載與阻尼設定需依車款、載重及製造商說明處理；不確定時請交由專業人員評估。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-09-16",
    updatedDate: "2026-10-10",
    readTime: 4,
    featured: false,
    relatedArticles: ["maintenance-tires", "safety-pre-ride", "guide-motorcycle-types"],
  },
  {
    id: "guide-chassis",
    title: "車架與車體結構：認識支撐車輛的基本配置",
    subtitle: "車架形式與重心配置會因車型不同，規格名稱需搭配實車理解。",
    category: "guide",
    tags: ["車款選擇", "安全", "車體結構"],
    excerpt: "從車架、車身配置與車輛重量分布，理解型錄中不容易看見的差異。",
    content: [
      { type: "paragraph", text: "車架是車輛結構的重要部分，與引擎、懸吊及車身零件共同承受行車中的負荷。不同車型採用的結構與配置各異，名稱本身不代表絕對的強度或操控表現。" },
      { type: "heading", text: "看型錄之外也要看實車" },
      { type: "list", items: ["確認車重數字的定義與測量條件，再進行車款比較。", "試坐時留意把手、腳踏、座墊與油箱的位置是否適合自己的身形。", "詢問車架或車身部件維修、配件安裝與保固相關注意事項。"] },
      { type: "heading", text: "碰撞後的處理" },
      { type: "paragraph", text: "外觀沒有明顯裂痕不代表結構一定無損。若車輛曾受碰撞或出現方向偏移，請停止騎乘並由合格維修人員檢查。" },
      { type: "callout", title: "資訊來源", text: "車架材質、形式及維修限制請以該車款製造商資料與專業檢查結果為準。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-09-12",
    updatedDate: "2026-09-12",
    readTime: 4,
    featured: false,
    relatedArticles: ["guide-motorcycle-types", "guide-controls-and-features", "basics-first-bike"],
  },
  {
    id: "safety-electrical",
    title: "電瓶與燈具檢查：從啟動狀況和警示徵兆開始",
    subtitle: "電裝問題可能影響照明與啟動，改裝或維修前先確認車款規範。",
    category: "safety",
    tags: ["安全", "保養", "電裝", "裝備"],
    excerpt: "留意電瓶啟動、照明與儀表警示，有異常時避免自行拆改線路。",
    content: [
      { type: "paragraph", text: "電瓶供應車輛部分電裝所需電力，燈具則協助騎士看見道路並讓其他用路人辨識車輛。不同車型的電路配置與檢查方式不同。" },
      { type: "heading", text: "行前觀察" },
      { type: "list", items: ["確認頭燈、方向燈、尾燈與煞車燈可正常作動。", "留意啟動變慢、儀表異常或電力警示等近期變化。", "長時間停放或更換電瓶時，依車主手冊及製造商建議處理。"] },
      { type: "heading", text: "避免不明線路改裝" },
      { type: "paragraph", text: "額外用電設備可能增加電路負荷或影響保固。安裝前先確認車款供電方式、保險絲配置和防水需求，交由熟悉該車型的專業人員處理。" },
      { type: "callout", title: "異常處理", text: "若線路發熱、出現焦味、冒煙或保險絲反覆熔斷，應在安全處停止使用並尋求專業檢修。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-09-08",
    updatedDate: "2026-10-08",
    readTime: 4,
    featured: false,
    relatedArticles: ["safety-pre-ride", "guide-controls-and-features", "maintenance-oil"],
  },
  {
    id: "guide-electronic-control",
    title: "機電控制入門：感測器與儀表警示各自代表什麼",
    subtitle: "電子輔助系統有其啟用條件與限制，警示燈不應被忽略。",
    category: "guide",
    tags: ["安全", "機電控制", "車款選擇"],
    excerpt: "理解電子控制系統的基本角色，並養成查閱車主手冊的習慣。",
    content: [
      { type: "paragraph", text: "現代機車可能透過感測器、控制單元與執行元件監測或調整部分車輛功能。不同車款的系統、操作方式與警示定義並不相同。" },
      { type: "heading", text: "電子輔助不是免責保障" },
      { type: "paragraph", text: "輔助系統只能在設計條件內運作，不能取代正確駕駛、車輛保養或適當路況判斷。了解系統名稱、介入時機與限制，應以該車款手冊為準。" },
      { type: "heading", text: "遇到警示時" },
      { type: "list", items: ["記下警示燈圖示及出現時機，先確認手冊中的說明。", "若警示伴隨操控異常、動力異常或持續亮起，安全停車並聯絡維修據點。", "不要自行短接感測器、關閉警示或改動控制模組。"] },
      { type: "callout", title: "購車前詢問", text: "請門市示範該版本的儀表訊息與輔助功能，並確認其適用條件及維護方式。" },
    ],
    coverImage,
    author: editorialAuthor,
    publishDate: "2026-09-03",
    updatedDate: "2026-09-03",
    readTime: 4,
    featured: false,
    relatedArticles: ["guide-controls-and-features", "safety-pre-ride", "guide-chassis"],
  },
]);

export function validateGarageArticles(articles = GARAGE_ARTICLES) {
  const issues = [];
  const categoryIds = new Set(GARAGE_CATEGORIES.map((category) => category.id));
  const ids = new Set();
  const duplicateIds = new Set();

  articles.forEach((article) => {
    if (!article || typeof article !== "object") {
      issues.push("文章資料格式無效。");
      return;
    }

    if (typeof article.id !== "string" || !article.id.trim()) {
      issues.push("文章缺少有效 ID。");
    } else if (ids.has(article.id)) {
      duplicateIds.add(article.id);
    } else {
      ids.add(article.id);
    }

    ["title", "subtitle", "excerpt", "author", "coverImage"].forEach((field) => {
      if (typeof article[field] !== "string" || !article[field].trim()) {
        issues.push(`${article.id || "未知文章"} 缺少 ${field}。`);
      }
    });

    if (!categoryIds.has(article.category)) issues.push(`${article.id} 的分類無效。`);
    if (!Array.isArray(article.tags) || article.tags.some((tag) => typeof tag !== "string" || !tag.trim())) {
      issues.push(`${article.id} 的標籤資料無效。`);
    }
    if (!Array.isArray(article.content) || article.content.length === 0) {
      issues.push(`${article.id} 缺少文章內容。`);
    }
    ["publishDate", "updatedDate"].forEach((field) => {
      const date = article[field];
      const parsedDate = typeof date === "string" ? new Date(`${date}T00:00:00Z`) : null;
      if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)
        || Number.isNaN(parsedDate?.getTime())
        || parsedDate.toISOString().slice(0, 10) !== date) {
        issues.push(`${article.id} 的 ${field} 格式無效。`);
      }
    });
    if (!Number.isInteger(article.readTime) || article.readTime < 1) {
      issues.push(`${article.id} 的閱讀時間無效。`);
    }
    if (!Array.isArray(article.relatedArticles)) {
      issues.push(`${article.id} 的相關文章資料無效。`);
    }
    if (typeof article.featured !== "boolean") {
      issues.push(`${article.id} 的精選狀態無效。`);
    }
  });

  duplicateIds.forEach((id) => issues.push(`文章 ID 重複：${id}。`));
  articles.forEach((article) => {
    if (!Array.isArray(article?.relatedArticles)) return;
    article.relatedArticles.forEach((id) => {
      if (!ids.has(id)) issues.push(`${article.id} 的相關文章不存在：${id}。`);
    });
  });

  return issues;
}

export function getGarageArticle(id) {
  return GARAGE_ARTICLES.find((article) => article.id === id) || null;
}
