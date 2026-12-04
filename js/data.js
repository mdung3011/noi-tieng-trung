// Dữ liệu bài học. Mỗi mục: h = chữ Hán, p = pinyin, v = nghĩa tiếng Việt.
// Hội thoại: r = vai ("A" hoặc "B").
window.LESSONS = [
  {
    id: "chao-hoi",
    icon: "👋",
    title: "Chào hỏi",
    zh: "问候",
    roles: { A: "Bạn A", B: "Bạn B" },
    vocab: [
      { h: "你好", p: "nǐ hǎo", v: "xin chào" },
      { h: "您好", p: "nín hǎo", v: "xin chào (lịch sự)" },
      { h: "谢谢", p: "xièxie", v: "cảm ơn" },
      { h: "不客气", p: "bú kèqi", v: "không có gì" },
      { h: "对不起", p: "duìbuqǐ", v: "xin lỗi" },
      { h: "没关系", p: "méi guānxi", v: "không sao" },
      { h: "再见", p: "zàijiàn", v: "tạm biệt" },
      { h: "早上好", p: "zǎoshang hǎo", v: "chào buổi sáng" }
    ],
    sentences: [
      { h: "你好吗？", p: "Nǐ hǎo ma?", v: "Bạn khỏe không?" },
      { h: "我很好，谢谢。", p: "Wǒ hěn hǎo, xièxie.", v: "Tôi rất khỏe, cảm ơn." },
      { h: "你呢？", p: "Nǐ ne?", v: "Còn bạn thì sao?" },
      { h: "我也很好。", p: "Wǒ yě hěn hǎo.", v: "Tôi cũng rất khỏe." },
      { h: "明天见！", p: "Míngtiān jiàn!", v: "Mai gặp lại!" }
    ],
    dialogue: [
      { r: "A", h: "你好！", p: "Nǐ hǎo!", v: "Xin chào!" },
      { r: "B", h: "你好！你好吗？", p: "Nǐ hǎo! Nǐ hǎo ma?", v: "Xin chào! Bạn khỏe không?" },
      { r: "A", h: "我很好，谢谢。你呢？", p: "Wǒ hěn hǎo, xièxie. Nǐ ne?", v: "Tôi rất khỏe, cảm ơn. Còn bạn?" },
      { r: "B", h: "我也很好。", p: "Wǒ yě hěn hǎo.", v: "Tôi cũng rất khỏe." },
      { r: "A", h: "再见！", p: "Zàijiàn!", v: "Tạm biệt!" },
      { r: "B", h: "明天见！", p: "Míngtiān jiàn!", v: "Mai gặp lại!" }
    ]
  },
  {
    id: "cau-cuu-canh",
    icon: "🆘",
    title: "Câu cứu cánh khi giao tiếp",
    zh: "常用语",
    roles: { A: "Giáo viên", B: "Học viên" },
    vocab: [
      { h: "老师", p: "lǎoshī", v: "giáo viên" },
      { h: "同学", p: "tóngxué", v: "bạn học" },
      { h: "懂", p: "dǒng", v: "hiểu" },
      { h: "知道", p: "zhīdào", v: "biết" },
      { h: "慢", p: "màn", v: "chậm" },
      { h: "再", p: "zài", v: "lại, nữa" },
      { h: "说", p: "shuō", v: "nói" },
      { h: "中文", p: "Zhōngwén", v: "tiếng Trung" }
    ],
    sentences: [
      { h: "我不懂。", p: "Wǒ bù dǒng.", v: "Tôi không hiểu." },
      { h: "请再说一遍。", p: "Qǐng zài shuō yí biàn.", v: "Xin nói lại một lần nữa." },
      { h: "请说慢一点。", p: "Qǐng shuō màn yìdiǎn.", v: "Xin nói chậm một chút." },
      { h: "这个用中文怎么说？", p: "Zhège yòng Zhōngwén zěnme shuō?", v: "Cái này tiếng Trung nói thế nào?" },
      { h: "我不知道。", p: "Wǒ bù zhīdào.", v: "Tôi không biết." },
      { h: "我会说一点中文。", p: "Wǒ huì shuō yìdiǎn Zhōngwén.", v: "Tôi biết nói một chút tiếng Trung." }
    ],
    dialogue: [
      { r: "A", h: "同学们好！", p: "Tóngxuémen hǎo!", v: "Chào các em!" },
      { r: "B", h: "老师好！", p: "Lǎoshī hǎo!", v: "Em chào thầy/cô!" },
      { r: "A", h: "你会说中文吗？", p: "Nǐ huì shuō Zhōngwén ma?", v: "Em biết nói tiếng Trung không?" },
      { r: "B", h: "我会说一点中文。", p: "Wǒ huì shuō yìdiǎn Zhōngwén.", v: "Em biết nói một chút tiếng Trung." },
      { r: "A", h: "你明白了吗？", p: "Nǐ míngbai le ma?", v: "Em hiểu chưa?" },
      { r: "B", h: "对不起，我不懂。请说慢一点。", p: "Duìbuqǐ, wǒ bù dǒng. Qǐng shuō màn yìdiǎn.", v: "Xin lỗi, em không hiểu. Xin nói chậm một chút." },
      { r: "A", h: "好，没问题。", p: "Hǎo, méi wèntí.", v: "Được, không vấn đề gì." },
      { r: "B", h: "谢谢老师！", p: "Xièxie lǎoshī!", v: "Em cảm ơn thầy/cô!" }
    ]
  },
  {
    id: "gioi-thieu",
    icon: "🙋",
    title: "Giới thiệu bản thân",
    zh: "自我介绍",
    roles: { A: "Vương Lệ", B: "A Minh" },
    vocab: [
      { h: "我", p: "wǒ", v: "tôi" },
      { h: "你", p: "nǐ", v: "bạn" },
      { h: "名字", p: "míngzi", v: "tên" },
      { h: "叫", p: "jiào", v: "gọi là, tên là" },
      { h: "是", p: "shì", v: "là" },
      { h: "越南人", p: "Yuènánrén", v: "người Việt Nam" },
      { h: "中国人", p: "Zhōngguórén", v: "người Trung Quốc" },
      { h: "高兴", p: "gāoxìng", v: "vui" }
    ],
    sentences: [
      { h: "你叫什么名字？", p: "Nǐ jiào shénme míngzi?", v: "Bạn tên là gì?" },
      { h: "我叫小明。", p: "Wǒ jiào Xiǎo Míng.", v: "Tôi tên là Tiểu Minh." },
      { h: "你是哪国人？", p: "Nǐ shì nǎ guó rén?", v: "Bạn là người nước nào?" },
      { h: "我是越南人。", p: "Wǒ shì Yuènánrén.", v: "Tôi là người Việt Nam." },
      { h: "认识你很高兴。", p: "Rènshi nǐ hěn gāoxìng.", v: "Rất vui được làm quen với bạn." }
    ],
    dialogue: [
      { r: "A", h: "你好！你叫什么名字？", p: "Nǐ hǎo! Nǐ jiào shénme míngzi?", v: "Xin chào! Bạn tên là gì?" },
      { r: "B", h: "我叫阿明。你呢？", p: "Wǒ jiào Ā Míng. Nǐ ne?", v: "Tôi tên là A Minh. Còn bạn?" },
      { r: "A", h: "我叫王丽。你是哪国人？", p: "Wǒ jiào Wáng Lì. Nǐ shì nǎ guó rén?", v: "Tôi tên là Vương Lệ. Bạn là người nước nào?" },
      { r: "B", h: "我是越南人。", p: "Wǒ shì Yuènánrén.", v: "Tôi là người Việt Nam." },
      { r: "A", h: "认识你很高兴！", p: "Rènshi nǐ hěn gāoxìng!", v: "Rất vui được làm quen với bạn!" },
      { r: "B", h: "认识你我也很高兴！", p: "Rènshi nǐ wǒ yě hěn gāoxìng!", v: "Mình cũng rất vui được làm quen với bạn!" }
    ]
  },
  {
    id: "so-dem",
    icon: "🕒",
    title: "Số đếm & thời gian",
    zh: "数字和时间",
    roles: { A: "Người hỏi", B: "Người trả lời" },
    vocab: [
      { h: "一", p: "yī", v: "số 1" },
      { h: "二", p: "èr", v: "số 2" },
      { h: "三", p: "sān", v: "số 3" },
      { h: "十", p: "shí", v: "số 10" },
      { h: "几", p: "jǐ", v: "mấy" },
      { h: "点", p: "diǎn", v: "giờ" },
      { h: "今天", p: "jīntiān", v: "hôm nay" },
      { h: "现在", p: "xiànzài", v: "bây giờ" }
    ],
    sentences: [
      { h: "现在几点？", p: "Xiànzài jǐ diǎn?", v: "Bây giờ là mấy giờ?" },
      { h: "现在三点。", p: "Xiànzài sān diǎn.", v: "Bây giờ là 3 giờ." },
      { h: "今天星期几？", p: "Jīntiān xīngqī jǐ?", v: "Hôm nay là thứ mấy?" },
      { h: "今天星期一。", p: "Jīntiān xīngqīyī.", v: "Hôm nay là thứ Hai." },
      { h: "你多大？", p: "Nǐ duō dà?", v: "Bạn bao nhiêu tuổi?" },
      { h: "我二十岁。", p: "Wǒ èrshí suì.", v: "Tôi 20 tuổi." }
    ],
    dialogue: [
      { r: "A", h: "请问，现在几点？", p: "Qǐngwèn, xiànzài jǐ diǎn?", v: "Xin hỏi, bây giờ là mấy giờ?" },
      { r: "B", h: "现在十点。", p: "Xiànzài shí diǎn.", v: "Bây giờ là 10 giờ." },
      { r: "A", h: "今天星期几？", p: "Jīntiān xīngqī jǐ?", v: "Hôm nay là thứ mấy?" },
      { r: "B", h: "今天星期五。", p: "Jīntiān xīngqīwǔ.", v: "Hôm nay là thứ Sáu." },
      { r: "A", h: "谢谢！", p: "Xièxie!", v: "Cảm ơn!" },
      { r: "B", h: "不客气。", p: "Bú kèqi.", v: "Không có gì." }
    ]
  },
  {
    id: "goi-mon",
    icon: "🍜",
    title: "Gọi món",
    zh: "点菜",
    roles: { A: "Phục vụ", B: "Khách" },
    vocab: [
      { h: "菜单", p: "càidān", v: "thực đơn" },
      { h: "米饭", p: "mǐfàn", v: "cơm" },
      { h: "面条", p: "miàntiáo", v: "mì" },
      { h: "茶", p: "chá", v: "trà" },
      { h: "水", p: "shuǐ", v: "nước" },
      { h: "好吃", p: "hǎochī", v: "ngon" },
      { h: "买单", p: "mǎidān", v: "tính tiền" },
      { h: "要", p: "yào", v: "muốn, cần" }
    ],
    sentences: [
      { h: "请给我菜单。", p: "Qǐng gěi wǒ càidān.", v: "Cho tôi xem thực đơn." },
      { h: "我要一碗米饭。", p: "Wǒ yào yì wǎn mǐfàn.", v: "Tôi muốn một bát cơm." },
      { h: "你想喝什么？", p: "Nǐ xiǎng hē shénme?", v: "Bạn muốn uống gì?" },
      { h: "我要一杯茶。", p: "Wǒ yào yì bēi chá.", v: "Tôi muốn một cốc trà." },
      { h: "很好吃！", p: "Hěn hǎochī!", v: "Rất ngon!" },
      { h: "服务员，买单！", p: "Fúwùyuán, mǎidān!", v: "Phục vụ ơi, tính tiền!" }
    ],
    dialogue: [
      { r: "A", h: "你好，你想吃什么？", p: "Nǐ hǎo, nǐ xiǎng chī shénme?", v: "Xin chào, bạn muốn ăn gì?" },
      { r: "B", h: "我要一碗面条。", p: "Wǒ yào yì wǎn miàntiáo.", v: "Tôi muốn một bát mì." },
      { r: "A", h: "你想喝什么？", p: "Nǐ xiǎng hē shénme?", v: "Bạn muốn uống gì?" },
      { r: "B", h: "一杯茶，谢谢。", p: "Yì bēi chá, xièxie.", v: "Một cốc trà, cảm ơn." },
      { r: "A", h: "好的，请等一下。", p: "Hǎo de, qǐng děng yíxià.", v: "Vâng, xin đợi một chút." },
      { r: "B", h: "谢谢！", p: "Xièxie!", v: "Cảm ơn!" }
    ]
  },
  {
    id: "mua-sam",
    icon: "🛍️",
    title: "Mua sắm",
    zh: "买东西",
    roles: { A: "Khách", B: "Người bán" },
    vocab: [
      { h: "多少钱", p: "duōshao qián", v: "bao nhiêu tiền" },
      { h: "块", p: "kuài", v: "đồng (tệ)" },
      { h: "贵", p: "guì", v: "đắt" },
      { h: "便宜", p: "piányi", v: "rẻ" },
      { h: "买", p: "mǎi", v: "mua" },
      { h: "这个", p: "zhège", v: "cái này" },
      { h: "那个", p: "nàge", v: "cái kia" },
      { h: "可以", p: "kěyǐ", v: "có thể, được" }
    ],
    sentences: [
      { h: "这个多少钱？", p: "Zhège duōshao qián?", v: "Cái này bao nhiêu tiền?" },
      { h: "二十块。", p: "Èrshí kuài.", v: "20 tệ." },
      { h: "太贵了！", p: "Tài guì le!", v: "Đắt quá!" },
      { h: "便宜一点，可以吗？", p: "Piányi yìdiǎn, kěyǐ ma?", v: "Rẻ hơn một chút được không?" },
      { h: "我买这个。", p: "Wǒ mǎi zhège.", v: "Tôi mua cái này." }
    ],
    dialogue: [
      { r: "A", h: "你好，这个多少钱？", p: "Nǐ hǎo, zhège duōshao qián?", v: "Chào bạn, cái này bao nhiêu tiền?" },
      { r: "B", h: "三十块。", p: "Sānshí kuài.", v: "30 tệ." },
      { r: "A", h: "太贵了！便宜一点，可以吗？", p: "Tài guì le! Piányi yìdiǎn, kěyǐ ma?", v: "Đắt quá! Rẻ hơn chút được không?" },
      { r: "B", h: "好吧，二十五块。", p: "Hǎo ba, èrshíwǔ kuài.", v: "Thôi được, 25 tệ." },
      { r: "A", h: "好，我买这个。", p: "Hǎo, wǒ mǎi zhège.", v: "Được, tôi mua cái này." },
      { r: "B", h: "谢谢！", p: "Xièxie!", v: "Cảm ơn!" }
    ]
  },
  {
    id: "hoi-duong",
    icon: "🧭",
    title: "Hỏi đường",
    zh: "问路",
    roles: { A: "Người hỏi", B: "Người chỉ đường" },
    vocab: [
      { h: "在哪儿", p: "zài nǎr", v: "ở đâu" },
      { h: "洗手间", p: "xǐshǒujiān", v: "nhà vệ sinh" },
      { h: "地铁站", p: "dìtiězhàn", v: "ga tàu điện ngầm" },
      { h: "远", p: "yuǎn", v: "xa" },
      { h: "近", p: "jìn", v: "gần" },
      { h: "左", p: "zuǒ", v: "trái" },
      { h: "右", p: "yòu", v: "phải" },
      { h: "一直走", p: "yìzhí zǒu", v: "đi thẳng" }
    ],
    sentences: [
      { h: "请问，洗手间在哪儿？", p: "Qǐngwèn, xǐshǒujiān zài nǎr?", v: "Xin hỏi, nhà vệ sinh ở đâu?" },
      { h: "一直走，然后往左拐。", p: "Yìzhí zǒu, ránhòu wǎng zuǒ guǎi.", v: "Đi thẳng, sau đó rẽ trái." },
      { h: "地铁站远吗？", p: "Dìtiězhàn yuǎn ma?", v: "Ga tàu điện ngầm có xa không?" },
      { h: "不远，很近。", p: "Bù yuǎn, hěn jìn.", v: "Không xa, rất gần." }
    ],
    dialogue: [
      { r: "A", h: "请问，地铁站在哪儿？", p: "Qǐngwèn, dìtiězhàn zài nǎr?", v: "Xin hỏi, ga tàu điện ngầm ở đâu?" },
      { r: "B", h: "一直走，然后往右拐。", p: "Yìzhí zǒu, ránhòu wǎng yòu guǎi.", v: "Đi thẳng, sau đó rẽ phải." },
      { r: "A", h: "远吗？", p: "Yuǎn ma?", v: "Có xa không?" },
      { r: "B", h: "不远，走五分钟。", p: "Bù yuǎn, zǒu wǔ fēnzhōng.", v: "Không xa, đi bộ 5 phút." },
      { r: "A", h: "谢谢你！", p: "Xièxie nǐ!", v: "Cảm ơn bạn!" },
      { r: "B", h: "不客气。", p: "Bú kèqi.", v: "Không có gì." }
    ]
  },
  {
    id: "gia-dinh",
    icon: "👨‍👩‍👧",
    title: "Gia đình",
    zh: "家庭",
    roles: { A: "Người hỏi", B: "Người trả lời" },
    vocab: [
      { h: "家", p: "jiā", v: "nhà, gia đình" },
      { h: "爸爸", p: "bàba", v: "bố" },
      { h: "妈妈", p: "māma", v: "mẹ" },
      { h: "哥哥", p: "gēge", v: "anh trai" },
      { h: "姐姐", p: "jiějie", v: "chị gái" },
      { h: "弟弟", p: "dìdi", v: "em trai" },
      { h: "妹妹", p: "mèimei", v: "em gái" },
      { h: "工作", p: "gōngzuò", v: "công việc, làm việc" }
    ],
    sentences: [
      { h: "你家有几口人？", p: "Nǐ jiā yǒu jǐ kǒu rén?", v: "Nhà bạn có mấy người?" },
      { h: "我家有四口人。", p: "Wǒ jiā yǒu sì kǒu rén.", v: "Nhà tôi có 4 người." },
      { h: "你有哥哥吗？", p: "Nǐ yǒu gēge ma?", v: "Bạn có anh trai không?" },
      { h: "我没有哥哥，我有一个妹妹。", p: "Wǒ méiyǒu gēge, wǒ yǒu yí ge mèimei.", v: "Tôi không có anh trai, tôi có một em gái." },
      { h: "我爸爸是老师。", p: "Wǒ bàba shì lǎoshī.", v: "Bố tôi là giáo viên." }
    ],
    dialogue: [
      { r: "A", h: "你家有几口人？", p: "Nǐ jiā yǒu jǐ kǒu rén?", v: "Nhà bạn có mấy người?" },
      { r: "B", h: "我家有四口人：爸爸、妈妈、妹妹和我。", p: "Wǒ jiā yǒu sì kǒu rén: bàba, māma, mèimei hé wǒ.", v: "Nhà tôi có 4 người: bố, mẹ, em gái và tôi." },
      { r: "A", h: "你爸爸做什么工作？", p: "Nǐ bàba zuò shénme gōngzuò?", v: "Bố bạn làm nghề gì?" },
      { r: "B", h: "他是医生。", p: "Tā shì yīshēng.", v: "Bố tôi là bác sĩ." },
      { r: "A", h: "你妹妹几岁？", p: "Nǐ mèimei jǐ suì?", v: "Em gái bạn mấy tuổi?" },
      { r: "B", h: "她八岁。", p: "Tā bā suì.", v: "Em ấy 8 tuổi." }
    ]
  },
  {
    id: "so-thich",
    icon: "⚽",
    title: "Sở thích",
    zh: "爱好",
    roles: { A: "Bạn A", B: "Bạn B" },
    vocab: [
      { h: "喜欢", p: "xǐhuan", v: "thích" },
      { h: "爱好", p: "àihào", v: "sở thích" },
      { h: "看书", p: "kàn shū", v: "đọc sách" },
      { h: "听音乐", p: "tīng yīnyuè", v: "nghe nhạc" },
      { h: "运动", p: "yùndòng", v: "thể thao, vận động" },
      { h: "踢足球", p: "tī zúqiú", v: "đá bóng" },
      { h: "唱歌", p: "chàng gē", v: "hát" },
      { h: "周末", p: "zhōumò", v: "cuối tuần" }
    ],
    sentences: [
      { h: "你的爱好是什么？", p: "Nǐ de àihào shì shénme?", v: "Sở thích của bạn là gì?" },
      { h: "我喜欢听音乐。", p: "Wǒ xǐhuan tīng yīnyuè.", v: "Tôi thích nghe nhạc." },
      { h: "你喜欢运动吗？", p: "Nǐ xǐhuan yùndòng ma?", v: "Bạn có thích thể thao không?" },
      { h: "周末你做什么？", p: "Zhōumò nǐ zuò shénme?", v: "Cuối tuần bạn làm gì?" },
      { h: "我们一起去吧！", p: "Wǒmen yìqǐ qù ba!", v: "Chúng ta cùng đi nhé!" }
    ],
    dialogue: [
      { r: "A", h: "周末你做什么？", p: "Zhōumò nǐ zuò shénme?", v: "Cuối tuần bạn làm gì?" },
      { r: "B", h: "我常常踢足球。你呢？", p: "Wǒ chángcháng tī zúqiú. Nǐ ne?", v: "Tôi thường đá bóng. Còn bạn?" },
      { r: "A", h: "我喜欢看书，也喜欢唱歌。", p: "Wǒ xǐhuan kàn shū, yě xǐhuan chàng gē.", v: "Tôi thích đọc sách, cũng thích hát." },
      { r: "B", h: "这个周末我们一起去唱歌吧！", p: "Zhège zhōumò wǒmen yìqǐ qù chàng gē ba!", v: "Cuối tuần này chúng ta cùng đi hát nhé!" },
      { r: "A", h: "好啊！", p: "Hǎo a!", v: "Được đấy!" },
      { r: "B", h: "太好了！", p: "Tài hǎo le!", v: "Tuyệt quá!" }
    ]
  },
  {
    id: "thoi-tiet",
    icon: "🌦️",
    title: "Thời tiết",
    zh: "天气",
    roles: { A: "Người hỏi", B: "Người trả lời" },
    vocab: [
      { h: "天气", p: "tiānqì", v: "thời tiết" },
      { h: "热", p: "rè", v: "nóng" },
      { h: "冷", p: "lěng", v: "lạnh" },
      { h: "下雨", p: "xià yǔ", v: "mưa" },
      { h: "晴天", p: "qíngtiān", v: "trời nắng" },
      { h: "明天", p: "míngtiān", v: "ngày mai" },
      { h: "度", p: "dù", v: "độ" },
      { h: "雨伞", p: "yǔsǎn", v: "cái ô" }
    ],
    sentences: [
      { h: "今天天气怎么样？", p: "Jīntiān tiānqì zěnmeyàng?", v: "Hôm nay thời tiết thế nào?" },
      { h: "今天很热。", p: "Jīntiān hěn rè.", v: "Hôm nay rất nóng." },
      { h: "明天会下雨吗？", p: "Míngtiān huì xià yǔ ma?", v: "Ngày mai có mưa không?" },
      { h: "今天三十度。", p: "Jīntiān sānshí dù.", v: "Hôm nay 30 độ." },
      { h: "带雨伞吧。", p: "Dài yǔsǎn ba.", v: "Mang ô theo nhé." }
    ],
    dialogue: [
      { r: "A", h: "今天天气怎么样？", p: "Jīntiān tiānqì zěnmeyàng?", v: "Hôm nay thời tiết thế nào?" },
      { r: "B", h: "今天是晴天，很热。", p: "Jīntiān shì qíngtiān, hěn rè.", v: "Hôm nay trời nắng, rất nóng." },
      { r: "A", h: "多少度？", p: "Duōshao dù?", v: "Bao nhiêu độ?" },
      { r: "B", h: "三十二度。", p: "Sānshí'èr dù.", v: "32 độ." },
      { r: "A", h: "明天呢？", p: "Míngtiān ne?", v: "Còn ngày mai?" },
      { r: "B", h: "明天会下雨，带雨伞吧。", p: "Míngtiān huì xià yǔ, dài yǔsǎn ba.", v: "Ngày mai sẽ mưa, mang ô theo nhé." }
    ]
  },
  {
    id: "di-taxi",
    icon: "🚕",
    title: "Đi taxi",
    zh: "打车",
    roles: { A: "Tài xế", B: "Hành khách" },
    vocab: [
      { h: "打车", p: "dǎ chē", v: "gọi xe, bắt taxi" },
      { h: "出租车", p: "chūzūchē", v: "taxi" },
      { h: "师傅", p: "shīfu", v: "bác tài (cách gọi tài xế)" },
      { h: "机场", p: "jīchǎng", v: "sân bay" },
      { h: "酒店", p: "jiǔdiàn", v: "khách sạn" },
      { h: "停车", p: "tíng chē", v: "dừng xe" },
      { h: "分钟", p: "fēnzhōng", v: "phút" },
      { h: "快", p: "kuài", v: "nhanh" }
    ],
    sentences: [
      { h: "师傅，去机场。", p: "Shīfu, qù jīchǎng.", v: "Bác tài, đi sân bay." },
      { h: "到酒店要多长时间？", p: "Dào jiǔdiàn yào duō cháng shíjiān?", v: "Đến khách sạn mất bao lâu?" },
      { h: "大概二十分钟。", p: "Dàgài èrshí fēnzhōng.", v: "Khoảng 20 phút." },
      { h: "请在这儿停车。", p: "Qǐng zài zhèr tíng chē.", v: "Xin dừng xe ở đây." },
      { h: "可以快一点吗？", p: "Kěyǐ kuài yìdiǎn ma?", v: "Đi nhanh hơn chút được không?" }
    ],
    dialogue: [
      { r: "A", h: "你好，去哪儿？", p: "Nǐ hǎo, qù nǎr?", v: "Chào bạn, đi đâu?" },
      { r: "B", h: "师傅，去机场。", p: "Shīfu, qù jīchǎng.", v: "Bác tài, đi sân bay." },
      { r: "A", h: "好的。", p: "Hǎo de.", v: "Được." },
      { r: "B", h: "要多长时间？", p: "Yào duō cháng shíjiān?", v: "Mất bao lâu ạ?" },
      { r: "A", h: "大概三十分钟。", p: "Dàgài sānshí fēnzhōng.", v: "Khoảng 30 phút." },
      { r: "B", h: "好，谢谢师傅！", p: "Hǎo, xièxie shīfu!", v: "Vâng, cảm ơn bác tài!" }
    ]
  },
  {
    id: "ngay-thang",
    icon: "🎂",
    title: "Ngày tháng & sinh nhật",
    zh: "日期和生日",
    roles: { A: "Bạn A", B: "Bạn B" },
    vocab: [
      { h: "年", p: "nián", v: "năm" },
      { h: "月", p: "yuè", v: "tháng" },
      { h: "号", p: "hào", v: "ngày (trong tháng)" },
      { h: "生日", p: "shēngrì", v: "sinh nhật" },
      { h: "星期", p: "xīngqī", v: "tuần, thứ" },
      { h: "昨天", p: "zuótiān", v: "hôm qua" },
      { h: "快乐", p: "kuàilè", v: "vui vẻ" },
      { h: "礼物", p: "lǐwù", v: "quà" }
    ],
    sentences: [
      { h: "今天几月几号？", p: "Jīntiān jǐ yuè jǐ hào?", v: "Hôm nay là ngày mấy tháng mấy?" },
      { h: "今天十二月四号。", p: "Jīntiān shí'èr yuè sì hào.", v: "Hôm nay là ngày 4 tháng 12." },
      { h: "你的生日是几月几号？", p: "Nǐ de shēngrì shì jǐ yuè jǐ hào?", v: "Sinh nhật bạn là ngày nào?" },
      { h: "我的生日是五月八号。", p: "Wǒ de shēngrì shì wǔ yuè bā hào.", v: "Sinh nhật tôi là ngày 8 tháng 5." },
      { h: "生日快乐！", p: "Shēngrì kuàilè!", v: "Chúc mừng sinh nhật!" }
    ],
    dialogue: [
      { r: "A", h: "今天几月几号？", p: "Jīntiān jǐ yuè jǐ hào?", v: "Hôm nay là ngày mấy tháng mấy?" },
      { r: "B", h: "今天十月十号。", p: "Jīntiān shí yuè shí hào.", v: "Hôm nay là ngày 10 tháng 10." },
      { r: "A", h: "今天是我的生日！", p: "Jīntiān shì wǒ de shēngrì!", v: "Hôm nay là sinh nhật tôi!" },
      { r: "B", h: "真的吗？生日快乐！", p: "Zhēn de ma? Shēngrì kuàilè!", v: "Thật à? Chúc mừng sinh nhật!" },
      { r: "A", h: "谢谢！", p: "Xièxie!", v: "Cảm ơn!" },
      { r: "B", h: "这是给你的礼物。", p: "Zhè shì gěi nǐ de lǐwù.", v: "Đây là quà tặng bạn." }
    ]
  },
  {
    id: "hen-gap",
    icon: "📅",
    title: "Hẹn gặp",
    zh: "约时间",
    roles: { A: "Người rủ", B: "Người được rủ" },
    vocab: [
      { h: "有空", p: "yǒu kòng", v: "rảnh" },
      { h: "时间", p: "shíjiān", v: "thời gian" },
      { h: "见面", p: "jiànmiàn", v: "gặp mặt" },
      { h: "晚上", p: "wǎnshang", v: "buổi tối" },
      { h: "下午", p: "xiàwǔ", v: "buổi chiều" },
      { h: "电影", p: "diànyǐng", v: "phim" },
      { h: "咖啡", p: "kāfēi", v: "cà phê" },
      { h: "一起", p: "yìqǐ", v: "cùng nhau" }
    ],
    sentences: [
      { h: "你明天有空吗？", p: "Nǐ míngtiān yǒu kòng ma?", v: "Ngày mai bạn có rảnh không?" },
      { h: "我们一起去看电影吧。", p: "Wǒmen yìqǐ qù kàn diànyǐng ba.", v: "Chúng ta cùng đi xem phim nhé." },
      { h: "几点见面？", p: "Jǐ diǎn jiànmiàn?", v: "Mấy giờ gặp nhau?" },
      { h: "下午三点，怎么样？", p: "Xiàwǔ sān diǎn, zěnmeyàng?", v: "3 giờ chiều, được không?" },
      { h: "不好意思，我没有时间。", p: "Bù hǎoyìsi, wǒ méiyǒu shíjiān.", v: "Xin lỗi, tôi không có thời gian." }
    ],
    dialogue: [
      { r: "A", h: "你明天晚上有空吗？", p: "Nǐ míngtiān wǎnshang yǒu kòng ma?", v: "Tối mai bạn có rảnh không?" },
      { r: "B", h: "有空。什么事？", p: "Yǒu kòng. Shénme shì?", v: "Rảnh. Có chuyện gì thế?" },
      { r: "A", h: "我们一起去看电影吧！", p: "Wǒmen yìqǐ qù kàn diànyǐng ba!", v: "Chúng ta cùng đi xem phim nhé!" },
      { r: "B", h: "好啊！几点见面？", p: "Hǎo a! Jǐ diǎn jiànmiàn?", v: "Được đấy! Mấy giờ gặp nhau?" },
      { r: "A", h: "七点，在电影院门口。", p: "Qī diǎn, zài diànyǐngyuàn ménkǒu.", v: "7 giờ, ở cổng rạp chiếu phim." },
      { r: "B", h: "好，明天见！", p: "Hǎo, míngtiān jiàn!", v: "Được, mai gặp nhé!" }
    ]
  },
  {
    id: "cam-giac",
    icon: "🤒",
    title: "Cảm giác & sức khỏe",
    zh: "感觉和健康",
    roles: { A: "Người hỏi thăm", B: "Người bị mệt" },
    vocab: [
      { h: "累", p: "lèi", v: "mệt" },
      { h: "饿", p: "è", v: "đói" },
      { h: "渴", p: "kě", v: "khát" },
      { h: "困", p: "kùn", v: "buồn ngủ" },
      { h: "舒服", p: "shūfu", v: "dễ chịu, khỏe" },
      { h: "头疼", p: "tóuténg", v: "đau đầu" },
      { h: "医院", p: "yīyuàn", v: "bệnh viện" },
      { h: "休息", p: "xiūxi", v: "nghỉ ngơi" }
    ],
    sentences: [
      { h: "你怎么了？", p: "Nǐ zěnme le?", v: "Bạn sao thế?" },
      { h: "我饿了。", p: "Wǒ è le.", v: "Tôi đói rồi." },
      { h: "你累吗？", p: "Nǐ lèi ma?", v: "Bạn có mệt không?" },
      { h: "我有点不舒服。", p: "Wǒ yǒudiǎn bù shūfu.", v: "Tôi hơi khó chịu trong người." },
      { h: "你应该休息一下。", p: "Nǐ yīnggāi xiūxi yíxià.", v: "Bạn nên nghỉ ngơi một chút." }
    ],
    dialogue: [
      { r: "A", h: "你怎么了？", p: "Nǐ zěnme le?", v: "Bạn sao thế?" },
      { r: "B", h: "我头疼，有点不舒服。", p: "Wǒ tóuténg, yǒudiǎn bù shūfu.", v: "Tôi đau đầu, hơi khó chịu." },
      { r: "A", h: "你要去医院吗？", p: "Nǐ yào qù yīyuàn ma?", v: "Bạn có muốn đi bệnh viện không?" },
      { r: "B", h: "不用，我想休息一下。", p: "Búyòng, wǒ xiǎng xiūxi yíxià.", v: "Không cần, tôi muốn nghỉ một chút." },
      { r: "A", h: "好，多喝水！", p: "Hǎo, duō hē shuǐ!", v: "Ừ, uống nhiều nước vào nhé!" },
      { r: "B", h: "谢谢你！", p: "Xièxie nǐ!", v: "Cảm ơn bạn!" }
    ]
  }
];

// Bốn thanh điệu, minh họa bằng âm "ma".
window.TONES = [
  { h: "妈", p: "mā", v: "mẹ", name: "Thanh 1 (ngang, cao đều)" },
  { h: "麻", p: "má", v: "tê, cây gai", name: "Thanh 2 (đi lên)" },
  { h: "马", p: "mǎ", v: "con ngựa", name: "Thanh 3 (xuống rồi lên)" },
  { h: "骂", p: "mà", v: "mắng", name: "Thanh 4 (đi xuống mạnh)" }
];
