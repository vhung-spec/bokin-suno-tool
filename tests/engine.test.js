// Tests for the Lời Đồng Âm engine. Run: node --test tests/engine.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Respell = require(path.join(__dirname, '..', 'loi-dong-am', 'engine.js'));

const SONGS = {
  amazing: `[Verse 1]
Amazing grace, how sweet the sound
That saved a wretch like me
I once was lost, but now am found
Was blind, but now I see

[Verse 2]
'Twas grace that taught my heart to fear
And grace my fears relieved
How precious did that grace appear
The hour I first believed`,
  silent: `[Verse]
Silent night, holy night
All is calm, all is bright
Round yon Virgin, mother and child
Holy infant so tender and mild
Sleep in heavenly peace
Sleep in heavenly peace`,
  susanna: `[Verse]
I come from Alabama with my banjo on my knee
I'm going to Louisiana, my true love for to see
It rained all night the day I left, the weather it was dry
The sun so hot I froze to death, Susanna, don't you cry`,
};

const run = (text, { method = 'respell', level = 'medium', homophones = true, seed = 0, custom = '', lang = 'auto', accent = '' } = {}) => {
  const lines = Respell.analyse(text, { method, homophones, custom: Respell.parseCustom(custom), lang, accent });
  Respell.plan(lines, level, seed);
  return { lines, text: Respell.toText(lines), stats: Respell.stats(lines) };
};

// Every spelling a word can get, with homophones on.
const spellings = word => Respell.analyse(word, { homophones: true, custom: new Map() })[0].parts[0].alts.map(a => a.text);

test('respells common words so they still sound the same', () => {
  const expected = {
    night: 'nite', grace: 'grayce', love: 'luv', heart: 'hart', enough: 'enuff', through: 'thru', world: 'wurld',
    phone: 'foan', nation: 'nayshun', action: 'akshun', find: 'fined', knife: 'nyfe', field: 'feeld',
    home: 'hoam', time: 'tyme', rule: 'rool', happy: 'happie', lonely: 'lonelee', dreams: 'dreemz', sun: 'sunn',
    calling: 'kawling', summer: 'summur', "summer's": "summur's", jingle: 'jinggle', would: 'wood', cool: 'kool',
  };
  for (const [word, spelling] of Object.entries(expected)) {
    assert.ok(spellings(word).includes(spelling), `${word} should offer ${spelling}, got ${spellings(word)}`);
  }
});

test('never offers a spelling that is sung differently', () => {
  // Each of these was produced by an earlier version of the rules.
  const wrong = {
    know: 'now', knows: 'nowz', known: 'nown', knowing: 'nowing', age: 'ayg', page: 'payg', died: 'deed',
    tried: 'treed', lies: 'lees', view: 'veew', client: 'kleent', lives: 'lyves', gives: 'gyves', stated: 'staytd',
    naked: 'naykd', whom: 'whomm', of: 'off', cover: 'kover', couple: 'kouple', cousin: 'kousin', danger: 'dangur',
    cancer: 'kancur', passenger: 'passengur', colonel: 'kolonel', entry: 'entree', comes: 'koamz', ones: 'oanz',
    coming: 'koming', writing: 'riting', stephen: 'stefen', deny: 'denee', apply: 'applee', body: 'bodee',
    city: 'citee', again: 'agayn', said: 'sayd', give: 'gyve', have: 'hayv', none: 'noan', shall: 'shawl',
    // extra letters espeak-ng reads differently
    sing: 'singg', thing: 'thingg', bells: 'bellss', good: 'goodd', her: 'herr', after: 'afterr', loved: 'lovedd',
    tonight: 'tonightt', been: 'beenn', and: 'anndd', fields: 'feeldzz',
    // found by the review of 2026-12-04 (espeak-ng reads them otherwise)
    sound: 'sownd', out: 'owt', about: 'abowt', our: 'owr', find: 'fynd', kind: 'kynd', child: 'chyld', wild: 'wyld',
    would: 'wud', again: 'agen', jingle: 'jingel', cook: 'kook', cookie: 'kookie', whole: 'whoal', phase: 'fase',
    pal: 'pall', gal: 'gall', than: 'thann', tomb: 'tombb', womb: 'wombb', limb: 'limbb', numb: 'numbb', comb: 'combb',
  };
  for (const [word, bad] of Object.entries(wrong)) {
    assert.ok(!spellings(word).includes(bad), `${word} must not become ${bad}`);
  }
});

