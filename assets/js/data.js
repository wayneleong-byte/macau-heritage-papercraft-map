/* 澳門歷史城區 — 內容資料
   遺產點名單與分類依澳門文化局《澳門歷史城區》文物點介紹（30 項：22 座建築 + 8 個廣場前地）。
   座標取自 OpenStreetMap（Nominatim 地理編碼），海岸線取自 OSM natural=coastline。 */
window.MACAO = (function () {
  const S = [
    {
      id: 'ama', n: 1, zh: '媽閣廟', pt: 'Templo de A-Má', en: 'A-Ma Temple',
      year: 1488, yl: '明弘治元年', cat: 'temple', lat: 22.18611, lon: 113.53127,
      piece: 'temple', pv: { halls: 4, roof: 'swallow', tone: 'vermilion' },
      d: '澳門現存最古老的廟宇，依山面海而建，四座殿閣沿石階層層疊上。相傳葡萄牙人最初在此登陸，問當地人這是甚麼地方，漁民答「媽閣」，於是有了 Macau 這個名字。',
      hi: ['弘治元年石刻與「南國波恬」摩崖', '神山第一殿的琉璃瓦與鰲魚脊飾', '正覺禪林前的百年古樹與盤香'],
      fact: { k: '廟齡', v: '537 年', note: '以 1488 年起算至 2025 年' }
    },
    {
      id: 'moorish', n: 2, zh: '港務局大樓', pt: 'Capitania dos Portos', en: 'Moorish Barracks',
      year: 1874, yl: '清同治十三年', cat: 'military', lat: 22.18737, lon: 113.53263,
      piece: 'barracks', pv: { arches: 7, tone: 'ochre' },
      d: '又稱摩爾兵營，原為駐澳印度士兵的營房，由意大利建築師卡蘇托設計。新阿拉伯風格的尖拱迴廊在澳門僅此一處，是十九世紀澳門作為國際港口的軍事註腳。',
      hi: ['連續尖拱券與鋸齒狀女兒牆', '外廊的幾何磚飾與伊斯蘭式線腳', '面向內港的高台基座'],
      fact: { k: '拱廊', v: '摩爾式', note: '澳門唯一的新阿拉伯風格建築' }
    },
    {
      id: 'lilau', n: 3, zh: '亞婆井前地', pt: 'Largo do Lilau', en: 'Lilau Square',
      year: 1600, yl: '十六世紀起', cat: 'square', lat: 22.18837, lon: 113.53520,
      piece: 'square', pv: { pattern: 'wave', tone: 'cream' },
      d: '「亞婆」在粵語中意為老婦，「井」指山泉。這裏是葡萄牙人在澳門最早的聚居點之一，老話説「喝了亞婆井水，忘不掉澳門；要麼不回來，要麼重來」。',
      hi: ['前地中央的百年古井與水槽', '兩株老榕樹下的碎石鋪地', '環繞的南歐式矮屋與彩色牆面'],
      fact: { k: '類型', v: '廣場前地', note: '8 個世遺廣場之一' }
    },
    {
      id: 'mandarin', n: 4, zh: '鄭家大屋', pt: 'Casa do Mandarim', en: "Mandarin's House",
      year: 1869, yl: '約清同治八年', cat: 'residence', lat: 22.18859, lon: 113.53441,
      piece: 'mansion', pv: { courts: 3, tone: 'grey' },
      d: '近代思想家鄭觀應的故居，佔地約四千平方米、大小房間六十餘間。他在這裏寫成《盛世危言》，提出「富強救國」，影響了整整一代中國改革者。',
      hi: ['三進院落與兩側轎道', '中西合璧：中式瓦頂配西式拱窗與灰塑', '余慶堂大廳的木構架與門官神位'],
      fact: { k: '規模', v: '約 4,000 m²', note: '澳門現存最大的清代民居' }
    },
    {
      id: 'lawrence', n: 5, zh: '聖老楞佐堂', pt: 'Igreja de São Lourenço', en: "St Lawrence's Church",
      year: 1560, yl: '十六世紀中葉', cat: 'church', lat: 22.19067, lon: 113.53676,
      piece: 'church', pv: { towers: 2, pediment: 'scroll', tone: 'cream', roof: 'terracotta' },
      d: '俗稱風順堂。航海年代，家人常在此祈盼出海的親人順風歸來，故得此名。教堂高踞崗上，雙塔立面與長階梯是南灣天際線最鮮明的一筆。',
      hi: ['對稱雙鐘塔與弧形山花', '內部的金色木雕祭壇與彩繪玻璃', '堂前長階與前地'],
      fact: { k: '現貌', v: '1846 年重修', note: '創建於十六世紀中葉' }
    },
    {
      id: 'joseph', n: 6, zh: '聖若瑟修院及聖堂', pt: 'Seminário e Igreja de São José', en: "St Joseph's Seminary and Church",
      year: 1728, yl: '清雍正六年', cat: 'church', lat: 22.19176, lon: 113.53738,
      piece: 'church', pv: { towers: 1, dome: true, tone: 'cream', roof: 'terracotta' },
      d: '修院創辦於 1728 年，聖堂於 1758 年落成，是澳門巴洛克建築的巔峰。橢圓形穹頂與羅馬式柱廊，讓它常被稱作「澳門的聖伯多祿」。',
      hi: ['橢圓穹頂與採光亭', '正立面的三組弧線與壁柱', '修院大樓的迴廊與石階前地'],
      fact: { k: '聖堂落成', v: '1758 年', note: '修院 1728 年創辦' }
    },
    {
      id: 'augustine_sq', n: 7, zh: '崗頂前地', pt: 'Largo de Santo Agostinho', en: "St Augustine's Square",
      year: 1700, yl: '十七至十八世紀', cat: 'square', lat: 22.19227, lon: 113.53816,
      piece: 'square', pv: { pattern: 'wave', tone: 'pink' },
      d: '被聖奧斯定堂、崗頂劇院、何東圖書館與聖若瑟修院四面圍合，是澳門保存最完整的葡式廣場。碎石鋪成波浪紋，午後陽光把整片前地染成蜜色。',
      hi: ['黑白碎石波浪鋪地', '四面圍合的劇院、教堂與圖書館', '前地中央的噴水池'],
      fact: { k: '類型', v: '廣場前地', note: '8 個世遺廣場之一' }
    },
    {
      id: 'pedro', n: 8, zh: '崗頂劇院', pt: 'Teatro Dom Pedro V', en: 'Dom Pedro V Theatre',
      year: 1860, yl: '清咸豐十年', cat: 'civic', lat: 22.19191, lon: 113.53821,
      piece: 'theatre', pv: { bays: 5, tone: 'sage' },
      d: '中國境內第一座西式劇院，以葡萄牙國王伯多祿五世命名。綠色外牆配白色壁柱，月牙形觀眾廳只有約二百個座位，卻見證了澳門一個半世紀的演出史。',
      hi: ['新古典主義門廊與三角山花', '月牙形觀眾廳與包廂', '前廳的吊燈與鏡面'],
      fact: { k: '地位', v: '中國首座西式劇院', note: '1860 年落成' }
    },
    {
      id: 'hotung', n: 9, zh: '何東圖書館', pt: 'Biblioteca Sir Robert Ho Tung', en: 'Sir Robert Ho Tung Library',
      year: 1894, yl: '清光緒二十年', cat: 'civic', lat: 22.19250, lon: 113.53766,
      piece: 'library', pv: { floors: 2, tone: 'butter' },
      d: '原為建於 1894 年的花園別墅，何東爵士購入後於 1956 年依遺囑捐予政府，1958 年成為公共圖書館。後園的古樹與迴廊，至今仍是澳門最安靜的閱讀角落。',
      hi: ['兩層外廊與拱券', '後花園的百年老樹與水池', '新舊館之間的庭院過渡'],
      fact: { k: '開放為圖書館', v: '1958 年', note: '建築始建於 1894 年' }
    },
    {
      id: 'augustine', n: 10, zh: '聖奧斯定堂', pt: 'Igreja de Santo Agostinho', en: "St Augustine's Church",
      year: 1591, yl: '明萬曆十九年', cat: 'church', lat: 22.19227, lon: 113.53838,
      piece: 'church', pv: { towers: 1, pediment: 'plain', tone: 'butter', roof: 'terracotta' },
      d: '由西班牙奧斯定會修士於 1591 年創建。相傳屋頂曾被颱風掀走，教友以茅草覆蓋，居民遂稱之為「龍鬚廟」。每年四旬期的苦難耶穌聖像出巡，仍由此出發。',
      hi: ['簡潔的三開間立面與弧形山花', '內部的木祭壇與彩窗', '苦難耶穌聖像出巡的起點'],
      fact: { k: '俗稱', v: '龍鬚廟', note: '現貌為 1874 年重建' }
    },
    {
      id: 'senado_bld', n: 11, zh: '市政署大樓', pt: 'Edifício do Leal Senado', en: 'Leal Senado Building',
      year: 1784, yl: '清乾隆四十九年', cat: 'civic', lat: 22.19327, lon: 113.53958,
      piece: 'civic', pv: { bays: 5, tone: 'cream', portico: true },
      d: '原市政廳，1784 年建成。「Leal」意為忠誠，是葡萄牙王室對澳門議事會的表彰。大樓內的葡式瓷磚畫與花園，是澳門行政權力的空間象徵。',
      hi: ['新古典主義立面與石門廊', '內庭的藍白瓷磚畫（azulejo）', '後花園的幾何綠籬與半身像'],
      fact: { k: '建成', v: '1784 年', note: '澳門議事權力的中心' }
    },
    {
      id: 'senado_sq', n: 12, zh: '議事亭前地', pt: 'Largo do Senado', en: 'Senado Square',
      year: 1990, yl: '現代鋪裝', cat: 'square', lat: 22.19383, lon: 113.53999,
      piece: 'square', pv: { pattern: 'wave', tone: 'cream', fountain: true },
      d: '澳門的心臟。黑白碎石鋪成連綿波浪，從仁慈堂一路湧向市政署大樓；兩側粉黃、粉紅的南歐式立面，把這片前地圍成一個露天的城市客廳。',
      hi: ['波浪形葡式碎石路（calçada）', '中央噴水池與渾天儀', '仁慈堂與市政署的對景'],
      fact: { k: '類型', v: '廣場前地', note: '遊人到訪率最高的世遺點' }
    },
    {
      id: 'samkai', n: 13, zh: '三街會館', pt: 'Sam Kai Vui Kun', en: 'Sam Kai Vui Kun (Kuan Tai Temple)',
      year: 1750, yl: '清乾隆年間', cat: 'temple', lat: 22.19401, lon: 113.53940,
      piece: 'temple', pv: { halls: 1, roof: 'flat', tone: 'grey' },
      d: '又稱關帝廟。「三街」指營地大街、關前街與草堆街，原是華商議事的會館，後來才成為廟宇。它緊貼議事亭前地，是華人社會與葡人議事厅並置的實證。',
      hi: ['營地大街上的狹長門面', '關帝像與香火', '會館碑記所見的華商網絡'],
      fact: { k: '原功能', v: '華商會館', note: '與葡人議事亭相距不足 100 米' }
    },
    {
      id: 'mercy', n: 14, zh: '仁慈堂大樓', pt: 'Santa Casa da Misericórdia', en: 'Holy House of Mercy',
      year: 1783, yl: '十八世紀中葉', cat: 'civic', lat: 22.19363, lon: 113.54041,
      piece: 'civic', pv: { bays: 4, tone: 'cream', arcade: true },
      d: '仁慈堂於 1569 年由澳門首任主教賈耐勞創立，是亞洲最古老的慈善機構之一，曾辦醫院、麻風院與孤兒院。現存大樓建於十八世紀，白色拱廊面向議事亭前地。',
      hi: ['兩層連續拱廊', '仁慈堂博物館的創會文獻', '面向前地的對稱立面'],
      fact: { k: '機構創立', v: '1569 年', note: '亞洲最古老慈善機構之一' }
    },
    {
      id: 'cathedral', n: 15, zh: '主教座堂', pt: 'Catedral da Natividade de Nossa Senhora', en: 'Cathedral',
      year: 1622, yl: '明天啟二年', cat: 'church', lat: 22.19348, lon: 113.54154,
      piece: 'church', pv: { towers: 1, pediment: 'plain', tone: 'stone', roof: 'terracotta' },
      d: '俗稱大堂，澳門天主教區的行政中心。現貌為 1849 年重建，灰色洗石子立面樸素莊重；堂內保存了賈耐勞主教的遺骨與一批十七世紀聖像。',
      hi: ['單鐘塔與三角山花', '地下墓室與主教遺骨', '大堂前地的碎石鋪地'],
      fact: { k: '重建', v: '1849 年', note: '澳門教區的主教座堂' }
    },
    {
      id: 'loukau', n: 16, zh: '盧家大屋', pt: 'Casa de Lou Kau', en: 'Lou Kau Mansion',
      year: 1889, yl: '清光緒十五年', cat: 'residence', lat: 22.19424, lon: 113.54123,
      piece: 'mansion', pv: { courts: 2, tone: 'grey' },
      d: '商人盧華紹（盧九）的家族宅第，青磚外牆之內藏着極盡工巧的磚雕、木雕與灰塑。西式拱窗與中式天井同處一屋，是澳門「中西合璧」最細膩的樣本。',
      hi: ['三進天井與轎道', '滿洲窗的彩色玻璃', '門楣磚雕與屋脊灰塑'],
      fact: { k: '建成', v: '1889 年', note: '大堂巷內的清代富商宅第' }
    },
    {
      id: 'dominic', n: 17, zh: '玫瑰聖母堂', pt: 'Igreja de São Domingos', en: "St Dominic's Church",
      year: 1587, yl: '明萬曆十五年', cat: 'church', lat: 22.19484, lon: 113.54036,
      piece: 'church', pv: { towers: 0, pediment: 'scroll', tone: 'butter', roof: 'terracotta', tiers: 3 },
      d: '俗稱板樟堂，1587 年由西班牙道明會修士創建。鵝黃色立面配白色線腳，三層巴洛克山花層層收分；堂後的聖物寶庫藏有三百多件天主教藝術品。',
      hi: ['鵝黃與白的三層立面', '聖物寶庫的十六至十九世紀聖像', '板樟堂前地的碎石波浪'],
      fact: { k: '創建', v: '1587 年', note: '現貌為 1828 年重建' }
    },
    {
      id: 'paul', n: 18, zh: '大三巴牌坊', pt: 'Ruínas de São Paulo', en: 'Ruins of St. Paul\'s',
      year: 1640, yl: '明崇禎十三年', cat: 'church', lat: 22.19746, lon: 113.54086,
      piece: 'ruins', pv: { tiers: 5 },
      d: '聖保祿學院天主之母教堂的前壁。教堂建於 1602 至 1640 年，1835 年 1 月 26 日一場大火燒毀全院，只剩這面花崗岩立面與門前 68 級石階。',
      hi: ['五層立面：由三角山花到四組科林斯柱', '第三層的聖母、天使與牡丹、菊花浮雕', '中日工匠共同參與的石刻細節'],
      fact: { k: '大火', v: '1835 年', note: '牌坊高約 27 米、寬 23.5 米' }
    },
    {
      id: 'natcha', n: 19, zh: '哪吒廟', pt: 'Templo de Na Tcha', en: 'Na Tcha Temple',
      year: 1888, yl: '清光緒十四年', cat: 'temple', lat: 22.19771, lon: 113.54067,
      piece: 'temple', pv: { halls: 1, roof: 'swallow', tone: 'vermilion', small: true },
      d: '緊貼大三巴牌坊西側的小廟，1888 年建成。當年澳門瘟疫流行，居民建廟祈求哪吒太子鎮壓瘟神。一座巴洛克巨構與一座嶺南小廟並肩而立，是澳門最動人的空間對話。',
      hi: ['與大三巴僅一牆之隔', '嶺南硬山頂與鰲魚脊', '哪吒太子誕的民間慶典'],
      fact: { k: '距離', v: '約 20 米', note: '與大三巴牌坊相鄰' }
    },
    {
      id: 'walls', n: 20, zh: '舊城牆遺址', pt: 'Troço das Antigas Muralhas', en: 'Section of the Old City Walls',
      year: 1622, yl: '明天啟二年', cat: 'military', lat: 22.19763, lon: 113.54053,
      piece: 'wall', pv: { len: 18.5 },
      d: '聖方濟各斜巷旁殘存的一段城牆，以泥、沙、稻草與蠔殼粉夯築而成。1622 年荷蘭艦隊入侵後，澳門葡人加緊築牆設炮，這段遺址是那次戰爭的直接物證。',
      hi: ['蠔殼粉夯土的分層斷面', '與哪吒廟、大三巴構成三角', '牆身上的植物與風化痕'],
      fact: { k: '殘長', v: '約 18.5 米', note: '1622 年城牆體系的倖存段' }
    },
    {
      id: 'mount', n: 21, zh: '大炮台', pt: 'Fortaleza do Monte', en: 'Mount Fortress',
      year: 1626, yl: '明天啟六年', cat: 'military', lat: 22.19707, lon: 113.54224,
      piece: 'fort', pv: { cannons: 6, tone: 'stone' },
      d: '1617 至 1626 年由耶穌會士與葡人共同建成，佔地約八千平方米。1622 年 6 月 24 日，炮台一炮擊中荷蘭旗艦火藥庫，扭轉了那場保衛戰——這一天至今是澳門城市日。',
      hi: ['不規則四邊形棱堡與厚牆', '面向內港的炮位與射界', '平台上的澳門博物館'],
      fact: { k: '海拔', v: '約 52 米', note: '1622 年擊退荷蘭艦隊' }
    },
    {
      id: 'anthony', n: 22, zh: '聖安多尼堂', pt: 'Igreja de Santo António', en: "St Anthony's Church",
      year: 1560, yl: '十六世紀中葉', cat: 'church', lat: 22.19893, lon: 113.53958,
      piece: 'church', pv: { towers: 1, pediment: 'plain', tone: 'stone', roof: 'terracotta' },
      d: '俗稱花王堂，澳門最古老的教堂之一。聖安多尼是婚姻的主保，從前葡人婚禮多在此舉行，華人因此稱它「花王堂」。現貌為 1930 年重修後的新古典樣式。',
      hi: ['單塔立面與石階', '婚姻主保的民間稱謂由來', '與白鴿巢前地、基督教墳場的相鄰關係'],
      fact: { k: '重修', v: '1930 年', note: '澳門最古老教堂之一' }
    },
    {
      id: 'casagarden', n: 23, zh: '東方基金會會址', pt: 'Casa Garden', en: 'Casa Garden',
      year: 1770, yl: '十八世紀七十年代', cat: 'residence', lat: 22.20005, lon: 113.53984,
      piece: 'villa', pv: { floors: 2, tone: 'cream', garden: true },
      d: '原為葡萄牙富商的花園別墅，後曾租予英國東印度公司。相鄰的白鴿巢公園相傳是賈梅士撰寫《葡國魂》的地方——葡萄牙最偉大的史詩，與澳門有這一層因緣。',
      hi: ['南歐式別墅與拱廊', '賈梅士洞與半身像', '白鴿巢公園的古樹群'],
      fact: { k: '建成', v: '約 1770 年代', note: '曾為英國東印度公司租用' }
    },
    {
      id: 'cemetery', n: 24, zh: '基督教墳場', pt: 'Cemitério Protestante', en: 'Protestant Cemetery',
      year: 1821, yl: '清道光元年', cat: 'other', lat: 22.19989, lon: 113.54022,
      piece: 'cemetery', pv: { tombs: 9 },
      d: '亞洲最古老的新教墳場之一。首位來華新教傳教士馬禮遜、畫家錢納利都長眠於此。在天主教主導的澳門，這片小小的墓地是宗教寬容與早期中西貿易的靜默見證。',
      hi: ['馬禮遜墓與紀念碑', '錢納利墓', '小禮拜堂與圍牆內的老樹'],
      fact: { k: '啟用', v: '1821 年', note: '馬禮遜 1834 年、錢納利 1852 年葬此' }
    },
    {
      id: 'guia', n: 25, zh: '東望洋炮台、聖母雪地殿及燈塔', pt: 'Fortaleza, Capela e Farol da Guia', en: 'Guia Fortress, Chapel and Lighthouse',
      year: 1865, yl: '清同治四年', cat: 'military', lat: 22.19644, lon: 113.54971,
      piece: 'guia', pv: { tone: 'cream' },
      d: '炮台與聖母雪地殿教堂建於 1622 年，燈塔於 1865 年啟用，是中國沿海第一座現代燈塔。松山海拔約 90 米，為澳門半島最高點；教堂內保存了十七世紀壁畫。',
      hi: ['白色燈塔與紅色塔頂', '雪地殿教堂的中西合璧壁畫', '松山市政公園的環山徑與纜車'],
      fact: { k: '海拔', v: '約 90 米', note: '澳門半島最高點' }
    },
    {
      id: 'ama_sq', n: 26, zh: '媽閣廟前地', pt: 'Largo da Barra', en: 'Barra Square',
      year: 1900, yl: '二十世紀初', cat: 'square', lat: 22.18647, lon: 113.53081,
      piece: 'square', pv: { pattern: 'wave', tone: 'cream' },
      d: '媽閣廟前的開放空間，面向內港出海口。從這裏出發，沿「媽閣—亞婆井—崗頂—議事亭—大三巴」一線北上，正是澳門四百多年城市生長的主軸。',
      hi: ['廟前石階與榕樹', '面向內港的視野', '世遺遊徑的南端起點'],
      fact: { k: '類型', v: '廣場前地', note: '世遺遊徑南端起點' }
    },
    {
      id: 'se_sq', n: 27, zh: '大堂前地', pt: 'Largo da Sé', en: 'Cathedral Square',
      year: 1850, yl: '十九世紀', cat: 'square', lat: 22.19372, lon: 113.54115,
      piece: 'square', pv: { pattern: 'wave', tone: 'cream', fountain: true },
      d: '主教座堂前的小廣場，中央噴水池與兩側棕櫚把宗教空間轉譯成日常公共空間。從議事亭前地拐入大堂巷，幾十步之內便由喧鬧轉為安靜。',
      hi: ['噴水池與石凳', '盧家大屋就在巷內', '通往主教座堂的台階'],
      fact: { k: '類型', v: '廣場前地', note: '8 個世遺廣場之一' }
    },
    {
      id: 'dominic_sq', n: 28, zh: '板樟堂前地', pt: 'Largo de São Domingos', en: "St Dominic's Square",
      year: 1900, yl: '二十世紀初', cat: 'square', lat: 22.19440, lon: 113.54048,
      piece: 'square', pv: { pattern: 'wave', tone: 'pink' },
      d: '玫瑰聖母堂前的前地，與議事亭前地連成一串波浪鋪地。鵝黃色的教堂立面在陽光下幾乎發光，是澳門被拍攝最多的角度之一。',
      hi: ['與議事亭前地連續的碎石波浪', '玫瑰堂的鵝黃立面對景', '周邊的粉彩騎樓'],
      fact: { k: '類型', v: '廣場前地', note: '與議事亭前地相連' }
    },
    {
      id: 'jesuit_sq', n: 29, zh: '耶穌會紀念廣場', pt: 'Largo da Companhia de Jesus', en: 'Jesuit Memorial Square',
      year: 1990, yl: '現代鋪裝', cat: 'square', lat: 22.19710, lon: 113.54082,
      piece: 'square', pv: { pattern: 'radial', tone: 'cream' },
      d: '大三巴牌坊腳下的廣場，68 級石階由此而上。地面鋪裝以放射紋回應牌坊的巴洛克透視，把「廢墟」重新框成一座城市的舞台。',
      hi: ['68 級石階的起點', '放射狀鋪裝與牌坊的對位', '廣場上的耶穌會紀念雕塑'],
      fact: { k: '石階', v: '68 級', note: '通往大三巴牌坊' }
    },
    {
      id: 'camoes_sq', n: 30, zh: '白鴿巢前地', pt: 'Praça de Luís de Camões', en: 'Camões Square',
      year: 1800, yl: '十八至十九世紀', cat: 'square', lat: 22.19943, lon: 113.53946,
      piece: 'square', pv: { pattern: 'radial', tone: 'cream' },
      d: '以葡萄牙詩人賈梅士命名，連接聖安多尼堂、基督教墳場與東方基金會會址。前地旁的白鴿巢公園是澳門半島最大的綠地，古樹成蔭。',
      hi: ['賈梅士半身像與石洞', '公園內的百年古樹', '三處世遺點在此交匯'],
      fact: { k: '類型', v: '廣場前地', note: '世遺遊徑北端節點' }
    }
  ];

  const CATS = {
    temple:   { zh: '廟宇',   color: '#B8402C', ink: '#7A2A1B' },
    church:   { zh: '教堂',   color: '#D9A441', ink: '#8A6420' },
    military: { zh: '軍事',   color: '#4E7A6B', ink: '#2F4C42' },
    civic:    { zh: '公共',   color: '#2F6F92', ink: '#1C4459' },
    residence:{ zh: '民居',   color: '#8A6BA8', ink: '#54406A' },
    other:    { zh: '其他',   color: '#7C7A6E', ink: '#4A483F' },
    square:   { zh: '廣場',   color: '#C98A3C', ink: '#7E5420' }
  };

  /* 敘事章節：相機關鍵幀以經緯度 + 縮放表示 */
  const STORY = [
    {
      id: 's0', fig: 'FIG. 00', tag: '序章', year: '2005',
      title: '一座城市，三十件遺產',
      lead: '2005 年 7 月 15 日，第 29 屆世界遺產委員會把「澳門歷史城區」列入《世界遺產名錄》。它不是單一座紀念碑，而是 22 座建築與 8 個廣場前地，用街道縫在一起的一整片舊城。',
      cam: { lon: 113.5398, lat: 22.1932, z: 3.0, tilt: 56 },
      marks: [], note: '中國第 31 處世界遺產', reveal: 'all'
    },
    {
      id: 's1', fig: 'FIG. 01', tag: '1488', year: '1488',
      title: '先有媽閣，後有澳門',
      lead: '明弘治元年，媽閣廟已在內港出口的山坡上。五百多年後，葡萄牙人從這裏登岸，把「媽閣」聽成了 Macau。城市的故事，從一座廟開始。',
      cam: { lon: 113.5318, lat: 22.1868, z: 2.6, tilt: 50 },
      marks: ['ama', 'ama_sq'], note: '澳門最古老的廟宇', reveal: ['ama', 'ama_sq', 'moorish']
    },
    {
      id: 's2', fig: 'FIG. 02', tag: '1557–1640', year: '1587',
      title: '教堂沿着山坡長出來',
      lead: '1557 年葡萄牙人獲准居留。道明會、奧斯定會、耶穌會接踵而來：玫瑰堂 1587、聖奧斯定堂 1591、聖若瑟修院 1728。到 1640 年，聖保祿教堂的立面已經立在城北的最高處。',
      cam: { lon: 113.5385, lat: 22.1925, z: 2.15, tilt: 52 },
      marks: ['dominic', 'augustine', 'joseph', 'lawrence'], note: '四百年間七座教堂', reveal: 'churches'
    },
    {
      id: 's3', fig: 'FIG. 03', tag: '1622', year: '1622',
      title: '一場戰爭，留下城牆與炮台',
      lead: '1622 年 6 月 24 日，荷蘭艦隊進攻澳門。大炮台的一發炮彈擊中對方火藥庫，入侵者潰退。此後城牆加高、炮台加固，今天殘存的 18.5 米夯土牆，就是那場戰爭的物證。',
      cam: { lon: 113.5425, lat: 22.1972, z: 2.5, tilt: 48 },
      marks: ['mount', 'walls', 'guia'], note: '6 月 24 日：澳門城市日', reveal: ['mount', 'walls', 'guia', 'natcha', 'paul']
    },
    {
      id: 's4', fig: 'FIG. 04', tag: '1835', year: '1835',
      title: '大火之後，只剩一面牆',
      lead: '1835 年 1 月 26 日夜，聖保祿學院起火，教堂與圖書館盡毀，只餘花崗岩前壁。它成了「大三巴牌坊」。緊鄰它的哪吒廟建於 1888 年——中西兩套信仰，共用一道牆。',
      cam: { lon: 113.5406, lat: 22.1975, z: 3.1, tilt: 44 },
      marks: ['paul', 'natcha', 'jesuit_sq'], note: '牌坊高約 27 米', reveal: ['paul', 'natcha', 'jesuit_sq', 'walls', 'mount']
    },
    {
      id: 's5', fig: 'FIG. 05', tag: '1784–1894', year: '1889',
      title: '廣場把兩種生活縫在一起',
      lead: '議事亭前地是葡人議事的中心，三街會館是華商議事的會館，兩者相距不足一百米。盧家大屋與鄭家大屋把西式拱窗裝進中式天井。碎石波浪從一個廣場湧向下一個。',
      cam: { lon: 113.5398, lat: 22.1938, z: 2.7, tilt: 54 },
      marks: ['senado_sq', 'samkai', 'senado_bld', 'loukau', 'mercy'], note: '兩種議事，一片前地', reveal: 'civic'
    },
    {
      id: 's6', fig: 'FIG. 06', tag: '今天', year: '30',
      title: '步行就能讀完的四百年',
      lead: '30 個遺產點全部集中在澳門半島約 1.23 平方公里的範圍內，核心區僅 0.16 平方公里。從媽閣走到白鴿巢，直線距離不到 1.6 公里——這是世界上密度最高的世界遺產城區之一。',
      cam: { lon: 113.5400, lat: 22.1935, z: 1.35, tilt: 58 },
      marks: [], note: '核心區 0.16 km²', reveal: 'all'
    }
  ];

  /* 三條步行路線（順序即步行順序；距離由座標計算） */
  const ROUTES = [
    {
      id: 'r1', name: '經典中軸', sub: '媽閣 → 大三巴',
      desc: '沿澳門四百年的生長主軸北上，一次讀完廟宇、教堂、炮台與廣場。',
      stops: ['ama', 'ama_sq', 'moorish', 'lilau', 'mandarin', 'lawrence', 'joseph', 'augustine_sq', 'pedro', 'hotung', 'senado_sq', 'senado_bld', 'mercy', 'dominic_sq', 'dominic', 'jesuit_sq', 'paul'],
      color: '#B8402C'
    },
    {
      id: 'r2', name: '中西對話', sub: '議事亭 → 白鴿巢',
      desc: '只看「並置」：華商會館與葡人議事亭、哪吒廟與大三巴、天主教墳場與新教墳場。',
      stops: ['senado_sq', 'samkai', 'senado_bld', 'loukau', 'cathedral', 'se_sq', 'dominic', 'paul', 'natcha', 'walls', 'mount', 'anthony', 'camoes_sq', 'casagarden', 'cemetery'],
      color: '#2F6F92'
    },
    {
      id: 'r3', name: '山海防線', sub: '大炮台 → 東望洋',
      desc: '1622 年荷蘭入侵之後的軍事地景：城牆、棱堡、炮台與中國沿海第一座現代燈塔。',
      stops: ['walls', 'natcha', 'paul', 'mount', 'guia'],
      color: '#4E7A6B'
    }
  ];

  /* 分析資料 */
  const LAND = [
    { y: 1912, a: 11.6 }, { y: 1927, a: 15.4 }, { y: 1950, a: 15.9 },
    { y: 1985, a: 16.9 }, { y: 2000, a: 25.4 }, { y: 2010, a: 29.7 },
    { y: 2020, a: 32.9 }, { y: 2024, a: 33.3 }
  ];

  const SOURCES = [
    { t: '澳門文化局：澳門歷史城區 — 文物點介紹（30 項名單）', u: 'https://www.wh.mo/gb/content/site/' },
    { t: '澳門文化局：澳門歷史城區遊徑（面積 1.23 km²／核心區 0.16 km²）', u: 'https://www.culturalheritage.mo/plans/21010' },
    { t: 'UNESCO World Heritage Centre — Historic Centre of Macao (2005, ref. 1110)', u: 'https://whc.unesco.org/en/list/1110/' },
    { t: '澳門旅遊局：澳門世界遺產', u: 'https://www.macaotourism.gov.mo/zh-hant/sightseeing/macao-world-heritage' },
    { t: 'OpenStreetMap / Nominatim — 遺產點座標與海岸線（ODbL）', u: 'https://www.openstreetmap.org/copyright' },
    { t: '澳門統計暨普查局 — 土地面積與入境旅客', u: 'https://www.dsec.gov.mo/' },
    { t: '人民日報：2024 年入境澳門旅客 3,493.2 萬人次', u: 'https://paper.people.com.cn/rmrb/pc/content/202502/23/content_30058381.html' }
  ];

  return { S, CATS, STORY, ROUTES, LAND, SOURCES };
})();