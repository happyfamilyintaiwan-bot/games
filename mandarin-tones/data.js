/* 中文聲調：題目、音檔、文案。流程在 /lib/hy-ear/hy-ear.js。整份不含「和號」字元 */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  /* 檔名、聲調、正體、簡體、拼音、英文。檔名最後是 4 的只放測驗，練習不會出現 */
  var WORDS = [
    ["w111", "11", "今天", "今天", "jīntiān", "today"],
    ["w112", "11", "飛機", "飞机", "fēijī", "airplane"],
    ["w113", "11", "公司", "公司", "gōngsī", "company"],
    ["w114", "11", "咖啡", "咖啡", "kāfēi", "coffee"],
    ["w121", "12", "公園", "公园", "gōngyuán", "park"],
    ["w122", "12", "新聞", "新闻", "xīnwén", "news"],
    ["w123", "12", "新年", "新年", "xīnnián", "New Year"],
    ["w124", "12", "今年", "今年", "jīnnián", "this year"],
    ["w131", "13", "鉛筆", "铅笔", "qiānbǐ", "pencil"],
    ["w132", "13", "機場", "机场", "jīchǎng", "airport"],
    ["w133", "13", "身體", "身体", "shēntǐ", "body"],
    ["w134", "13", "工廠", "工厂", "gōngchǎng", "factory"],
    ["w141", "14", "工作", "工作", "gōngzuò", "work"],
    ["w142", "14", "商店", "商店", "shāngdiàn", "shop"],
    ["w143", "14", "生氣", "生气", "shēngqì", "angry"],
    ["w144", "14", "音樂", "音乐", "yīnyuè", "music"],
    ["w211", "21", "昨天", "昨天", "zuótiān", "yesterday"],
    ["w212", "21", "房間", "房间", "fángjiān", "room"],
    ["w213", "21", "明天", "明天", "míngtiān", "tomorrow"],
    ["w214", "21", "結婚", "结婚", "jiéhūn", "to marry"],
    ["w221", "22", "銀行", "银行", "yínháng", "bank"],
    ["w222", "22", "同學", "同学", "tóngxué", "classmate"],
    ["w223", "22", "足球", "足球", "zúqiú", "soccer"],
    ["w224", "22", "學習", "学习", "xuéxí", "to study"],
    ["w231", "23", "啤酒", "啤酒", "píjiǔ", "beer"],
    ["w232", "23", "蘋果", "苹果", "píngguǒ", "apple"],
    ["w233", "23", "牛奶", "牛奶", "niúnǎi", "milk"],
    ["w234", "23", "詞典", "词典", "cídiǎn", "dictionary"],
    ["w241", "24", "學校", "学校", "xuéxiào", "school"],
    ["w242", "24", "決定", "决定", "juédìng", "to decide"],
    ["w243", "24", "文化", "文化", "wénhuà", "culture"],
    ["w244", "24", "城市", "城市", "chéngshì", "city"],
    ["w311", "31", "老師", "老师", "lǎoshī", "teacher"],
    ["w312", "31", "小說", "小说", "xiǎoshuō", "novel"],
    ["w313", "31", "好吃", "好吃", "hǎochī", "tasty"],
    ["w314", "31", "北方", "北方", "běifāng", "the north"],
    ["w321", "32", "美國", "美国", "Měiguó", "the US"],
    ["w322", "32", "旅遊", "旅游", "lǚyóu", "to travel"],
    ["w323", "32", "小時", "小时", "xiǎoshí", "hour"],
    ["w324", "32", "以前", "以前", "yǐqián", "before"],
    ["w341", "34", "米飯", "米饭", "mǐfàn", "cooked rice"],
    ["w342", "34", "禮物", "礼物", "lǐwù", "gift"],
    ["w343", "34", "考試", "考试", "kǎoshì", "exam"],
    ["w344", "34", "準備", "准备", "zhǔnbèi", "to prepare"],
    ["w411", "41", "大家", "大家", "dàjiā", "everyone"],
    ["w412", "41", "汽車", "汽车", "qìchē", "car"],
    ["w413", "41", "麵包", "面包", "miànbāo", "bread"],
    ["w414", "41", "健康", "健康", "jiànkāng", "health"],
    ["w421", "42", "大學", "大学", "dàxué", "university"],
    ["w422", "42", "問題", "问题", "wèntí", "question"],
    ["w423", "42", "練習", "练习", "liànxí", "to practice"],
    ["w424", "42", "去年", "去年", "qùnián", "last year"],
    ["w431", "43", "電影", "电影", "diànyǐng", "movie"],
    ["w432", "43", "漢語", "汉语", "Hànyǔ", "Chinese language"],
    ["w433", "43", "下午", "下午", "xiàwǔ", "afternoon"],
    ["w434", "43", "歷史", "历史", "lìshǐ", "history"],
    ["w441", "44", "電話", "电话", "diànhuà", "phone"],
    ["w442", "44", "再見", "再见", "zàijiàn", "goodbye"],
    ["w443", "44", "現在", "现在", "xiànzài", "now"],
    ["w444", "44", "飯店", "饭店", "fàndiàn", "hotel"]
  ];
  var SYL = { ma: 'āáǎà', ba: 'āáǎà', shu: 'ūúǔù', tang: 'āáǎà', yi: 'īíǐì', qi: 'īíǐì', fei: 'ēéěè', hua: 'āáǎà', tong: 'ōóǒò', jie: 'ēéěè' };
  var TEST_SYL = { wu: 'ūúǔù', shi: 'īíǐì' };
  var TEST_ONE = ['wu2', 'wu3', 'shi1', 'shi2', 'shi4'];
  var byId = {}, practiceW = [], testW = [], practiceS = [];
  WORDS.forEach(function (w) { byId[w[0]] = w; (w[0].slice(-1) === '4' ? testW : practiceW).push(w[0]); });
  Object.keys(SYL).forEach(function (s) { [1, 2, 3, 4].forEach(function (t) { practiceS.push(s + t); }); });

  function mark(id) {
    var s = id.slice(0, -1), t = id.slice(-1) - 1, set = SYL[s] || TEST_SYL[s], base = { 'ā': 'a', 'ū': 'u', 'ī': 'i', 'ē': 'e', 'ō': 'o' }[set[0]];
    var i = s.lastIndexOf(base); return s.slice(0, i) + set[t] + s.slice(i + 1);
  }
  function name(o) { return o.length === 1 ? (EN ? 'Tone ' : '第 ') + o + (EN ? '' : ' 聲') : o[0] + ' + ' + o[1]; }

  /* 音高線 */
  var P = {
    1: function (x) { return 'M' + x + ' 10H' + (x + 38); },
    2: function (x) { return 'M' + x + ' 36Q' + (x + 20) + ' 32 ' + (x + 38) + ' 10'; },
    3: function (x) { return 'M' + x + ' 36Q' + (x + 16) + ' 45 ' + (x + 38) + ' 44'; },
    4: function (x) { return 'M' + x + ' 9Q' + (x + 22) + ' 16 ' + (x + 38) + ' 44'; }
  };
  function curve(o) {
    var d = o.length === 2 ? [P[o[0]](10), P[o[1]](62)] : [o === '3' ? 'M36 26Q48 56 74 22' : P[o](36)];
    return '<svg class="cv" viewBox="0 0 110 52" aria-hidden="true">' + d.map(function (p) { return '<path class="ln" d="' + p + '"/>'; }).join('') + '</svg>';
  }

  /* 四個選項＝前後兩個音各放一個容易混淆的聲調，組成 2×2。
     這樣每個選項的地位相同，不能從選項猜出答案。三聲＋三聲會變調，不出現 */
  var NEAR = { 1: ['4', '2'], 2: ['3', '1'], 3: ['2', '4'], 4: ['1', '3'] };
  function options(p, n) {
    if (p.length === 1) return ['1', '2', '3', '4'];
    var a = p[0], b = p[1], x = NEAR[a][n % 2], y = NEAR[b][(n >> 1) % 2];
    if ([a, x].indexOf('3') > -1) if ([b, y].indexOf('3') > -1) {
      if (b === '3') x = NEAR[a].filter(function (t) { return t !== '3'; })[0];
      else y = NEAR[b].filter(function (t) { return t !== '3'; })[0];
      if (a === '3') y = NEAR[b].filter(function (t) { return t !== '3'; })[0];
    }
    var A = [a, x].sort(), B = [b, y].sort();
    return [A[0] + B[0], A[0] + B[1], A[1] + B[0], A[1] + B[1]];
  }
  function item(id, n) { var p = byId[id] ? byId[id][1] : id.slice(-1); return { id: id, a: p, o: options(p, n), s: id }; }

  var TIPS = EN ? {
    '12': 'Tone 1 stays high and flat. Tone 2 starts lower and climbs.', '13': 'Tone 1 stays high. Tone 3 stays low.', '14': 'Tone 1 stays high and flat. Tone 4 starts high and drops.',
    '23': 'Tone 2 climbs. Tone 3 stays low.', '24': 'Tone 2 climbs. Tone 4 drops.', '34': 'Tone 3 starts low and stays low. Tone 4 starts high and drops.'
  } : {
    '12': '一聲又高又平，二聲從中間往上升。', '13': '一聲一直很高，三聲一直很低。', '14': '一聲又高又平，四聲從高處往下降。',
    '23': '二聲往上升，三聲壓在低處。', '24': '二聲往上升，四聲往下降。', '34': '三聲從頭到尾都低，四聲從高處往下降。'
  };
  function tip(a, b) { return TIPS[[a, b].sort().join('')]; }

  function feedback(it, chosen, ok) {
    var w = byId[it.id], html, rows, t = '', you = EN ? 'You chose' : '你選的', mine = EN ? 'This word' : '這個詞';
    html = w ? '<div class="word"><span class="m" lang="zh-Hant">' + w[2] + '</span><small>' + w[4] + (EN ? (w[2] === w[3] ? '' : ' · <span lang="zh-Hans">' + w[3] + '</span>') + '<br>' + w[5] : '') + '</small></div>'
      : '<div class="word"><span class="m">' + mark(it.id) + '</span></div>';
    rows = [{ s: it.s, name: name(it.a), cls: 'tone', html: curve(it.a) + '<span><b>' + name(it.a) + '</b><small>' + mine + '</small></span>' }];
    if (!ok) {
      var other, like;
      if (w) {
        other = practiceW.filter(function (x) { return byId[x][1] === chosen; }); other = other[Math.floor(Math.random() * other.length)];
        like = you + (EN ? ', like ' : '，例如') + '<span lang="zh-Hant">' + byId[other][2] + '</span>';
        var d0 = it.a[0] !== chosen[0], d1 = it.a[1] !== chosen[1];
        if (d0) if (d1) t = EN ? 'Both halves were different. Listen to the first half, then the second.' : '前後兩個字都不同。先聽第一個字，再聽第二個字。';
        if (!t) t = (d0 ? (EN ? 'Listen to the first half. ' : '注意第一個字。') : (EN ? 'Listen to the second half. ' : '注意第二個字。')) + tip(it.a[d0 ? 0 : 1], chosen[d0 ? 0 : 1]);
      } else { other = it.id.slice(0, -1) + chosen; like = you + (EN ? ', ' : '，') + mark(other); t = tip(it.a, chosen); if (it.a === '3' || chosen === '3') t += EN ? ' On its own, tone 3 may rise at the end.' : '單獨念的時候，三聲最後可能會往上揚。'; }
      rows.push({ s: other, name: name(chosen), cls: 'tone', html: curve(chosen) + '<span><b>' + name(chosen) + '</b><small>' + like + '</small></span>' });
    }
    return { title: ok ? (EN ? 'Yes, ' : '對，') + name(it.a) + (EN ? '.' : '。') : (EN ? 'It was ' : '答案是 ') + name(it.a) + (EN ? '.' : '。'), html: html, rows: rows, tip: t };
  }

  window.HY_EAR = {
    key: 'hy_tones_v1', prefix: 'mt_', guess: 25, sessions: 8, audio: '/mandarin-tones/audio/',
    url: 'https://games.knittinghiyori.com/mandarin-tones/' + (EN ? 'en/' : ''),
    order: practiceS.concat(practiceW), option: function (it, o) { return curve(o) + name(o); }, feedback: feedback,
    introArt: '<div style="display:flex;justify-content:space-between;margin:28px 0 16px" aria-hidden="true">' + ['1', '2', '3', '4'].map(function (t) { return '<span style="text-align:center;font-size:15px"><svg style="display:block;width:72px" viewBox="26 0 58 52"><path class="ln" d="' + (t === '3' ? 'M36 26Q48 56 74 22' : P[t](36)) + '"/></svg>' + t + '</span>'; }).join('') + '</div>',
    question: function (it) { return it.a.length === 1 ? (EN ? 'Which tone do you hear?' : '你聽到第幾聲？') : (EN ? 'Which tones do you hear?' : '你聽到哪兩個聲調？'); },
    sessionTitle: function (k) { return k < 3 ? (EN ? 'One syllable at a time' : '先練一個字') : (EN ? 'Two syllables together' : '兩個字一起聽'); },
    sessionNote: function (k) { return k < 3 ? (EN ? '20 single sounds. You see the answer after each one.' : '20 個單字，每題都馬上告訴你答案。') : (EN ? '20 real words. Words you miss come back more often.' : '20 個常用詞，常答錯的會更常出現。'); },
    test: function () { return HyEar.shuffle(testW.map(function (id, i) { return item(id, i); }).concat(TEST_ONE.map(function (id) { return item(id, 0); }))); },
    practice: function (k, tr) {
      var pool = (k < 3 ? practiceS : practiceW).slice(), out = [], id;
      while (out.length < 20) { id = tr.pick(pool); pool.splice(pool.indexOf(id), 1); out.push(item(id, Math.floor(Math.random() * 4))); }
      return out;
    },
    tricky: function (p, n) { return n < 2 ? '' : (EN ? 'Still tricky: ' : '還容易混淆：') + name(p[0]) + (EN ? ' and ' : ' 和 ') + name(p[1]); },
    text: EN ? {
      introH: 'Can you hear Mandarin tones?', introP: 'The same sound means different things when the pitch changes. Find out which tones you already hear.', introHow: '20 questions, about 3 minutes. No answers until the end.', startTest: 'Start the test', sound: 'Turn your sound on. Headphones help.',
      back: 'Welcome back', backAt: 'You stopped at question {i} of {n}.', cont: 'Continue', drop: 'Stop this round', check: 'Tone test', prac: 'Practice {k} of {n}', startPrac: 'Start practice {k}', extra: 'New voice',
      play: 'Play', loading: 'Loading the sound', again: 'Tap to hear it again', tap: 'Tap to listen', failed: 'The sound did not load.', retry: 'Try again', next: 'Next', finish: 'See how it went',
      preH: 'You heard {c} of {n}.', guess: 'Guessing gets about 25%.', preP: 'Now practice 8 times, then take the test again. The test words never show up in practice, so you will know if your ears really changed.', preHigh: 'You already hear these well. Practice may not change much.',
      first: 'Your first test: {p}%', already: 'You already practiced today. Tomorrow is a good time for the next one.', pracDone: 'Practice {k} is done.', got: 'You heard {c} of {n}.', rest: 'Come back tomorrow for the next one. Your progress is saved in this browser.', stopDay: 'Done for today', more: 'Keep going now',
      finalH: 'Time to test your ears again', finalP: 'You finished all 8 practices. Take the test again to see what changed.', retest: 'Take the test again', seeRes: 'See my result',
      up: 'After {k} practices, you hear more tones correctly.', same: 'After {k} practices, your score is about the same.', down: 'After {k} practices, your score is a little lower.', before: 'Before', now: 'Now', line: 'Dotted line: guessing, about 25%', fresh: 'The words in this test never came up in practice.', caution: 'One or two questions can change by luck, and taking a test twice can raise a score a little.', extraGot: '', tryExtra: '',
      share: 'Send this test to a friend', shareText: 'I heard {p}% of the Mandarin tones in this test. How many can you hear?', copied: 'Copied', copyThis: 'Copy this:', voteQ: 'Would you also like to practice saying these?', yes: 'Yes, I would', no: 'No, listening is enough', thanks: 'Thank you. This helps decide what comes next.', reset: 'Start over', resetSure: 'Tap again to erase your progress'
    } : {
      introH: '你聽得出四個聲調嗎？', introP: '同一個音，高低不同，意思就不同。測測看哪些聲調你已經聽得出來。', introHow: '20 題，約 3 分鐘，做完才看結果。', startTest: '開始測驗', sound: '請打開聲音，戴耳機更清楚。',
      back: '歡迎回來', backAt: '上次停在第 {i} 題，共 {n} 題。', cont: '繼續', drop: '不做這一輪了', check: '聲調測驗', prac: '第 {k} 次練習，共 {n} 次', startPrac: '開始第 {k} 次練習', extra: '新的聲音',
      play: '播放', loading: '聲音載入中', again: '點一下再聽一次', tap: '點一下開始聽', failed: '聲音沒有載入成功。', retry: '重試', next: '下一題', finish: '看這次的結果',
      preH: '{n} 題聽對 {c} 題', guess: '亂猜大約是 25%。', preP: '接著練習 8 次，再測一次。測驗的詞不會在練習出現，這樣才知道耳朵是不是真的進步了。', preHigh: '你已經聽得很準了，練習的幫助可能不大。',
      first: '第一次測驗：{p}%', already: '今天練過了，下一次建議明天再練。', pracDone: '第 {k} 次練習完成', got: '{n} 題聽對 {c} 題。', rest: '明天再來練下一次。進度存在這個瀏覽器裡。', stopDay: '今天先到這裡', more: '現在繼續練',
      finalH: '再測一次耳朵', finalP: '8 次練習都完成了，再測一次，看看有什麼不同。', retest: '再測一次', seeRes: '看我的結果',
      up: '練習 {k} 次後，你聽對的變多了', same: '練習 {k} 次後，分數差不多', down: '練習 {k} 次後，分數低了一點', before: '練習前', now: '現在', line: '虛線是亂猜的分數，約 25%', fresh: '這次測驗的詞，練習時都沒有出現過。', caution: '差一兩題可能只是運氣，重考一次分數也可能稍微變高。', extraGot: '', tryExtra: '',
      share: '傳給正在學中文的朋友', shareText: '這個中文聲調測驗我聽對 {p}%，你能聽對幾題？', copied: '已複製', copyThis: '請複製：', voteQ: '你也想練習自己說嗎？', yes: '想', no: '只練聽就好', thanks: '謝謝，這會幫助我們決定接下來做什麼。', reset: '全部重來', resetSure: '再點一次，清除所有進度'
    }
  };
})();
