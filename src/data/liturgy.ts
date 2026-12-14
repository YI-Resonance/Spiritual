import type { DailyGospel, LiturgicalDayInfo, SaintInfo } from "../types";

const WEEKDAYS_ZH = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getFirstSundayOfAdvent(year: number): Date {
  const nov30 = new Date(year, 10, 30);
  const dayOfWeek = nov30.getDay();
  // Nearest Sunday to Nov 30 (Sunday = 0)
  const diff = dayOfWeek <= 3 ? -dayOfWeek : 7 - dayOfWeek;
  return addDays(nov30, diff);
}

export function getLiturgicalDayInfo(inputDate: Date = new Date()): LiturgicalDayInfo {
  const d = stripTime(inputDate);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const dateISO = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const formattedDate = `${year} 年 ${month} 月 ${day} 日`;
  const weekdayLabel = WEEKDAYS_ZH[d.getDay()];

  const easter = getEasterSunday(year);
  const ashWednesday = addDays(easter, -46);
  const palmSunday = addDays(easter, -7);
  const pentecost = addDays(easter, 49);
  const adventStart = getFirstSundayOfAdvent(year);
  const christmas = new Date(year, 11, 25);
  const prevChristmas = new Date(year - 1, 11, 25);
  const epiphanyWindowEnd = new Date(year, 0, 12);

  // Determine season
  if (d >= adventStart && d < christmas) {
    const weeks = Math.floor((d.getTime() - adventStart.getTime()) / (7 * 86400000)) + 1;
    const isGaudete = weeks === 3 && d.getDay() === 0;
    const weekNames = ["第一週", "第二週", "第三週", "第四週"];
    const weekLabel = weekNames[Math.min(weeks - 1, 3)];
    return {
      dateISO,
      formattedDate,
      weekdayLabel,
      seasonName: isGaudete ? "將臨期第三主日（喜樂主日）" : `將臨期${weekLabel}`,
      seasonSubtitle: "警醒等候、懷抱盼望預備心靈迎接基督",
      colorKey: isGaudete ? "rose" : "violet",
      colorLabel: isGaudete ? "玫瑰紫" : "紫",
      accentHex: isGaudete ? "#C8849B" : "#9D7CE2",
      glowRgba: isGaudete ? "rgba(200, 132, 155, 0.16)" : "rgba(157, 124, 226, 0.16)",
      seasonMeditation: "在靜夜之中點亮微光，為降生於人心深處的厄瑪奴耳預備一條平直的道路。",
    };
  }

  if (d >= christmas || d <= epiphanyWindowEnd) {
    const isPrev = d <= epiphanyWindowEnd;
    void prevChristmas;
    return {
      dateISO,
      formattedDate,
      weekdayLabel,
      seasonName: isPrev && month === 1 && day >= 6 ? "主顯節後聖誕期" : "聖誕期",
      seasonSubtitle: "聖言成了血肉，寄居在我們中間",
      colorKey: "white",
      colorLabel: "白金",
      accentHex: "#E5C675",
      glowRgba: "rgba(229, 198, 117, 0.16)",
      seasonMeditation: "默觀白冷馬槽的謙卑與溫柔，真光已在黑夜中照耀，黑暗決不能勝過祂。",
    };
  }

  if (d >= ashWednesday && d < palmSunday) {
    const laetareSunday = addDays(easter, -21);
    const isLaetare = d.getTime() === laetareSunday.getTime();
    return {
      dateISO,
      formattedDate,
      weekdayLabel,
      seasonName: isLaetare ? "四旬期第四主日（喜樂主日）" : "四旬期",
      seasonSubtitle: "祈禱、克己與愛德施捨的悔改旅程",
      colorKey: isLaetare ? "rose" : "violet",
      colorLabel: isLaetare ? "玫瑰紫" : "紫",
      accentHex: isLaetare ? "#C8849B" : "#8B6BC1",
      glowRgba: isLaetare ? "rgba(200, 132, 155, 0.16)" : "rgba(139, 107, 193, 0.16)",
      seasonMeditation: "撕裂你們的心，而不是撕裂衣服，全心歸向慈悲寬仁的天主。",
    };
  }

  if (d >= palmSunday && d < easter) {
    return {
      dateISO,
      formattedDate,
      weekdayLabel,
      seasonName: "聖週",
      seasonSubtitle: "陪伴主耶穌走上苦路與逾越奧蹟",
      colorKey: "red",
      colorLabel: "深紅",
      accentHex: "#C96868",
      glowRgba: "rgba(201, 104, 104, 0.18)",
      seasonMeditation: "在靜默與哀悼中凝視十字架上的愛，一粒麥子不落在地裡死了，仍是一粒。",
    };
  }

  if (d >= easter && d <= pentecost) {
    const isPentecost = d.getTime() === pentecost.getTime();
    return {
      dateISO,
      formattedDate,
      weekdayLabel,
      seasonName: isPentecost ? "聖神降臨節" : "復活期",
      seasonSubtitle: "基督確實復活了，阿肋路亞",
      colorKey: isPentecost ? "red" : "white",
      colorLabel: isPentecost ? "紅" : "白金",
      accentHex: isPentecost ? "#C96868" : "#E5C675",
      glowRgba: isPentecost ? "rgba(201, 104, 104, 0.18)" : "rgba(229, 198, 117, 0.16)",
      seasonMeditation: "願復活主基督的平安進入你的靈魂深處，驅散一切憂懼與陰霾。",
    };
  }

  return {
    dateISO,
    formattedDate,
    weekdayLabel,
    seasonName: "常年期",
    seasonSubtitle: "在日常的平凡步履中跟隨基督",
    colorKey: "green",
    colorLabel: "綠",
    accentHex: "#74A882",
    glowRgba: "rgba(116, 168, 130, 0.15)",
    seasonMeditation: "在平凡的日子裡保持覺察與感恩，細聽聖神在日常工作與關係中的微聲。",
  };
}

