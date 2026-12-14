import type { MysteryKey, RosaryMysterySet } from "../types";

export const CATHOLIC_PRAYERS = {
  signOfCross: {
    title: "聖號經",
    text: "因父、及子、及聖神之名。阿們。",
  },
  apostlesCreed: {
    title: "宗徒信經",
    text: "我信全能的天主父，天地萬物的創造者。我信父的唯一子，我們的主耶穌基督。祂因聖神降孕，由童貞瑪利亞誕生。祂在比拉多執政時蒙難，被釘在十字架上，死而安葬。祂下降陰府，第三日從死者中復活。祂升了天，坐在全能天主父的右邊。祂要從天降來，審判生者死者。我信聖神。我信聖而公教會，諸聖的相通。我信罪過的赦免。我信肉身的復活。我信永恒的生命。阿們。",
  },
  ourFather: {
    title: "天主經",
    text: "我們的天父，願你的名受顯揚；願你的國來臨；願你的旨意奉行在人間，如同在天上。求你今天賞給我們日用的食糧；求你寬恕我們的罪過，如同我們寬恕別人一樣；不要讓我們陷於誘惑；但救我們免於凶惡。阿們。",
  },
  hailMary: {
    title: "聖母經",
    text: "萬福瑪利亞，你充滿聖寵，主與你同在。你在婦女中受讚頌，你的親子耶穌同受讚頌。天主聖母瑪利亞，求你現在和我們臨終時，為我們罪人祈求天主。阿們。",
  },
  gloryBe: {
    title: "聖三光榮經",
    text: "願光榮歸於父、及子、及聖神，起初如何，今日亦然，直到永遠。阿們。",
  },
  fatimaPrayer: {
    title: "法蒂瑪聖母禱詞",
    text: "吾主耶穌，請寬恕我們的罪過，救我們免地獄永火，求你把眾人的靈魂，特別是那些最需要你憐憫的靈魂，領到天國裡去。",
  },
  hailHolyQueen: {
    title: "又聖母經",
    text: "萬福母后！仁慈的母親，我們的生命，我們的甘飴，我們的希望。厄娃子孫，在此塵世，向你哀呼。在這涕泣之谷，向你歎息哭泣。我們的主保，求你回顧，憐視我們。一旦流亡期滿，使我們得見你的聖子，萬民稱頌的耶穌。童貞瑪利亞，你是寬仁的、慈悲的、甘飴的。天主聖母，請為我們祈求，使我們堪當承受基督的恩許。阿們。",
  },
  divineMercyOpening: {
    title: "慈悲串經導言",
    text: "耶穌啊，你斷氣了，生命的泉源為人靈湧流出來，仁慈的海洋為普世敞開了。生命的泉源，不可測度的天主慈悲啊，請覆蓋整個世界，把你自己完全傾注在我們身上。耶穌聖心所湧出的血和水，是我們慈悲的泉源，我信賴你。",
  },
  divineMercyEternalFather: {
    title: "獻給永生之父禱詞（大珠）",
    text: "永生之父，我把你至愛之子，我們的主耶穌基督的聖體、聖血、靈魂及天主性奉獻給你，以賠補我們及普世的罪過。",
  },
  divineMercySorrowfulPassion: {
    title: "求垂憐禱詞（小珠十遍）",
    text: "因祂的至悲慘苦難，求你垂憐我們及普世。",
  },
  divineMercyHolyGod: {
    title: "聖潔的天主（結束誦唸三遍）",
    text: "聖潔的天主，聖潔的強者，聖潔的永生者，求你垂憐我們及普世。阿們。",
  },
};