test('keeps tags, punctuation, line breaks and capitals', () => {
  const { text } = run(SONGS.amazing, { level: 'strong' });
  const src = SONGS.amazing.split('\n');
  const out = text.split('\n');
  assert.equal(out.length, src.length);
  assert.equal(out[0], '[Verse 1]');
  assert.equal(out[6], '[Verse 2]');
  out.forEach((line, i) => assert.equal(line.replace(/[A-Za-z']/g, ''), src[i].replace(/[A-Za-z']/g, ''), `line ${i}`));
  assert.match(text, /^Amayzing grayce/m);
  assert.equal(run('SILENT NIGHT', { level: 'strong', homophones: false }).text, 'SYLENT NITE');
});

test('a stronger level changes at least as many words', () => {
  for (const [name, song] of Object.entries(SONGS)) {
    const light = run(song, { level: 'light' }).stats.changed;
    const medium = run(song, { level: 'medium' }).stats.changed;
    const strong = run(song, { level: 'strong' }).stats.changed;
    assert.ok(light <= medium && medium <= strong, `${name}: ${light} ${medium} ${strong}`);
  }
});

test('medium leaves at most two original words in a row when it can', () => {
  for (const name of ['amazing', 'silent']) {
    const { stats } = run(SONGS[name], { level: 'medium' });
    assert.ok(stats.longest <= 2, `${name}: ${stats.longest} words in a row: ${stats.longestWords.join(' ')}`);
  }
});

test('homophones can be turned off', () => {
  const on = run(SONGS.silent, { level: 'strong', homophones: true }).text;
  const off = run(SONGS.silent, { level: 'strong', homophones: false }).text;
  assert.match(on, /knight/);
  assert.doesNotMatch(off, /knight|wholly|piece/);
});

test('another seed gives another version', () => {
  const versions = Object.values(SONGS).map(song => [run(song, { seed: 0 }).text, run(song, { seed: 1 }).text]);
  assert.ok(versions.some(([a, b]) => a !== b));
});

test('the personal list wins, and "word = word" keeps a word', () => {
  const custom = 'lord = lawrd\ngrace = grace\n';
  const { text } = run('Lord, your grace', { level: 'light', custom });
  assert.match(text, /^Lawrd,/);
  assert.match(run('grace grace grace grace grace', { level: 'strong', custom }).text, /^grace grace grace grace grace$/);
  assert.equal(Respell.parseCustom('Night -> Nite\nbad line\nheart: hart').get('night'), 'nite');
  assert.equal(Respell.parseCustom('heart: hart').get('heart'), 'hart');
  assert.equal(Respell.parseCustom('night => nite').get('night'), 'nite');
  assert.equal(run('silent night', { level: 'light', custom: 'Night -> Nite' }).text, 'silent nite');
  // the word's own forms follow it
  assert.equal(run("night night's", { level: 'strong', custom: 'night = night' }).text, "night night's");
  assert.equal(run("summer's", { level: 'strong', custom: 'summer = summa' }).text, "summa's");
  assert.equal(run("don't", { level: 'strong', custom: 'don\'t = don’t' }).text, "don't");
});

test('copes with empty text and odd characters', () => {
  assert.equal(run('').text, '');
  assert.equal(run('\n\n').text, '\n\n');
  const odd = 'Don’t <b>cry</b> & 123 — “sing”';
  assert.equal(run(odd, { level: 'strong' }).text.replace(/[A-Za-z’]/g, ''), odd.replace(/[A-Za-z’]/g, ''));
});