const FIXED_SAINTS: Record<string, SaintInfo> = {
  "12-12": {
    name: "瓜達盧佩聖母",
    latinOrEnglish: "Our Lady of Guadalupe",
    title: "美洲主保",
    feastDate: "12 月 12 日",
    biography: "1531 年聖母在墨西哥特佩亞克山丘顯現給原住民聖若望．狄雅哥，並奇蹟般地將聖像印於粗麻斗篷上，安慰弱小者並引領美洲大地歸向基督。",
    quote: "「我豈不是在這裡作你的母親嗎？你豈不是在我的蔭庇與保護之下嗎？」",
    virtue: "信賴聖母的母愛與關懷弱小",
  },
  "12-13": {
    name: "聖女路濟亞",
    latinOrEnglish: "St. Lucy of Syracuse",
    title: "貞女殉道 · 光明之聖女",
    feastDate: "12 月 13 日",
    biography: "四世紀初義大利敘拉古的青年貞女，於戴克里先教難期間堅貞不屈，將財產全數施捨給窮人，因堅守對基督的忠貞而為主殉道。其名字「Lucia」源自拉丁文 Lux（光），教會在黑夜最長的冬季紀念她帶來基督的光明。",
    quote: "「凡過着貞潔與虔敬生活的人，自己就是聖神的宮殿。」",
    virtue: "黑夜中的堅貞望德與心靈清明",
  },
  "12-14": {
    name: "聖十字若望",
    latinOrEnglish: "St. John of the Cross",
    title: "司鐸 · 教會聖師",
    feastDate: "12 月 14 日",
    biography: "十六世紀西班牙加爾默羅會士，與聖女大德蘭共同推動會規革新。他在被囚禁的黑暗歲月中寫下《心靈黑夜》等不朽靈修詩篇，教導人即使在神枯與暗夜裡，天主仍以純粹的愛帶領靈魂與祂結合。",
    quote: "「到了生命的黃昏，我們將依照愛德受審判。」",
    virtue: "於靈魂黑夜中仍專注於愛主",
  },
  "01-01": {
    name: "天主之母瑪利亞",
    latinOrEnglish: "Mary, Mother of God",
    title: "敬禮天主之母",
    feastDate: "1 月 1 日",
    biography: "教會在歲首第一天尊崇童貞聖母瑪利亞為天主之母，學習她把一切遇見的事默存心中，反覆思想。",
    quote: "「瑪利亞卻把這一切事默存在心中，反覆思想。」（路二 19）",
    virtue: "默存聖言與順服主旨",
  },
  "03-19": {
    name: "大聖若瑟",
    latinOrEnglish: "St. Joseph, Spouse of the Blessed Virgin Mary",
    title: "聖母淨配 · 普世教會主保",
    feastDate: "3 月 19 日",
    biography: "納匝肋的木匠義人，聖經未記載他任何一句言語，卻記載他每一次在夢中領受天主旨意後立刻醒來照行，默默守護聖母與聖嬰耶穌。",
    quote: "「若瑟從睡夢中醒來，就照上主的天使所囑咐的辦了。」（瑪一 24）",
    virtue: "靜默的忠信與負責任的守護",
  },
  "10-01": {
    name: "聖女小德蘭",
    latinOrEnglish: "St. Thérèse of Lisieux",
    title: "耶穌聖嬰德蘭 · 教會聖師",
    feastDate: "10 月 1 日",
    biography: "法國里修加爾默羅會修女，年僅廿四歲離世，卻以《靈心小史》中的「神嬰小道」影響無數信友：在平凡微小之事中懷抱極大的愛去完成。",
    quote: "「在教會的心臟裡，我要成為愛。」",
    virtue: "在微小日常中實踐信賴與愛",
  },
  "10-04": {
    name: "聖方濟各．亞西西",
    latinOrEnglish: "St. Francis of Assisi",
    title: "執事 · 方濟各會創始人",
    feastDate: "10 月 4 日",
    biography: "放棄富商家庭的優渥生活，擁抱神貧姊妹，以溫柔謙卑的心與萬物為友，奉獻一生宣講和平與基督的聖愛。",
    quote: "「主，請使我作你和平的工具。」",
    virtue: "簡樸神貧與和平之愛",
  },
};