export const ROSARY_MYSTERY_SETS: Record<MysteryKey, RosaryMysterySet> = {
  joyful: {
    key: "joyful",
    name: "歡喜五端",
    weekdaysLabel: "星期一、星期六",
    mysteries: [
      {
        index: 1,
        title: "天使報喜（聖母領報）",
        scriptureRef: "路加福音 1:26-38",
        fruit: "謙遜",
        meditation: "在寂靜的夜晚裡，像聖母瑪利亞一樣向天主說「願照你的話成就於我吧」。",
      },
      {
        index: 2,
        title: "聖母往見聖婦依撒伯爾",
        scriptureRef: "路加福音 1:39-45",
        fruit: "愛德與關懷近人",
        meditation: "把在祈禱中領受的基督喜訊，化為實際走近他人的溫柔服務。",
      },
      {
        index: 3,
        title: "吾主耶穌基督誕生",
        scriptureRef: "路加福音 2:1-14",
        fruit: "神貧與赤子之心",
        meditation: "默觀聖嬰降生在寒夜的馬槽中，天主選擇了最卑微的方式來親近我們。",
      },
      {
        index: 4,
        title: "聖母獻耶穌於聖殿",
        scriptureRef: "路加福音 2:22-35",
        fruit: "服從與純潔",
        meditation: "學習把我們生命中最珍貴的人事物，都謙卑地奉獻回交在天父手中。",
      },
      {
        index: 5,
        title: "耶穌十二齡講道於聖殿",
        scriptureRef: "路加福音 2:41-52",
        fruit: "尋求並承行主旨",
        meditation: "當生命感到迷惘時，在聖言與教會的祈禱中重新找回主耶穌的同在。",
      },
    ],
  },
  luminous: {
    key: "luminous",
    name: "光明五端",
    weekdaysLabel: "星期四",
    mysteries: [
      {
        index: 1,
        title: "耶穌在約旦河受洗",
        scriptureRef: "瑪竇福音 3:13-17",
        fruit: "忠於聖洗聖事的恩寵",
        meditation: "聽見天父在靜默中對你說：「這是我的愛子，我所喜悅的。」",
      },
      {
        index: 2,
        title: "耶穌在加納婚宴顯神蹟",
        scriptureRef: "若望福音 2:1-11",
        fruit: "通過聖母完全信靠耶穌",
        meditation: "當生活中的喜樂與力量如酒般耗盡時，照著聖母的叮嚀：「祂無論吩咐你們什麼，你們就作什麼。」",
      },
      {
        index: 3,
        title: "耶穌宣講天國福音並勸人悔改",
        scriptureRef: "馬爾谷福音 1:14-15",
        fruit: "真心悔改與信從福音",
        meditation: "天主的國就在我們中間，在今夜放下舊日的執著，回轉心靈歸向光明。",
      },
      {
        index: 4,
        title: "耶穌大博爾山顯聖容",
        scriptureRef: "路加福音 9:28-36",
        fruit: "渴望聖化與默觀祈禱",
        meditation: "即使明日仍須走下山谷面對現實挑戰，今晚先在基督的光輝中得到堅固。",
      },
      {
        index: 5,
        title: "耶穌建立聖體聖事",
        scriptureRef: "瑪竇福音 26:26-28",
        fruit: "深愛感恩聖事",
        meditation: "感謝主耶穌在聖體聖事內如此真實、謙卑地成為我們每日旅途的食糧。",
      },
    ],
  },
  sorrowful: {
    key: "sorrowful",
    name: "痛苦五端",
    weekdaysLabel: "星期二、星期五",
    mysteries: [
      {
        index: 1,
        title: "耶穌山園祈禱",
        scriptureRef: "路加福音 22:39-46",
        fruit: "痛悔與順服主旨",
        meditation: "當內心感到孤獨與恐懼時，陪伴橄欖園中徹夜祈禱的耶穌，學習說「不要照我的意願，唯照你的旨意」。",
      },
      {
        index: 2,
        title: "耶穌受鞭打之刑",
        scriptureRef: "若望福音 19:1",
        fruit: "潔淨心身與克己",
        meditation: "默想主基督默默承擔的痛楚，為我們一切的軟弱與傷害帶來醫治。",
      },
      {
        index: 3,
        title: "耶穌受茨冠之苦",
        scriptureRef: "瑪竇福音 27:27-30",
        fruit: "內心謙卑與寬恕侮辱",
        meditation: "把日常中感到的委屈、誤解與驕傲，靜靜放在戴著茨冠的君王腳前。",
      },
      {
        index: 4,
        title: "耶穌背負十字架上山",
        scriptureRef: "若望福音 19:17",
        fruit: "忍耐與背起每日十架",
        meditation: "在疲憊難行的人生坡道上，祈求力量背起屬於自己的十字架，並像西滿一樣扶助近人。",
      },
      {
        index: 5,
        title: "耶穌被釘十字架上聖死",
        scriptureRef: "若望福音 19:25-30",
        fruit: "愛主至極與寬恕仇敵",
        meditation: "「父啊，我把我的靈魂交託在你手中。」在十字架旁安靜佇立，領受這份救贖的大愛。",
      },
    ],
  },
  glorious: {
    key: "glorious",
    name: "榮福五端",
    weekdaysLabel: "星期三、星期日",
    mysteries: [
      {
        index: 1,
        title: "耶穌光榮復活",
        scriptureRef: "路加福音 24:1-8",
        fruit: "堅強信德與復活望德",
        meditation: "沒有任何黑夜能封鎖永生的光；在任何絕望處境中，復活的主仍能開出新路。",
      },
      {
        index: 2,
        title: "耶穌升天",
        scriptureRef: "宗徒大事錄 1:9-11",
        fruit: "嚮往天鄉的望德",
        meditation: "提醒自己在忙碌的塵世行程裡，勿忘我們真正的家鄉在天上。",
      },
      {
        index: 3,
        title: "聖神降臨",
        scriptureRef: "宗徒大事錄 2:1-4",
        fruit: "渴慕聖神與愛德之火",
        meditation: "懇求護慰者聖神臨於我們心內，照亮幽暗、軟化剛硬，並賜下平安與勇氣。",
      },
      {
        index: 4,
        title: "聖母榮召升天",
        scriptureRef: "默示錄 12:1",
        fruit: "善終的恩寵",
        meditation: "仰望已榮登天國的母親，深信天主也為每一位忠信的兒女預備了永恆的安息。",
      },
      {
        index: 5,
        title: "天主立聖母為天地母后",
        scriptureRef: "友弟德傳 15:9-10",
        fruit: "熱愛並依恃聖母",
        meditation: "把教會、家人、世上的苦難者以及自己的明夜安危，全部託付給天地母后照顧。",
      },
    ],
  },
};

export function getRecommendedMysteryKey(date: Date = new Date()): MysteryKey {
  const day = date.getDay();
  switch (day) {
    case 1:
    case 6:
      return "joyful";
    case 4:
      return "luminous";
    case 2:
    case 5:
      return "sorrowful";
    case 0:
    case 3:
    default:
      return "glorious";
  }
}
