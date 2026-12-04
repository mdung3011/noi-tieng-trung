// Ngân hàng câu hỏi luyện nói giao tiếp, theo chủ đề (id trùng với LESSONS).
// q = câu hỏi máy nói; a = các câu trả lời mẫu; ok = từ khóa chữ Hán để chấp nhận
// câu tự trả lời (cấp 3, 4): câu trả lời chứa ít nhất một từ khóa là đúng ý.
// Lưu ý: từ khóa không chứa chữ 儿 (bị bỏ khi so sánh).
window.TALK = {
  "chao-hoi": [
    { q: { h: "你好！", p: "Nǐ hǎo!", v: "Xin chào!" },
      a: [{ h: "你好！", p: "Nǐ hǎo!", v: "Xin chào!" }, { h: "您好！", p: "Nín hǎo!", v: "Xin chào (lịch sự)!" }],
      ok: ["你好", "您好"] },
    { q: { h: "你好吗？", p: "Nǐ hǎo ma?", v: "Bạn khỏe không?" },
      a: [{ h: "我很好，谢谢。", p: "Wǒ hěn hǎo, xièxie.", v: "Tôi rất khỏe, cảm ơn." }, { h: "还可以，你呢？", p: "Hái kěyǐ, nǐ ne?", v: "Cũng được, còn bạn?" }],
      ok: ["好", "还可以", "不错", "累", "舒服"] },
    { q: { h: "谢谢你！", p: "Xièxie nǐ!", v: "Cảm ơn bạn!" },
      a: [{ h: "不客气。", p: "Bú kèqi.", v: "Không có gì." }, { h: "不用谢。", p: "Bú yòng xiè.", v: "Không cần cảm ơn." }],
      ok: ["不客气", "不用谢", "没事", "没关系"] },
    { q: { h: "再见！", p: "Zàijiàn!", v: "Tạm biệt!" },
      a: [{ h: "再见！", p: "Zàijiàn!", v: "Tạm biệt!" }, { h: "明天见！", p: "Míngtiān jiàn!", v: "Mai gặp lại!" }],
      ok: ["再见", "见", "拜拜"] }
  ],
  "cau-cuu-canh": [
    { q: { h: "你会说中文吗？", p: "Nǐ huì shuō Zhōngwén ma?", v: "Bạn biết nói tiếng Trung không?" },
      a: [{ h: "我会说一点中文。", p: "Wǒ huì shuō yìdiǎn Zhōngwén.", v: "Tôi biết nói một chút tiếng Trung." }, { h: "会一点。", p: "Huì yìdiǎn.", v: "Biết một chút." }],
      ok: ["会", "一点"] },
    { q: { h: "你明白了吗？", p: "Nǐ míngbai le ma?", v: "Bạn hiểu chưa?" },
      a: [{ h: "明白了，谢谢。", p: "Míngbai le, xièxie.", v: "Hiểu rồi, cảm ơn." }, { h: "对不起，我不懂。", p: "Duìbuqǐ, wǒ bù dǒng.", v: "Xin lỗi, tôi không hiểu." }],
      ok: ["明白", "懂", "再说", "慢"] },
    { q: { h: "你听懂了吗？", p: "Nǐ tīngdǒng le ma?", v: "Bạn nghe hiểu chưa?" },
      a: [{ h: "听懂了。", p: "Tīngdǒng le.", v: "Nghe hiểu rồi." }, { h: "没听懂，请说慢一点。", p: "Méi tīngdǒng, qǐng shuō màn yìdiǎn.", v: "Chưa hiểu, xin nói chậm một chút." }],
      ok: ["懂", "慢", "再说", "明白"] }
  ],
  "gioi-thieu": [
    { q: { h: "你叫什么名字？", p: "Nǐ jiào shénme míngzi?", v: "Bạn tên là gì?" },
      a: [{ h: "我叫阿明。", p: "Wǒ jiào Ā Míng.", v: "Tôi tên là A Minh." }, { h: "我叫王丽。", p: "Wǒ jiào Wáng Lì.", v: "Tôi tên là Vương Lệ." }],
      ok: ["我叫", "名字是", "我是"] },
    { q: { h: "你是哪国人？", p: "Nǐ shì nǎ guó rén?", v: "Bạn là người nước nào?" },
      a: [{ h: "我是越南人。", p: "Wǒ shì Yuènánrén.", v: "Tôi là người Việt Nam." }, { h: "我是中国人。", p: "Wǒ shì Zhōngguórén.", v: "Tôi là người Trung Quốc." }],
      ok: ["人"] },
    { q: { h: "你住在哪儿？", p: "Nǐ zhù zài nǎr?", v: "Bạn sống ở đâu?" },
      a: [{ h: "我住在河内。", p: "Wǒ zhù zài Hénèi.", v: "Tôi sống ở Hà Nội." }, { h: "我住在胡志明市。", p: "Wǒ zhù zài Húzhìmíng Shì.", v: "Tôi sống ở TP Hồ Chí Minh." }],
      ok: ["住在", "在"] },
    { q: { h: "认识你很高兴！", p: "Rènshi nǐ hěn gāoxìng!", v: "Rất vui được làm quen với bạn!" },
      a: [{ h: "认识你我也很高兴！", p: "Rènshi nǐ wǒ yě hěn gāoxìng!", v: "Mình cũng rất vui được làm quen với bạn!" }, { h: "我也很高兴。", p: "Wǒ yě hěn gāoxìng.", v: "Tôi cũng rất vui." }],
      ok: ["高兴"] }
  ],
  "so-dem": [
    { q: { h: "现在几点？", p: "Xiànzài jǐ diǎn?", v: "Bây giờ là mấy giờ?" },
      a: [{ h: "现在三点。", p: "Xiànzài sān diǎn.", v: "Bây giờ là 3 giờ." }, { h: "现在十点半。", p: "Xiànzài shí diǎn bàn.", v: "Bây giờ là 10 giờ rưỡi." }],
      ok: ["点"] },
    { q: { h: "今天星期几？", p: "Jīntiān xīngqī jǐ?", v: "Hôm nay là thứ mấy?" },
      a: [{ h: "今天星期一。", p: "Jīntiān xīngqīyī.", v: "Hôm nay là thứ Hai." }, { h: "今天星期五。", p: "Jīntiān xīngqīwǔ.", v: "Hôm nay là thứ Sáu." }],
      ok: ["星期", "礼拜", "周"] },
    { q: { h: "你多大？", p: "Nǐ duō dà?", v: "Bạn bao nhiêu tuổi?" },
      a: [{ h: "我二十岁。", p: "Wǒ èrshí suì.", v: "Tôi 20 tuổi." }, { h: "我二十五岁。", p: "Wǒ èrshíwǔ suì.", v: "Tôi 25 tuổi." }],
      ok: ["岁"] }
  ],
  "goi-mon": [
    { q: { h: "你想吃什么？", p: "Nǐ xiǎng chī shénme?", v: "Bạn muốn ăn gì?" },
      a: [{ h: "我要一碗面条。", p: "Wǒ yào yì wǎn miàntiáo.", v: "Tôi muốn một bát mì." }, { h: "我想吃米饭。", p: "Wǒ xiǎng chī mǐfàn.", v: "Tôi muốn ăn cơm." }],
      ok: ["要", "吃", "来"] },
    { q: { h: "你想喝什么？", p: "Nǐ xiǎng hē shénme?", v: "Bạn muốn uống gì?" },
      a: [{ h: "我要一杯茶。", p: "Wǒ yào yì bēi chá.", v: "Tôi muốn một cốc trà." }, { h: "我想喝水。", p: "Wǒ xiǎng hē shuǐ.", v: "Tôi muốn uống nước." }],
      ok: ["要", "喝", "茶", "水", "咖啡", "来"] },
    { q: { h: "好吃吗？", p: "Hǎochī ma?", v: "Có ngon không?" },
      a: [{ h: "很好吃！", p: "Hěn hǎochī!", v: "Rất ngon!" }, { h: "非常好吃！", p: "Fēicháng hǎochī!", v: "Cực kỳ ngon!" }],
      ok: ["好吃", "不错", "一般", "难吃"] },
    { q: { h: "还要别的吗？", p: "Hái yào bié de ma?", v: "Còn cần gì nữa không?" },
      a: [{ h: "不要了，谢谢。", p: "Bú yào le, xièxie.", v: "Không cần nữa, cảm ơn." }, { h: "再来一杯水。", p: "Zài lái yì bēi shuǐ.", v: "Cho thêm một cốc nước." }],
      ok: ["不要", "够了", "再", "还要", "买单", "没有"] }
  ],
  "mua-sam": [
    { q: { h: "你想买什么？", p: "Nǐ xiǎng mǎi shénme?", v: "Bạn muốn mua gì?" },
      a: [{ h: "我想买这个。", p: "Wǒ xiǎng mǎi zhège.", v: "Tôi muốn mua cái này." }, { h: "我想买一件衣服。", p: "Wǒ xiǎng mǎi yí jiàn yīfu.", v: "Tôi muốn mua một bộ quần áo." }],
      ok: ["买", "这个", "那个", "要"] },
    { q: { h: "这个三十块，可以吗？", p: "Zhège sānshí kuài, kěyǐ ma?", v: "Cái này 30 tệ, được không?" },
      a: [{ h: "太贵了！便宜一点，可以吗？", p: "Tài guì le! Piányi yìdiǎn, kěyǐ ma?", v: "Đắt quá! Rẻ hơn chút được không?" }, { h: "可以，我买这个。", p: "Kěyǐ, wǒ mǎi zhège.", v: "Được, tôi mua cái này." }],
      ok: ["贵", "便宜", "可以", "好", "买"] },
    { q: { h: "你要几个？", p: "Nǐ yào jǐ ge?", v: "Bạn lấy mấy cái?" },
      a: [{ h: "我要两个。", p: "Wǒ yào liǎng ge.", v: "Tôi lấy hai cái." }, { h: "一个就够了。", p: "Yí ge jiù gòu le.", v: "Một cái là đủ rồi." }],
      ok: ["个"] }
  ],
  "hoi-duong": [
    { q: { h: "你去哪儿？", p: "Nǐ qù nǎr?", v: "Bạn đi đâu?" },
      a: [{ h: "我去地铁站。", p: "Wǒ qù dìtiězhàn.", v: "Tôi đi ga tàu điện ngầm." }, { h: "我去洗手间。", p: "Wǒ qù xǐshǒujiān.", v: "Tôi đi nhà vệ sinh." }],
      ok: ["去"] },
    { q: { h: "请问，地铁站在哪儿？", p: "Qǐngwèn, dìtiězhàn zài nǎr?", v: "Xin hỏi, ga tàu điện ngầm ở đâu?" },
      a: [{ h: "一直走，然后往左拐。", p: "Yìzhí zǒu, ránhòu wǎng zuǒ guǎi.", v: "Đi thẳng, sau đó rẽ trái." }, { h: "就在前面。", p: "Jiù zài qiánmiàn.", v: "Ở ngay phía trước." }],
      ok: ["走", "拐", "前面", "后面", "左", "右", "那", "这", "不知道"] },
    { q: { h: "远吗？", p: "Yuǎn ma?", v: "Có xa không?" },
      a: [{ h: "不远，很近。", p: "Bù yuǎn, hěn jìn.", v: "Không xa, rất gần." }, { h: "有点远。", p: "Yǒudiǎn yuǎn.", v: "Hơi xa." }],
      ok: ["远", "近"] }
  ],
  "gia-dinh": [
    { q: { h: "你家有几口人？", p: "Nǐ jiā yǒu jǐ kǒu rén?", v: "Nhà bạn có mấy người?" },
      a: [{ h: "我家有四口人。", p: "Wǒ jiā yǒu sì kǒu rén.", v: "Nhà tôi có 4 người." }, { h: "我家有三口人。", p: "Wǒ jiā yǒu sān kǒu rén.", v: "Nhà tôi có 3 người." }],
      ok: ["口", "个人"] },
    { q: { h: "你有兄弟姐妹吗？", p: "Nǐ yǒu xiōngdì jiěmèi ma?", v: "Bạn có anh chị em không?" },
      a: [{ h: "我有一个妹妹。", p: "Wǒ yǒu yí ge mèimei.", v: "Tôi có một em gái." }, { h: "没有，我是独生子。", p: "Méiyǒu, wǒ shì dúshēngzǐ.", v: "Không, tôi là con một." }],
      ok: ["哥哥", "姐姐", "弟弟", "妹妹", "没有", "有"] },
    { q: { h: "你爸爸做什么工作？", p: "Nǐ bàba zuò shénme gōngzuò?", v: "Bố bạn làm nghề gì?" },
      a: [{ h: "他是医生。", p: "Tā shì yīshēng.", v: "Bố tôi là bác sĩ." }, { h: "我爸爸是老师。", p: "Wǒ bàba shì lǎoshī.", v: "Bố tôi là giáo viên." }],
      ok: ["是", "工作", "做"] }
  ],
  "so-thich": [
    { q: { h: "你的爱好是什么？", p: "Nǐ de àihào shì shénme?", v: "Sở thích của bạn là gì?" },
      a: [{ h: "我喜欢听音乐。", p: "Wǒ xǐhuan tīng yīnyuè.", v: "Tôi thích nghe nhạc." }, { h: "我喜欢踢足球。", p: "Wǒ xǐhuan tī zúqiú.", v: "Tôi thích đá bóng." }],
      ok: ["喜欢", "爱好"] },
    { q: { h: "周末你做什么？", p: "Zhōumò nǐ zuò shénme?", v: "Cuối tuần bạn làm gì?" },
      a: [{ h: "我常常看书。", p: "Wǒ chángcháng kàn shū.", v: "Tôi thường đọc sách." }, { h: "我去看电影。", p: "Wǒ qù kàn diànyǐng.", v: "Tôi đi xem phim." }],
      ok: ["看", "去", "在家", "休息", "睡觉", "玩", "喜欢"] },
    { q: { h: "你喜欢运动吗？", p: "Nǐ xǐhuan yùndòng ma?", v: "Bạn có thích thể thao không?" },
      a: [{ h: "喜欢，我常常踢足球。", p: "Xǐhuan, wǒ chángcháng tī zúqiú.", v: "Thích, tôi thường đá bóng." }, { h: "不太喜欢。", p: "Bú tài xǐhuan.", v: "Không thích lắm." }],
      ok: ["喜欢"] }
  ],
  "thoi-tiet": [
    { q: { h: "今天天气怎么样？", p: "Jīntiān tiānqì zěnmeyàng?", v: "Hôm nay thời tiết thế nào?" },
      a: [{ h: "今天很热。", p: "Jīntiān hěn rè.", v: "Hôm nay rất nóng." }, { h: "今天下雨了。", p: "Jīntiān xià yǔ le.", v: "Hôm nay trời mưa rồi." }],
      ok: ["热", "冷", "雨", "晴", "好", "不错", "风"] },
    { q: { h: "明天会下雨吗？", p: "Míngtiān huì xià yǔ ma?", v: "Ngày mai có mưa không?" },
      a: [{ h: "明天会下雨。", p: "Míngtiān huì xià yǔ.", v: "Ngày mai sẽ mưa." }, { h: "明天不会下雨。", p: "Míngtiān bú huì xià yǔ.", v: "Ngày mai không mưa." }],
      ok: ["会", "下雨", "不知道"] },
    { q: { h: "今天多少度？", p: "Jīntiān duōshao dù?", v: "Hôm nay bao nhiêu độ?" },
      a: [{ h: "今天三十度。", p: "Jīntiān sānshí dù.", v: "Hôm nay 30 độ." }, { h: "二十五度。", p: "Èrshíwǔ dù.", v: "25 độ." }],
      ok: ["度"] }
  ],
  "di-taxi": [
    { q: { h: "你好，去哪儿？", p: "Nǐ hǎo, qù nǎr?", v: "Chào bạn, đi đâu?" },
      a: [{ h: "师傅，去机场。", p: "Shīfu, qù jīchǎng.", v: "Bác tài, đi sân bay." }, { h: "去北京饭店。", p: "Qù Běijīng Fàndiàn.", v: "Đi khách sạn Bắc Kinh." }],
      ok: ["去", "到"] },
    { q: { h: "在这儿停车吗？", p: "Zài zhèr tíng chē ma?", v: "Dừng xe ở đây à?" },
      a: [{ h: "对，就在这儿停。", p: "Duì, jiù zài zhèr tíng.", v: "Đúng, dừng ngay ở đây." }, { h: "不，再往前一点。", p: "Bù, zài wǎng qián yìdiǎn.", v: "Không, đi thêm lên trước chút nữa." }],
      ok: ["停", "对", "是", "不", "前"] },
    { q: { h: "你赶时间吗？", p: "Nǐ gǎn shíjiān ma?", v: "Bạn có vội không?" },
      a: [{ h: "是的，可以快一点吗？", p: "Shì de, kěyǐ kuài yìdiǎn ma?", v: "Vâng, đi nhanh chút được không?" }, { h: "不赶，慢慢开。", p: "Bù gǎn, mànmàn kāi.", v: "Không vội, cứ lái từ từ." }],
      ok: ["快", "赶", "慢", "不"] }
  ],
  "ngay-thang": [
    { q: { h: "今天几月几号？", p: "Jīntiān jǐ yuè jǐ hào?", v: "Hôm nay là ngày mấy tháng mấy?" },
      a: [{ h: "今天十二月四号。", p: "Jīntiān shí'èr yuè sì hào.", v: "Hôm nay là ngày 4 tháng 12." }, { h: "今天十月十号。", p: "Jīntiān shí yuè shí hào.", v: "Hôm nay là ngày 10 tháng 10." }],
      ok: ["月", "号"] },
    { q: { h: "你的生日是几月几号？", p: "Nǐ de shēngrì shì jǐ yuè jǐ hào?", v: "Sinh nhật bạn là ngày nào?" },
      a: [{ h: "我的生日是五月八号。", p: "Wǒ de shēngrì shì wǔ yuè bā hào.", v: "Sinh nhật tôi là ngày 8 tháng 5." }, { h: "三月二十号。", p: "Sān yuè èrshí hào.", v: "Ngày 20 tháng 3." }],
      ok: ["月", "号"] },
    { q: { h: "今天是我的生日！", p: "Jīntiān shì wǒ de shēngrì!", v: "Hôm nay là sinh nhật tôi!" },
      a: [{ h: "生日快乐！", p: "Shēngrì kuàilè!", v: "Chúc mừng sinh nhật!" }, { h: "真的吗？生日快乐！", p: "Zhēn de ma? Shēngrì kuàilè!", v: "Thật à? Chúc mừng sinh nhật!" }],
      ok: ["快乐"] }
  ],
  "hen-gap": [
    { q: { h: "你明天有空吗？", p: "Nǐ míngtiān yǒu kòng ma?", v: "Ngày mai bạn có rảnh không?" },
      a: [{ h: "有空。什么事？", p: "Yǒu kòng. Shénme shì?", v: "Rảnh. Có chuyện gì thế?" }, { h: "不好意思，我没有时间。", p: "Bù hǎoyìsi, wǒ méiyǒu shíjiān.", v: "Xin lỗi, tôi không có thời gian." }],
      ok: ["有空", "没空", "时间", "什么事", "不好意思"] },
    { q: { h: "我们一起去看电影吧！", p: "Wǒmen yìqǐ qù kàn diànyǐng ba!", v: "Chúng ta cùng đi xem phim nhé!" },
      a: [{ h: "好啊！几点见面？", p: "Hǎo a! Jǐ diǎn jiànmiàn?", v: "Được đấy! Mấy giờ gặp nhau?" }, { h: "好的，没问题。", p: "Hǎo de, méi wèntí.", v: "Được, không vấn đề gì." }],
      ok: ["好", "行", "可以", "没问题", "不去", "不好意思"] },
    { q: { h: "几点见面？", p: "Jǐ diǎn jiànmiàn?", v: "Mấy giờ gặp nhau?" },
      a: [{ h: "下午三点，怎么样？", p: "Xiàwǔ sān diǎn, zěnmeyàng?", v: "3 giờ chiều, được không?" }, { h: "晚上七点。", p: "Wǎnshang qī diǎn.", v: "7 giờ tối." }],
      ok: ["点"] }
  ],
  "cam-giac": [
    { q: { h: "你怎么了？", p: "Nǐ zěnme le?", v: "Bạn sao thế?" },
      a: [{ h: "我头疼。", p: "Wǒ tóuténg.", v: "Tôi đau đầu." }, { h: "我有点不舒服。", p: "Wǒ yǒudiǎn bù shūfu.", v: "Tôi hơi khó chịu trong người." }],
      ok: ["疼", "舒服", "累", "饿", "渴", "困", "没事"] },
    { q: { h: "你饿吗？", p: "Nǐ è ma?", v: "Bạn đói không?" },
      a: [{ h: "我饿了。", p: "Wǒ è le.", v: "Tôi đói rồi." }, { h: "我不饿。", p: "Wǒ bú è.", v: "Tôi không đói." }],
      ok: ["饿", "饱"] },
    { q: { h: "你要去医院吗？", p: "Nǐ yào qù yīyuàn ma?", v: "Bạn có muốn đi bệnh viện không?" },
      a: [{ h: "不用，我想休息一下。", p: "Búyòng, wǒ xiǎng xiūxi yíxià.", v: "Không cần, tôi muốn nghỉ một chút." }, { h: "要，我们去医院吧。", p: "Yào, wǒmen qù yīyuàn ba.", v: "Có, chúng ta đi bệnh viện đi." }],
      ok: ["不用", "要", "去", "休息", "不"] }
  ]
};

// Các cấp độ luyện nói giao tiếp.
window.TALK_LEVELS = [
  { n: 1, icon: "🌱", title: "Cấp 1 · Nói theo mẫu",
    desc: "Nghe câu hỏi, đọc to câu trả lời mẫu (có chữ Hán và pinyin). Chấm phát âm." },
  { n: 2, icon: "🌿", title: "Cấp 2 · Chọn ý rồi nói",
    desc: "Nghe câu hỏi, chọn một ý trả lời (chỉ hiện nghĩa tiếng Việt) rồi tự nói bằng tiếng Trung." },
  { n: 3, icon: "🌳", title: "Cấp 3 · Tự trả lời",
    desc: "Chỉ nghe câu hỏi, không có chữ. Tự trả lời theo ý mình, web kiểm tra câu trả lời có đúng ý không." },
  { n: 4, icon: "⚡", title: "Cấp 4 · Phản xạ nhanh",
    desc: "Như cấp 3 nhưng micro tự bật ngay sau câu hỏi, phải trả lời trong 8 giây, như nói chuyện thật." }
];