const FALLBACK_SAINTS: SaintInfo[] = [
  {
    name: "聖依納爵．羅耀拉",
    latinOrEnglish: "St. Ignatius of Loyola",
    title: "司鐸 · 耶穌會會祖",
    feastDate: "7 月 31 日",
    biography: "十六世紀西班牙聖人，於養傷閱讀聖人傳記時領悟神慰與神枯的分辨，著成《神操》，並留下流傳至今的每日「意識省察」祈禱法，幫助信友在日常中尋見天主。",
    quote: "「愛應當更多表現在行動上，而不是言語上。」",
    virtue: "分辨神類與每日省察",
  },
  {
    name: "聖奧斯定",
    latinOrEnglish: "St. Augustine of Hippo",
    title: "主教 · 教會聖師",
    feastDate: "8 月 28 日",
    biography: "曾多年在哲學與情慾的迷霧中尋覓真理，最終因母親聖婦莫尼加長年的淚水祈禱與聖言光照而歸信，寫下靈修經典《懺悔錄》。",
    quote: "「你為你自己造了我們，我們的心除非安息在你內，便不得安寧。」",
    virtue: "誠實自省與渴慕真理",
  },
  {
    name: "聖女大德蘭",
    latinOrEnglish: "St. Teresa of Ávila",
    title: "貞女 · 教會聖師",
    feastDate: "10 月 15 日",
    biography: "西班牙阿維拉加爾默羅會的靈修導師，教導基督徒心禱並非繁複的思慮，而是「與深愛我們的那一位朋友作親密的交談」。",
    quote: "「願什麼都不能使你煩擾，什麼都不能使你驚慌，唯獨天主使人滿足。」",
    virtue: "內在心禱與沉著交託",
  },
  {
    name: "聖傅天娜修女",
    latinOrEnglish: "St. Maria Faustina Kowalska",
    title: "救主慈悲的宗徒",
    feastDate: "10 月 5 日",
    biography: "波蘭仁愛聖母修會修女，在謙卑隱密的生活中領受耶穌慈悲的啟示，教導世人以「耶穌，我信賴你」誦念慈悲串經，向天主的無限仁慈敞開心門。",
    quote: "「耶穌，我信賴你。」",
    virtue: "對天主慈悲的無條件信靠",
  },
  {
    name: "聖婦莫尼加",
    latinOrEnglish: "St. Monica",
    title: "祈禱與恆心之表率",
    feastDate: "8 月 27 日",
    biography: "聖奧斯定的母親，面對丈夫的暴躁與兒子多年的迷失，始終沒有放棄祈禱與溫柔的陪伴，見證了恆心祈禱的深厚力量。",
    quote: "「為兒女流的眼淚，天主決不會輕視。」",
    virtue: "恆心祈禱與柔和的堅毅",
  },
];