const JINGLE = `[Verse 1]
Dashing through the snow
In a one-horse open sleigh
O'er the fields we go
Laughing all the way

Bells on bob tails ring
Making spirits bright
What fun it is to ride and sing
A sleighing song tonight!

[Chorus]
Jingle bells, jingle bells
Jingle all the way!
Oh, what fun it is to ride
In a one-horse open sleigh!`;

test('"space" splits syllables like the owner\'s example', () => {
  const { text } = run(JINGLE, { method: 'space', level: 'strong' });
  assert.equal(text, `[Verse 1]
Dash ing through the snow
In a one horse o pen sleigh
O'er the fields we go
Laugh ing all the way

Bells on bob tails ring
Mak ing spir its bright
What fun it is to ride and sing
A sleigh ing song to night!

[Chorus]
Jin gle bells, jin gle bells
Jin gle all the way!
Oh, what fun it is to ride
In a one horse o pen sleigh!`);
});

test('syllables are split where they are sung', () => {
  const expected = {
    open: 'o pen', tonight: 'to night', silent: 'si lent', holy: 'ho ly', amazing: 'a maz ing', jingle: 'jin gle',
    heavenly: 'heav en ly', mother: 'moth er', children: 'chil dren', table: 'ta ble',
    places: 'pla ces', wanted: 'want ed', beyond: 'be yond', christmas: 'christ mas', shepherds: 'shep herds',
  };
  for (const [word, split] of Object.entries(expected)) assert.equal(Respell.syllables(word).join(' '), split, word);
  for (const word of 'snow sing through sleigh fire hour makes loved eyes queen strength rhythm the'.split(' ')) {
    assert.deepEqual(Respell.syllables(word), [word], `${word} is one syllable`);
  }
  // the review of 2026-12-04: a w or y stays with its vowel, a silent ending with the piece before it, -le with its
  // consonant; where espeak-ng hears a short stressed vowel the cut comes after the consonant, or there is none
  const more = {
    crayon: 'cray on', jewel: 'jew el', loyal: 'loy al', knowing: 'know ing', drive: 'drive', tongue: 'tongue',
    league: 'league', able: 'a ble', ever: 'ev er', never: 'nev er', women: 'wom en', river: 'riv er',
    very: 'very', many: 'many', every: 'every', body: 'body', city: 'city', study: 'study', precious: 'precious',
  };
  for (const [word, split] of Object.entries(more)) assert.equal(Respell.syllables(word).join(' '), split, word);
  const words = Object.values(SONGS).join(' ').concat(' ', JINGLE).toLowerCase().match(/[a-z]+/g);
  for (const word of new Set(words.filter(w => /[aeiouy]/.test(w)))) {
    const pieces = Respell.syllables(word);
    assert.equal(pieces.join(''), word);
    pieces.forEach(p => assert.match(p, /[aeiouy]/, `${word}: every piece has a vowel (${pieces.join(' ')})`));
  }
});

