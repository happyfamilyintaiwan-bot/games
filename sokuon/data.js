/* 日語促音：題目、音檔、文案。流程在 /lib/hy-ear/hy-ear.js。整份不含「和號」字元
   音檔：編號-s（沒有促音）或 g（有促音）-w（單字）或 c（句子）-聲音.mp3 */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  /* 編號、沒有促音（假名、漢字、英文、中文）、有促音（同） */
  var PAIRS = [
    ['1', 'まて', '待て', 'wait!', '等一下（命令）', 'まって', '待って', 'please wait', '等一下'],
    ['2', 'いて', '居て', 'be, stay', '待著', 'いって', '行って', 'go', '去'],
    ['3', 'かこ', '過去', 'the past', '過去', 'かっこ', '括弧', 'brackets', '括號'],
    ['4', 'かき', '柿', 'persimmon', '柿子', 'かっき', '活気', 'liveliness', '活力'],
    ['5', 'いか', '以下', 'below', '以下', 'いっか', '一家', 'a family', '一家人'],
    ['6', 'はけん', '派遣', 'dispatch', '派遣', 'はっけん', '発見', 'discovery', '發現'],
    ['7', 'ぶし', '武士', 'samurai', '武士', 'ぶっし', '物資', 'supplies', '物資'],
    ['8', 'しそう', '思想', 'thought', '思想', 'しっそう', '失踪', 'disappearance', '失蹤'],
    ['9', 'いせい', '異性', 'the opposite sex', '異性', 'いっせい', '一斉', 'all at once', '一齊'],
    ['10', 'しこう', '思考', 'thinking', '思考', 'しっこう', '執行', 'carrying out', '執行'],
    ['11', 'はかく', '破格', 'exceptional', '破格', 'はっかく', '発覚', 'coming to light', '被發現'],
    ['12', 'はさん', '破産', 'bankruptcy', '破產', 'はっさん', '発散', 'letting off', '發散'],
    ['13', 'いたん', '異端', 'heresy', '異端', 'いったん', '一旦', 'for now', '暫且'],
    ['14', 'じかん', '時間', 'time', '時間', 'じっかん', '実感', 'real feeling', '真實感受'],
    ['15', 'きた', '北', 'north', '北邊', 'きった', '切った', 'cut (past)', '切了'],
    ['16', 'まと', '的', 'target', '靶子', 'マット', '', 'mat', '墊子'],
    ['17', 'さき', '先', 'ahead', '前面', 'さっき', '', 'a moment ago', '剛才'],
    ['18', 'あさり', '浅蜊', 'clam', '蛤蜊', 'あっさり', '', 'light, simple', '清淡'],
    ['19', 'きて', '来て', 'come', '來', 'きって', '切手', 'stamp', '郵票'],
    ['20', 'かた', '肩', 'shoulder', '肩膀', 'かった', '買った', 'bought', '買了'],
    ['21', 'ぶか', '部下', 'staff member', '部下', 'ぶっか', '物価', 'prices', '物價'],
    ['22', 'せけん', '世間', 'the world, society', '世間', 'せっけん', '石鹸', 'soap', '肥皂'],
    ['23', 'スパイ', '', 'spy', '間諜', 'すっぱい', '酸っぱい', 'sour', '酸的'],
    ['24', 'みつ', '蜜', 'nectar', '蜜', 'みっつ', '三つ', 'three things', '三個'],
    ['25', 'さし', '差し', 'face to face', '兩人面對面', 'さっし', '冊子', 'booklet', '小冊子'],
    ['26', 'しけい', '死刑', 'death penalty', '死刑', 'しっけい', '失敬', 'rudeness', '失禮'],
    ['t1', 'かさい', '火災', 'fire', '火災', 'かっさい', '喝采', 'applause', '喝采'],
    ['t2', 'ひし', '菱', 'water chestnut', '菱角', 'ひっし', '必死', 'desperate', '拚命'],
    ['t3', 'きこう', '気候', 'climate', '氣候', 'きっこう', '拮抗', 'evenly matched', '不相上下'],
    ['t4', 'ほそく', '補足', 'a note to add', '補充', 'ほっそく', '発足', 'launch', '成立'],
    ['t5', 'いさい', '異彩', 'standing out', '異彩', 'いっさい', '一切', 'everything', '一切'],
    ['t6', 'じけん', '事件', 'incident', '事件', 'じっけん', '実験', 'experiment', '實驗'],
    ['t7', 'まち', '町', 'town', '城鎮', 'マッチ', '', 'match', '火柴'],
    ['t8', 'まくら', '枕', 'pillow', '枕頭', 'まっくら', '真っ暗', 'pitch dark', '一片漆黑']
  ];
  var byNo = {}, train = [], VOICE = ['f1', 'f6', 'm1'];
  PAIRS.forEach(function (p) { byNo[p[0]] = p; if (p[0][0] !== 't') train.push(p[0] + 's', p[0] + 'g'); });

  /* 假名轉羅馬拼音（只處理字表用到的音） */
  var R = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', は: 'ha', ひ: 'hi', ほ: 'ho', ま: 'ma', み: 'mi', ら: 'ra', り: 'ri', ん: 'n', ぶ: 'bu', ぱ: 'pa', じ: 'ji' };
  function romaji(k) {
    var out = '', dbl = false;
    k.split('').forEach(function (c) {
      var n = c.charCodeAt(0); if (n > 12448) if (n < 12535) c = String.fromCharCode(n - 96);
      if (c === 'っ') { dbl = true; return; }
      var r = R[c] || c; if (dbl) { r = (r.slice(0, 2) === 'ch' ? 't' : r[0]) + r; dbl = false; }
      out += r;
    });
    return out;
  }
  function no(id) { return id.slice(0, -1); }
  function side(id) { return id.slice(-1); }
  function word(n, s) { var p = byNo[n], i = s === 's' ? 1 : 5; return { kana: p[i], kanji: p[i + 1], en: p[i + 2], zh: p[i + 3] }; }
  function item(id, voice, sentence) { return { id: id, a: side(id), o: ['s', 'g'], s: no(id) + '-' + side(id) + '-' + (sentence ? 'c' : 'w') + '-' + voice }; }
  function grid(k) { return '<span class="g m" lang="ja" aria-hidden="true">' + k.split('').map(function (c) { return '<i' + (/[っッ]/.test(c) ? ' class="q"' : '') + '>' + c + '</i>'; }).join('') + '</span>'; }
  function tests(voices) {
    var out = [];
    ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'].forEach(function (n, i) { ['s', 'g'].forEach(function (x) { out.push(item(n + x, voices[i % voices.length])); }); });
    return out;
  }
  /* 同一組的兩個字不要連著出，不然可以直接比較 */
  function spread(a) {
    for (var t = 0; t < 200; t++) {
      a = HyEar.shuffle(a);
      if (a.every(function (x, i) { return !i || no(x.id) !== no(a[i - 1].id); })) break;
    }
    return a;
  }

  function feedback(it, chosen, ok) {
    var n = no(it.id), w = word(n, it.a), other = it.a === 's' ? 'g' : 's';
    var rows = [it.a, other].map(function (x) {
      var v = word(n, x), beats = v.kana.length;
      var who = x === it.a ? (EN ? 'This one' : '這一題') : (ok ? (EN ? 'Compare' : '比較看看') : (EN ? 'You chose' : '你選的'));
      return { s: it.s.replace(n + '-' + it.a, n + '-' + x), name: v.kana, html: '<span>' + grid(v.kana) + '<b><span lang="ja">' + v.kana + (v.kanji ? ' ' + v.kanji : '') + '</span></b><small>' + (EN ? romaji(v.kana) + ', ' + v.en + '<br>' + beats + ' beats · ' : v.zh + '<br>' + beats + ' 拍・') + who + '</small></span>' };
    });
    var long = it.a === 'g';
    return {
      title: (ok ? (EN ? 'Yes, ' : '對，') : (EN ? 'It was ' : '答案是')) + '<span lang="ja">' + w.kana + '</span>' + (EN ? '.' : '。'), html: '', rows: rows,
      tip: ok ? '' : (long ? (EN ? 'The small っ takes one full beat. The sound waits, then goes on.' : '小小的「っ」也占一拍，聲音會停一下再繼續。') : (EN ? 'There was no wait here. The next sound comes right away.' : '這題中間沒有停，下一個音馬上就來。'))
    };
  }

  window.HY_EAR = {
    key: 'hy_sokuon_v1', prefix: 'sk_', guess: 50, sessions: 5, audio: '/sokuon/audio/',
    url: 'https://games.knittinghiyori.com/sokuon/' + (EN ? 'en/' : ''),
    order: train, feedback: feedback,
    option: function (it, o) { var k = word(no(it.id), o).kana; return '<span class="kana m" lang="ja">' + k + '</span>' + (EN ? romaji(k) : (o === 's' ? '沒有促音' : '有促音')); },
    introArt: '<div style="margin:26px 0 12px;display:flex;gap:26px;flex-wrap:wrap">' + grid('きて') + grid('きって') + '</div>',
    question: function (it) { return it.s.indexOf('-c-') > -1 ? (EN ? 'Which word is in the sentence?' : '句子裡是哪個詞？') : (EN ? 'Which word do you hear?' : '你聽到哪個詞？'); },
    sessionTitle: function (k) { return k === 1 ? (EN ? 'One voice' : '先聽一個人的聲音') : k === 2 ? (EN ? 'Three voices' : '三個人的聲音') : (EN ? 'Words inside a sentence' : '放進句子裡聽'); },
    sessionNote: function (k) { return k < 3 ? (EN ? '30 words. You see the answer after each one.' : '30 個詞，每題都馬上告訴你答案。') : (EN ? '30 questions. Half of them say “＿と言いました”, which means “I said ＿”.' : '30 題，其中一半會說「＿と言いました」，意思是「說了＿」。'); },
    test: function () { return spread(tests(VOICE).concat([item('t1s', 'm1'), item('t3g', 'f1'), item('t5s', 'f1'), item('t7g', 'm1')])); },
    extra: function () { return spread(tests(['m3'])); },
    practice: function (k, tr) {
      var pool = train.slice(), out = [], id, v;
      while (out.length < 30) {
        id = tr.pick(pool); pool.splice(pool.indexOf(id), 1);
        v = k === 1 ? 'f1' : VOICE[Math.floor(Math.random() * 3)];
        out.push(item(id, v, k > 2 ? out.length % 2 === 1 : false));
      }
      return out;
    },
    tricky: function (p, n, miss) {
      var g = miss.filter(function (x) { return x[0] === 'g'; }).length, s = miss.length - g;
      if (miss.length < 3) return '';
      if (g > s * 2) return EN ? 'You often miss the wait. When っ is there, the sound stops for one beat.' : '你比較常漏聽停頓。有「っ」的時候，聲音會停一拍。';
      if (s > g * 2) return EN ? 'You often hear a wait that is not there.' : '沒有停頓的詞，你比較常聽成有停頓。';
      return '';
    },
    text: EN ? {
      introH: 'Can you hear the small っ?', introP: '<span lang="ja">きて</span> means “come”. <span lang="ja">きって</span> means “stamp”. The only difference is a short wait in the middle.', introHow: '20 questions, about 3 minutes. No answers until the end.', startTest: 'Start the test', sound: 'Turn your sound on. Headphones help. The voices are AI voices.',
      back: 'Welcome back', backAt: 'You stopped at question {i} of {n}.', cont: 'Continue', drop: 'Stop this round', check: 'Small っ test', prac: 'Practice {k} of {n}', startPrac: 'Start practice {k}', extra: 'New voice',
      play: 'Play', loading: 'Loading the sound', again: 'Tap to hear it again', tap: 'Tap to listen', failed: 'The sound did not load.', retry: 'Try again', next: 'Next', finish: 'See how it went',
      preH: 'You heard {c} of {n}.', guess: 'Guessing gets about 50%.', preP: 'Now practice once a day for 5 days, then take the test again. The test words never show up in practice, so you will know if your ears really changed.', preHigh: 'You already hear this well. Practice may not change much.',
      first: 'Your first test: {p}%', already: 'You already practiced today. Tomorrow is a good time for the next one.', pracDone: 'Practice {k} is done.', got: 'You heard {c} of {n}.', rest: 'Come back tomorrow. In one study, learners made little progress during the first training session but did much better the next day. Your progress is saved in this browser.', stopDay: 'Done for today', more: 'Keep going now',
      finalH: 'Time to test your ears again', finalP: 'You finished all 5 practices. Take the test again to see what changed.', retest: 'Take the test again', seeRes: 'See my result',
      up: 'After {k} practices, you hear the small っ better.', same: 'After {k} practices, your score is about the same.', down: 'After {k} practices, your score is a little lower.', before: 'Before', now: 'Now', line: 'Dotted line: guessing, about 50%', fresh: 'The words in this test never came up in practice.', caution: 'One or two questions can change by luck, and taking a test twice can raise a score a little.', extraGot: 'With a voice you never practiced with: {c} of {n}', tryExtra: 'Try a voice you never heard',
      share: 'Send this test to a friend', shareText: 'I heard {p}% in this Japanese small っ test. How many can you hear?', copied: 'Copied', copyThis: 'Copy this:', voteQ: 'Would you also like to practice saying these?', yes: 'Yes, I would', no: 'No, listening is enough', thanks: 'Thank you. This helps decide what comes next.', reset: 'Start over', resetSure: 'Tap again to erase your progress'
    } : {
      introH: '你聽得出小小的「っ」嗎？', introP: '「きて」是「來」，「きって」是「郵票」，差別只在中間停了一下。', introHow: '20 題，約 3 分鐘，做完才看結果。', startTest: '開始測驗', sound: '請打開聲音，戴耳機更清楚。聲音是 AI 語音。',
      back: '歡迎回來', backAt: '上次停在第 {i} 題，共 {n} 題。', cont: '繼續', drop: '不做這一輪了', check: '促音測驗', prac: '第 {k} 次練習，共 {n} 次', startPrac: '開始第 {k} 次練習', extra: '新的聲音',
      play: '播放', loading: '聲音載入中', again: '點一下再聽一次', tap: '點一下開始聽', failed: '聲音沒有載入成功。', retry: '重試', next: '下一題', finish: '看這次的結果',
      preH: '{n} 題聽對 {c} 題', guess: '亂猜大約是 50%。', preP: '接著每天練習 1 次，練 5 天，再測一次。測驗的詞不會在練習出現，這樣才知道耳朵是不是真的進步了。', preHigh: '你已經聽得很準了，練習的幫助可能不大。',
      first: '第一次測驗：{p}%', already: '今天練過了，下一次建議明天再練。', pracDone: '第 {k} 次練習完成', got: '{n} 題聽對 {c} 題。', rest: '明天再來。有研究發現，學習者第一次訓練時幾乎沒學會，隔天卻進步很多。進度存在這個瀏覽器裡。', stopDay: '今天先到這裡', more: '現在繼續練',
      finalH: '再測一次耳朵', finalP: '5 次練習都完成了，再測一次，看看有什麼不同。', retest: '再測一次', seeRes: '看我的結果',
      up: '練習 {k} 次後，你更聽得出促音了', same: '練習 {k} 次後，分數差不多', down: '練習 {k} 次後，分數低了一點', before: '練習前', now: '現在', line: '虛線是亂猜的分數，約 50%', fresh: '這次測驗的詞，練習時都沒有出現過。', caution: '差一兩題可能只是運氣，重考一次分數也可能稍微變高。', extraGot: '換成沒練過的聲音：{n} 題聽對 {c} 題', tryExtra: '換一個沒聽過的聲音試試',
      share: '傳給正在學日文的朋友', shareText: '這個日文促音測驗我聽對 {p}%，你能聽對幾題？', copied: '已複製', copyThis: '請複製：', voteQ: '你也想練習自己說嗎？', yes: '想', no: '只練聽就好', thanks: '謝謝，這會幫助我們決定接下來做什麼。', reset: '全部重來', resetSure: '再點一次，清除所有進度'
    }
  };
})();