const DAILY_GOSPELS: DailyGospel[] = [
  {
    id: "advent-gaudete-john",
    title: "你們應常在主內喜樂",
    reference: "斐理伯書 4:4-7（將臨期第三主日讀經二）",
    seasonTag: "將臨期 · 喜樂與平安",
    verses: [
      "「你們在主內應當常常喜樂，我再說：你們應當喜樂！你們的寬仁應當叫眾人知道：主已經臨近了。",
      "你們什麼也不要掛慮，只在一切事上，以懇求和祈禱，懷着感謝之心，向天主呈上你們的請求；",
      "這樣，天主那超乎各種意想的平安，必要在基督耶穌內固守你們的心思念慮。」",
    ],
    lectioPrompt: "在今晚讀這段經文時，哪一個詞句特別停留在你心中？（例如：「什麼也不要掛慮」、「懷着感謝之心」或「超乎各種意想的平安」）",
    meditatioPrompt: "此刻有哪些掛慮正在悄悄佔據你的夜思？如果把它們交在已經臨近的主手中，你的心會出現怎樣的空間？",
    oratioPrompt: "試著將今天最令你牽掛的一件事，用感謝與信賴的話語向天主訴說。",
    contemplatioPrompt: "在靜默中停留一兩分鐘，單純容許基督超乎意想的平安包圍你的呼吸與思緒。",
  },
  {
    id: "john-15-vine",
    title: "我是葡萄樹，你們是枝條",
    reference: "若望福音 15:4-5, 9",
    seasonTag: "常年期 · 住於主內",
    verses: [
      "「你們住在我內，我也住在你們內。正如枝條若不留在葡萄樹上，憑自己不能結實；你們若不住在我內，也一無所能。",
      "我是葡萄樹，你們是枝條；那住在我內，我也住在他內的，他就結許多的果實，因為離了我，你們什麼也不能作。",
      "正如父愛了我，同樣我也愛了你們；你們應存在我的愛內。」",
    ],
    lectioPrompt: "輕聲緩慢地重讀「住在我內」這四個字，感受耶穌對你發出的邀請。",
    meditatioPrompt: "回想今天的生活，你是憑自己的焦慮去應付一切，還是記得自己只是連於葡萄樹上的枝條？",
    oratioPrompt: "向主承認你的有限與疲憊，祈求祂重新將你的心接回愛的泉源中。",
    contemplatioPrompt: "不必急於說很多話，安靜地「存在祂的愛內」，讓白天的忙碌逐漸沉澱。",
  },
  {
    id: "matthew-11-rest",
    title: "凡勞苦和負重擔的，你們都到我跟前來",
    reference: "瑪竇福音 11:28-30",
    seasonTag: "夜間安息 · 心靈安慰",
    verses: [
      "「凡勞苦和負重擔的，你們都到我跟前來，我要使你們安息。",
      "你們背起我的軛，跟我學吧！因為我是良善心謙的：這樣你們必要找得你們靈魂的安息，",
      "因為我的軛是柔和的，我的擔子是輕鬆的。」",
    ],
    lectioPrompt: "留意經文中耶穌形容自己的兩個詞：「良善心謙」。這與你對今日壓力的感受有什麼對比？",
    meditatioPrompt: "此時此刻，你肩上背著哪一個其實不是天主要你單獨扛起的重擔？",
    oratioPrompt: "想像把今日的重擔一件一件放在聖堂祭台前，對耶穌說：「主，這份重擔請為我承擔。」",
    contemplatioPrompt: "閉上眼，感受「靈魂的安息」這份禮物，容許自己在夜色裡好好休息。",
  },
  {
    id: "psalm-139-searched",
    title: "上主，你鑒察了我，也認清了我",
    reference: "聖詠 139:1-5, 11-12",
    seasonTag: "夜禱默觀 · 天主的臨在",
    verses: [
      "「上主，你鑒察了我，也認清了我：我或坐或立，你全認清，你由遠處已明瞭我的心意。",
      "我或行走或躺臥，你已先知，我的一切行徑，你全熟識。",
      "我若說：願黑暗將我掩蔽，光明在我周圍變為黑夜；但是黑暗對你並不成為黑暗，黑夜與白晝一樣光明，黑暗與光明對你無所分別。」",
    ],
    lectioPrompt: "哪一句話讓你最深刻感受到天主對你的認識與溫柔注視？",
    meditatioPrompt: "在黑夜之中，我們常感到孤單或微不足道；但天主看黑夜一如白晝。你心中有哪些不敢讓人看見的角落，其實主早已明瞭並接納？",
    oratioPrompt: "感謝天主徹徹底底認識你、卻依然深愛你的奧蹟，並把明天的未知交託給祂。",
    contemplatioPrompt: "安靜地體會：即使我已入睡，那位不打盹也不睡的看守者仍在身旁。",
  },
  {
    id: "luke-1-magnificat",
    title: "我的靈魂頌揚上主",
    reference: "路加福音 1:46-50",
    seasonTag: "晚禱謝主曲 · 瑪利亞的謙卑",
    verses: [
      "「我的靈魂頌揚上主，我的心神歡躍於天主、我的救主，",
      "因為祂垂顧了祂婢女的卑微，今後萬世萬代都要稱我有福；",
      "因全能者在我身上行了大事，祂的名字是聖的，祂的仁慈世世代代於無窮世，賜與敬畏祂的人。」",
    ],
    lectioPrompt: "閱讀聖母的《謝主曲》，留意她如何看待自己的「卑微」與天主的「大事」。",
    meditatioPrompt: "今天有哪些看似微小、甚至不被人注意的片刻，其實藏著天主垂顧你的印記？",
    oratioPrompt: "與聖母瑪利亞一起，為今日領受的一切恩惠向全能者獻上感恩的讚美。",
    contemplatioPrompt: "學習聖母在靜默中「將一切默存心中」，以平靜的心結束這一天。",
  },
  {
    id: "john-14-peace",
    title: "我把平安留給你們",
    reference: "若望福音 14:27",
    seasonTag: "晚禱祝福 · 主賜平安",
    verses: [
      "「我把平安留給你們，我將我的平安賜給你們；我所賜給你們的，不像世界所賜的一樣。",
      "你們心裡不要煩亂，也不要膽怯。」",
    ],
    lectioPrompt: "耶穌把「世界所賜的平安」與「我的平安」區分開來。你覺得兩者最深的差別在哪裡？",
    meditatioPrompt: "今天什麼事情曾經讓你的心煩亂或膽怯？主耶穌的話語如何重新撫平那份不安？",
    oratioPrompt: "求主耶穌在今夜把祂親手賜予的平安，吹進你的心靈與你所掛念的家人心中。",
    contemplatioPrompt: "輕輕呼氣，在心底默唸：「主耶穌，我信賴你，你的平安與我同在。」",
  },
  {
    id: "luke-24-emmaus",
    title: "請同我們一起住下吧，因為時候已晚",
    reference: "路加福音 24:29-32",
    seasonTag: "黃昏與夜 · 厄瑪烏之路",
    verses: [
      "「他們強留祂說：『請同我們一起住下吧！因為時候已晚，日已落了。』耶穌就進去，同他們住下。",
      "當祂與他們坐席的時候，就拿起餅來，祝福了，擘開，遞給他們。",
      "他們的眼睛開了，這才認出祂來；祂卻由他們眼前不見了。他們彼此說：『當祂在路上與我們談話，給我們講解聖經的時候，我們的心不是火熱的嗎？』」",
    ],
    lectioPrompt: "反覆默想門徒的這句邀請：「請同我們一起住下吧！因為時候已晚。」",
    meditatioPrompt: "在白日落幕、精力耗盡的此刻，你是否也能看見主其實整天都在路上陪伴你前行？",
    oratioPrompt: "誠摯地邀請主耶穌今晚進入你的家、你的心室，與你同住。",
    contemplatioPrompt: "感受聖言與感恩祭在心中點燃的微溫，不再覺得自己孤單一人。",
  },
];

export function getSaintForDate(date: Date = new Date()): SaintInfo {
  const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  if (FIXED_SAINTS[key]) {
    return FIXED_SAINTS[key];
  }
  const dayOfYear = Math.floor(
    (stripTime(date).getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return FALLBACK_SAINTS[dayOfYear % FALLBACK_SAINTS.length];
}

export function getDailyGospel(date: Date = new Date(), liturgicalInfo?: LiturgicalDayInfo): DailyGospel {
  const info = liturgicalInfo ?? getLiturgicalDayInfo(date);
  if (info.seasonName.includes("將臨期第三主日") || (date.getMonth() === 11 && date.getDate() === 13)) {
    return DAILY_GOSPELS[0];
  }
  const dayOfYear = Math.floor(
    (stripTime(date).getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return DAILY_GOSPELS[(dayOfYear % (DAILY_GOSPELS.length - 1)) + 1];
}

export function getAllGospelReadings(): DailyGospel[] {
  return DAILY_GOSPELS;
}