test('"space" only adds spaces, "both" mixes the two', () => {
  const space = run(SONGS.amazing, { method: 'space', level: 'strong' }).text;
  assert.equal(space.replace(/ /g, ''), SONGS.amazing.replace(/ /g, ''));
  assert.match(run("the summer's gone", { method: 'space', level: 'strong' }).text, /sum mer's/);
  const both = run(JINGLE, { method: 'both', level: 'strong' }).text;
  assert.match(both, /Dash ing/);
  assert.match(both, /Laffing/);
  assert.match(run('one-horse', { method: 'respell', level: 'light' }).text, /-/);
});

test('"Rất mạnh" changes nearly every word, the small ones too', () => {
  for (const [name, song] of Object.entries({ ...SONGS, jingle: JINGLE })) {
    const strong = run(song, { level: 'strong' }).stats;
    const max = run(song, { level: 'max' }).stats;
    assert.ok(max.changed >= strong.changed, `${name}: ${strong.changed} -> ${max.changed}`);
    assert.ok(max.changed >= max.total * 0.9, `${name}: only ${max.changed}/${max.total}`);
  }
  // the small words only change at "Rất mạnh"
  assert.match(run('the snow', { level: 'strong' }).text, /^the /);
  assert.match(run('the snow', { level: 'max' }).text, /^thuh /);
  // "space" at "Rất mạnh" also respells the one-syllable words it cannot split
  const space = run('Dashing through the snow', { method: 'space', level: 'max' }).text;
  assert.match(space, /^Dash ing /);
  assert.notEqual(space, 'Dash ing through the snow');
});

test('two ways on one word: split where the word is sung, and respelled', () => {
  assert.equal(Respell.stacked('tonight', 'tonite'), 'to nite');
  // a piece that would read differently is refused (gel is soft, gle is hard)
  assert.equal(Respell.stacked('jingle', 'jingel'), null);
  const alts = Respell.analyse('tonight', { method: 'both', homophones: true, custom: new Map() })[0].parts[0].alts;
  assert.ok(alts.some(a => a.kind === 'stack' && a.text === 'to nite'));
  assert.match(run('tonight', { method: 'both', level: 'max' }).text, /^to nite$/);
});

// Every spelling a Vietnamese syllable can get with a given accent; spelled: other than an extra letter.
const vietAlts = (word, accent = '') =>
  Respell.analyse(word, { lang: 'vi', accent, homophones: true, custom: new Map() })[0].parts[0].alts;
const viet = (word, accent) => vietAlts(word, accent).map(a => a.text);
const spelled = (word, accent) => vietAlts(word, accent).filter(a => !/^vn-(extra|long)/.test(a.kind)).map(a => a.text);

test('Vietnamese words are respelled only in ways every accent reads the same', () => {
  const expected = {
    giờ: 'dờ', dài: 'giài', lý: 'lí', kỳ: 'kì', con: 'kon', ngày: 'nghày', hòa: 'hoà', thủy: 'thuỷ', giếng: 'diếng',
    yêu: 'iêu', phải: 'fải', gì: 'dì', quý: 'quí',
  };
  for (const [word, spelling] of Object.entries(expected)) {
    assert.ok(viet(word).includes(spelling), `${word} should offer ${spelling}, got ${viet(word)}`);
  }
  // s/x, tr/ch, r/d, v/d and hỏi/ngã only sound alike in one accent
  for (const word of ['dịu', 'vì', 'sông', 'xa', 'trời', 'chồng', 'rồi', 'về', 'nghĩ', 'mẹ', 'nước']) {
    assert.deepEqual(spelled(word), [], `${word} has no spelling every accent reads the same: ${spelled(word)}`);
  }
  // never a spelling that is not read the same
  for (const [word, bad] of Object.entries({ gì: 'dỳ', vì: 'vỳ', giếng: 'giiếng', củ: 'cũ' })) {
    assert.ok(!viet(word).includes(bad), `${word} must not become ${bad}`);
  }
});

test('a chosen accent adds the sounds it merges', () => {
  const bac = { sông: 'xông', xa: 'sa', trời: 'chời', chồng: 'trồng', rồi: 'dồi', dịu: 'rịu' };
  for (const [word, spelling] of Object.entries(bac)) assert.ok(viet(word, 'bac').includes(spelling), `Bắc: ${word}`);
  const nam = { vì: 'dì', về: 'dề', dịu: 'vịu', nghĩ: 'nghỉ', củ: 'cũ' };
  for (const [word, spelling] of Object.entries(nam)) assert.ok(viet(word, 'nam').includes(spelling), `Nam: ${word}`);
  assert.ok(!viet('sông', 'nam').includes('xông'));
  assert.ok(!viet('vì', 'bac').includes('dì'));
  const song = 'Công cha như núi Thái Sơn\nNghĩa mẹ như nước trong nguồn chảy ra\nMột lòng thờ mẹ kính cha\nCho tròn chữ hiếu mới là đạo con';
  const plain = run(song, { level: 'strong' }).stats.changed;
  const north = run(song, { level: 'strong', accent: 'bac' }).stats.changed;
  assert.ok(north > plain, `${plain} -> ${north}`);
});

test('Vietnamese lyrics are found, English words among them stay English', () => {
  assert.equal(Respell.language('Công cha như núi Thái Sơn'), 'vi');
  assert.equal(Respell.language('Silent night, holy night'), 'en');
  const lines = Respell.analyse('Giờ này em ở đâu, baby oh my love', { homophones: true, custom: new Map() });
  const langs = Object.fromEntries(lines[0].parts.filter(p => p.w).map(p => [p.w, p.lang]));
  assert.deepEqual(langs, { Giờ: 'vi', này: 'vi', em: 'vi', ở: 'vi', đâu: 'vi', baby: 'en', oh: 'en', my: 'en', love: 'en' });
  // "con" stays a Vietnamese word even with no tone mark; "love" is respelled as English
  const mixed = run('Con yêu mẹ, my love', { level: 'strong' }).text;
  assert.match(mixed, /^Kon iêu mẹ, \S+ luv$/);
  assert.doesNotMatch(mixed, /\bmi\b/);
  // sing, king: -ng after i is not Vietnamese spelling
  assert.equal(Respell.analyse('Anh nhớ em lắm, sing for me', { custom: new Map() })[0].parts.find(p => p.w === 'sing').lang, 'en');
});

test('Vietnamese keeps tags, punctuation, line breaks and capitals', () => {
  const song = '[Verse]\nGiờ này em ở đâu?\nGIỜ NÀY, CON ĐÃ VỀ!';
  const { text } = run(song, { level: 'strong' });
  assert.equal(text, '[Verse]\nDờ này emm ở đâu?\nDỜ NÀY, KON ĐÃ VỀ!');
  // a word with no change below "Rất mạnh" and an unknown word are kept as they are
  assert.equal(run('mẹ ơi, hmm', { level: 'strong', homophones: false }).text, 'mẹ ơi, hmm');
});

test('knows Vietnamese spelling from English words', () => {
  const TiengViet = require(path.join(__dirname, '..', 'loi-dong-am', 'tieng-viet.js'));
  const syllables = 'quanh quỳnh giếng tiếng nghiêng kênh xanh ếch khuếch huỳnh oanh thích anh em con ngày gì yêu ươm khuya';
  for (const word of syllables.split(' ')) assert.ok(TiengViet.isSyllable(word), `${word} is Vietnamese`);
  for (const word of 'sing king thing ring love night snow bells oh'.split(' ')) {
    assert.ok(!TiengViet.isSyllable(word), `${word} is not Vietnamese spelling`);
  }
});

test('Vietnamese extra letters: the last letter twice', () => {
  const kind = (word, text, accent) => (vietAlts(word, accent).find(a => a.text === text) || {});
  // a final consonant twice, at every level (the owner's example: trồngg)
  for (const [word, text] of Object.entries({ trồng: 'trồngg', con: 'conn', một: 'mộtt', kính: 'kínhh', em: 'emm' })) {
    assert.equal(kind(word, text).kind, 'vn-extra', `${word} -> ${text}`);
    assert.ok(!kind(word, text).max);
  }
  // on top of another change only at "Rất mạnh"
  assert.equal(kind('chồng', 'trồngg', 'bac').kind, 'vn-extra-2');
  assert.ok(kind('chồng', 'trồngg', 'bac').max);
  // an open syllable draws out its last vowel, without a second tone mark, only at "Rất mạnh"
  for (const [word, text] of Object.entries({ là: 'làa', thờ: 'thờơ', mới: 'mớii', mẹ: 'mẹe', đạo: 'đạoo' })) {
    assert.equal(kind(word, text).kind, 'vn-long', `${word} -> ${text}`);
    assert.ok(kind(word, text).max);
  }
  // another spelling comes before an extra letter
  assert.equal(run('con', { level: 'strong', lang: 'vi' }).text, 'kon');
  assert.equal(run('TRỒNG', { level: 'strong', lang: 'vi' }).text, 'TRỒNGG');
  const song = 'Công cha như núi Thái Sơn\nNghĩa mẹ như nước trong nguồn chảy ra\nMột lòng thờ mẹ kính cha\nCho tròn chữ hiếu mới là đạo con';
  const strong = run(song, { level: 'strong', accent: 'bac' });
  const max = run(song, { level: 'max', accent: 'bac' });
  assert.equal(max.stats.changed, max.stats.total);
  assert.ok(strong.stats.changed < max.stats.changed);
  assert.match(max.text, /^Kôngg tra/);
  // never more than one tone mark in a word
  for (const word of song.toLowerCase().match(/[\p{L}]+/gu)) {
    for (const text of viet(word, 'bac')) {
      assert.ok((text.normalize('NFD').match(/[\u0300\u0301\u0303\u0309\u0323]/g) || []).length <= 1, text);
    }
  }
});

test('English extra letters: the last consonant twice where it reads the same', () => {
  const alt = (word, text, method) => Respell.analyse(word, { method, homophones: true, custom: new Map() })[0].parts[0]
    .alts.find(a => a.text === text) || {};
  for (const [word, text] of Object.entries({ night: 'nightt', heart: 'heartt', dream: 'dreamm', what: 'whatt' })) {
    assert.equal(alt(word, text).kind, 'extra', `${word} -> ${text}`);
    assert.ok(!alt(word, text).max);
  }
  // on top of another spelling only at "Rất mạnh"
  for (const [word, text] of Object.entries({ love: 'luvv', heart: 'hartt', what: 'wutt' })) {
    assert.equal(alt(word, text).kind, 'extra-2', `${word} -> ${text}`);
    assert.ok(alt(word, text).max);
  }
  // a longer word only when its last syllable is stressed and espeak-ng read it the same
  assert.equal(alt('about', 'aboutt').kind, 'extra');
  assert.equal(alt('river', 'riverr').kind, undefined);
  // never on the split syllables
  assert.ok(!Respell.analyse('open', { method: 'space', custom: new Map() })[0].parts[0].alts.some(a => /penn/.test(a.text)));
  // another spelling comes first below "Rất mạnh"; a word with no other one gets the extra letter at "Mạnh"
  assert.equal(run('night', { level: 'strong', homophones: false }).text, 'nite');
  const max = run(JINGLE, { method: 'both', level: 'max' });
  assert.ok(max.stats.changed >= max.stats.total - 2, `${max.stats.changed}/${max.stats.total}`);
  assert.match(run('What fun', { level: 'max', homophones: false }).text, /^Wutt funn$/);
});

// Found by the review of 2026-12-04.
const words = (text, o = {}) => run(text, o).lines.flatMap(l => l.parts.filter(p => p.w));

test('tags inside a line are kept, and only letters make words', () => {
  assert.match(run('[Verse 1] Amazing grace', { level: 'strong' }).text, /^\[Verse 1\] (?!Amazing grace$)/);
  assert.equal(run('[Intro] [Soft guitar]', { level: 'max' }).text, '[Intro] [Soft guitar]');
  assert.match(run('Amazing grace [Instrumental break]', { method: 'space', level: 'max' }).text, /\[Instrumental break\]$/);
  assert.equal(run('[Verse] Amazing grace', { level: 'strong' }).stats.total, 2);
  // the mark after an emoji is not a word
  assert.deepEqual(words('❤️ love ✌🏽').map(p => p.w), ['love']);
});

test('English among Vietnamese, Vietnamese among English', () => {
  const lang = (text, word) => words(text, { level: 'strong' }).filter(p => p.w.toLowerCase() === word).map(p => p.lang);
  assert.deepEqual(lang('Mẹ ơi, my my my', 'my'), ['en', 'en', 'en']);
  assert.deepEqual(lang('Ngày qua ngày, day by day', 'day'), ['en', 'en']);
  assert.deepEqual(lang('Anh yêu em nhiều lắm, I do', 'i'), ['en']);
  assert.deepEqual(lang('Đi đâu đó, go go go', 'go'), ['en', 'en', 'en']);
  assert.deepEqual(lang('Hãy nói với em\nNo no no', 'no'), ['en', 'en', 'en']);
  // a Vietnamese phrase of unmarked words stays Vietnamese
  assert.deepEqual(lang('Do em không về', 'do'), ['vi']);
  // a Vietnamese line in an English song is read word by word
  const song = 'I walk along the river side, the city lights are bright tonight\n' +
    'I hold your hand and close my eyes, I never want to say goodbye\n' +
    'Đêm nay ta song ca, long lanh đôi mắt em\nI love you so, I need you so, forever more';
  assert.deepEqual(lang(song, 'song'), ['vi']);
  assert.deepEqual(lang(song, 'river'), ['en']);
  assert.deepEqual(lang('Giờ', 'giờ'), ['vi']);
  // an English line with an accented foreign word stays English
  assert.deepEqual(lang('Coffee at the café', 'the'), ['en']);
});

test('capitals: whole lines, names and curly apostrophes', () => {
  assert.match(run('I LOVE YOU', { level: 'max' }).text, /^EYE /);
  assert.match(run('EM Ở ĐÂU', { level: 'max', lang: 'vi' }).text, /^EMM ỞƠ /);
  assert.equal(run('McDonald iPhone', { method: 'both', level: 'max' }).text, 'McDonald iPhone');
  assert.equal(run('summer’s', { level: 'strong' }).text, 'summur’s');
});

test('stacked pieces are not words with another sound', () => {
  for (const word of ['happy', 'merry', 'lady', 'city', 'pretty', 'sorry', 'able']) {
    for (const seed of [0, 1, 2, 3]) {
      const text = run(word, { method: 'both', level: 'max', seed }).text;
      assert.ok(!/\b[^aeiouy\s]+ie\b/.test(text) && text !== 'ab el', `${word} -> ${text}`);
    }
  }
});

test('another try does not swap a spelling for a last resort', () => {
  for (let seed = 1; seed <= 12; seed++) {
    assert.equal(run('con', { level: 'strong', lang: 'vi', seed }).text, 'kon');
    assert.ok(!/(dd|tt|rr)\b/.test(run('sound heart fear', { level: 'strong', seed }).text.replace(/soundd/, '')));
  }
});

test('choices a person made stay, and one line changed leaves the others alone', () => {
  const lines = Respell.analyse(SONGS.amazing, { method: 'respell', homophones: true, custom: new Map(), lang: 'auto' });
  const all = lines.flatMap(l => l.parts.filter(p => p.w));
  all[0].fixed = -1;
  all[1].fixed = 0;
  Respell.plan(lines, 'strong', 3);
  assert.equal(all[0].pick, -1);
  assert.equal(all[1].pick, 0);
  const verse2 = text => run(text, { level: 'medium', seed: 2 }).text.split('\n').slice(-3).join('\n');
  assert.equal(verse2(SONGS.amazing), verse2(SONGS.amazing.replace('the sound', 'the sound!')));
});

test('long songs stay quick', () => {
  const verse = 'Công cha như núi Thái Sơn\nNghĩa mẹ như nước trong nguồn chảy ra\n';
  const song = verse.repeat(1500);
  const t = process.hrtime.bigint();
  const r = run(song, { method: 'space', level: 'light' });
  Respell.stats(r.lines);
  const ms = Number(process.hrtime.bigint() - t) / 1e6;
  assert.ok(ms < 2000, `${ms} ms`);
});
