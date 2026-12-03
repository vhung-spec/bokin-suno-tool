// Lời Đồng Âm, Vietnamese: spells a Vietnamese syllable another way that is read the same.
//  - d and gi sound alike in both the Northern (/z/) and the Southern (/j/) accent: giờ -> dờ, dài -> giài.
//  - i and y after a consonant, both accepted spellings: lý -> lí, kỳ -> kì.
//  - c -> k and g -> gh, ng -> ngh before a, o, u: con -> kon, ngày -> nghày (not standard, read the same).
//  - y -> i at the start: yêu -> iêu (not standard, read the same).
//  - old and new tone mark place in oa, oe, uy: hòa -> hoà, thủy -> thuỷ.
//  - ph -> f: phải -> fải (not standard, read the same).
// Sounds that only one accent merges (s/x, ch/tr, r/d, final n/ng, hỏi/ngã) are never swapped.
// Extra letter (the owner asked for it, e.g. trồngg): a syllable ending in a consonant gets its last letter twice, read
// the same since Vietnamese never doubles a letter: con -> conn, trồng -> trồngg. Alone it is the last resort at every
// level; on top of another change (chồng -> trồngg) only at the strongest level. An open syllable gets its last vowel
// once more, as when a word is drawn out (là -> làa, mới -> mớii): less sure, only at the strongest level, last.
// Runs in the browser (defines the global TiengViet) and in Node (module.exports).
const TiengViet = (() => {
  const TONES = /[̣̀́̃̉]/g;
  // Letters only Vietnamese uses among Latin-script languages for lyrics: a word with one is surely Vietnamese.
  const MARKED = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
  const VOWEL = 'aăâeêioôơuưy';
  const CLUSTERS = new Set(('a ă â e ê i o ô ơ u ư y ai ao au âu ay ây eo êu ia iê iu oa oă oe oi ôi ơi oo ua uâ uê ui uô ' +
    'uơ uy ưa ưi ưu ươ yê iêu yêu oai oay oeo uây uôi ươi ươu uya uyê uyu').split(' '));
  const ONSET = /^(ngh|ng|gh|gi(?=[aăâeêoôơuưy])|qu|kh|ph|th|tr|ch|nh|[bcdđghklmnprstvx])/;
  const CODA = /(ch|ng|nh|[cmnpt])$/;

  const bare = s => s.normalize('NFD').replace(TONES, '').normalize('NFC');
  const toneOf = s => (s.normalize('NFD').match(TONES) || [''])[0];
  const withTone = (letter, tone) => (letter + tone).normalize('NFC');

  const LETTERS = /^[a-zàáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]+$/;
  const ACUTE = '\u0301', DOT = '\u0323';

  // Onset, vowels and final consonant of a lower-case syllable, or null when it is not one. strict: also the rules of
  // standard spelling (k only before e, ê, i, y; -t only with the sắc or nặng tone...), for telling words apart.
  function parse(s, strict = true) {
    if (!LETTERS.test(s) || (s.normalize('NFD').match(TONES) || []).length > 1) return null;
    const plain = bare(s);
    const onset = (plain.match(ONSET) || [''])[0];
    const rest = plain.slice(onset.length);
    const coda = (rest.match(CODA) || [''])[0];
    const vowels = rest.slice(0, rest.length - coda.length);
    if (!vowels || !CLUSTERS.has(vowels)) return null;
    const tone = toneOf(s);
    if (strict) {
      if (coda && vowels.length > 1 && /[iyou]$/.test(vowels) && !/^(oo|uy)$/.test(vowels)) return null;
      if (coda && /^(ia|ua|ưa)$/.test(vowels)) return null;
      if (/^(c|ch|p|t)$/.test(coda) && tone !== ACUTE && tone !== DOT) return null;
      if (onset === 'k' && !/^[eêiy]/.test(vowels)) return null;
      if ((/^(c|g|ng)$/.test(onset) && /^[eê]/.test(vowels)) || (/^(c|ng)$/.test(onset) && /^i/.test(vowels))) return null;
      if (/^(gh|ngh)$/.test(onset) && !/^[eêi]/.test(vowels)) return null;
      // -nh and -ch only after a, ê, i, oa, uê, uy; -ng and -c never after i, ê, y (sing and king are English)
      // (after gi, ê is iê: giếng; after qu, a is ua and y is uy: quanh, quỳnh)
      const heard = onset === 'gi' && /^ê/.test(vowels) ? 'i' + vowels : onset === 'qu' ? 'u' + vowels : vowels;
      if (/^(nh|ch)$/.test(coda) && !/^(a|ê|i|oa|ua|uê|uy)$/.test(heard)) return null;
      if (/^(ng|c)$/.test(coda) && /^(i|ê|y|uy|uê)$/.test(heard)) return null;
    }
    // rest keeps the syllable's own letters, tone mark included
    return { onset, vowels, coda, tone, rest: s.slice(onset.length) };
  }

  const isSyllable = s => parse(s.toLowerCase()) !== null;
  const isMarked = s => MARKED.test(s);

  // Moves the tone mark between the two vowels of an open oa, oe or uy (hòa <-> hoà).
  function toneMoved(p) {
    if (p.coda || !p.tone || !/^(oa|oe|uy)$/.test(p.vowels) || p.onset === 'qu') return null;
    const [a, b] = [...p.vowels];
    const onFirst = bare(p.rest[0]) === a && p.rest[0] !== a;
    return p.onset + (onFirst ? a + withTone(b, p.tone) : withTone(a, p.tone) + b);
  }

  // d, gi (and r or v in one accent) before these vowels: gi + ê + final consonant is gi + iê (giếng = d + iếng).
  function asOnset(p, to) {
    if (to === 'gi') return /^[iy]/.test(p.vowels) || (/^ê/.test(p.vowels) && p.coda) ? null : 'gi' + p.rest;
    if (p.onset === 'gi' && /^ê/.test(p.vowels) && p.coda) return to + 'i' + p.rest;
    return to + p.rest;
  }
  // The onset read like d: gi, or g before i (gì, gìn).
  const zOnset = p => (p.onset === 'g' && /^i/.test(p.vowels) && p.vowels !== 'iê' ? 'gi' : p.onset);
  const others = (p, group) => (group.includes(zOnset(p)) ? group.filter(o => o !== zOnset(p)).map(o => asOnset(p, o)).filter(Boolean) : []);

  // Changes to the onset: [kind, (syllable) -> spellings, max-only, accent].
  const ONSET_CHANGES = [
    ['vn-d', p => others(p, ['d', 'gi'])],
    ['vn-k', p => (p.onset === 'c' && /^[aăâoôơuư]/.test(p.vowels) ? ['k' + p.rest] : [])],
    ['vn-gh', p => ((p.onset === 'g' || p.onset === 'ng') && /^[aăâoôơuư]/.test(p.vowels) ? [p.onset + 'h' + p.rest] : [])],
    ['vn-f', p => (p.onset === 'ph' ? ['f' + p.rest] : [])],
    // Northern accent: r sounds like d and gi, s like x, tr like ch.
    ['vn-bac', p => [...others(p, ['r', 'd', 'gi']), ...others(p, ['s', 'x']), ...others(p, ['tr', 'ch'])], false, 'bac'],
    // Southern accent: v sounds like d and gi.
    ['vn-nam', p => others(p, ['v', 'd', 'gi']).filter(t => !/^(d|gi)/.test(t) || p.onset === 'v'), false, 'nam'],
  ];
  // Changes to the vowels and tone mark.
  const VOWEL_CHANGES = [
    ['vn-iy', p => {
      // only after the consonants that take either spelling: hy, kỳ, lý, mỹ, quý, sĩ, tỷ
      if (p.coda || p.vowels.length !== 1 || !/[iy]/.test(p.vowels) || !/^(h|k|l|m|qu|s|t)$/.test(p.onset)) return [];
      return [p.onset + withTone({ i: 'y', y: 'i' }[p.vowels], p.tone)];
    }],
    ['vn-iy', p => (!p.onset && /^yê/.test(p.vowels) ? ['i' + p.rest.slice(1)] : [])],
    ['vn-tone', p => [toneMoved(p)].filter(Boolean)],
    // Southern accent: the hỏi and ngã tones sound alike.
    ['vn-nam', p => (p.tone === '̉' || p.tone === '̃'
      ? [p.onset + p.rest.normalize('NFD').replace(p.tone, p.tone === '̉' ? '̃' : '̉').normalize('NFC')] : []),
    false, 'nam'],
  ];

  // Spellings for one lower-case syllable: [{text, kind, max}], best first; max = only at the strongest level.
  // accent: '' (only what every accent reads the same), 'bac' (Northern) or 'nam' (Southern).
  function candidates(s, accent = '') {
    const p = parse(s);
    if (!p) return [];
    const list = [];
    const add = (text, kind, max) => {
      if (text && text !== s && !list.some(c => c.text === text)) list.push({ text, kind, ...(max ? { max: true } : {}) });
    };
    const use = changes => changes.filter(c => !c[3] || c[3] === accent);
    const onsets = use(ONSET_CHANGES).flatMap(([kind, f, max]) => f(p).map(text => [kind, text, max]));
    const vowels = use(VOWEL_CHANGES).flatMap(([kind, f]) => f(p).map(text => [kind, text]));
    onsets.forEach(([kind, text, max]) => add(text, kind, max));
    vowels.forEach(([kind, text]) => add(text, kind));
    // Two changes at once: a changed onset with changed vowels.
    for (const [, text, max] of onsets) {
      const q = parse(text, false);
      if (q) use(VOWEL_CHANGES).forEach(([, f]) => f(q).forEach(t => add(t, 'vn-2', max)));
    }
    // An extra letter: the final consonant's last letter twice.
    if (p.coda) {
      const last = s.slice(-1);
      list.slice().forEach(c => add(c.text + last, 'vn-extra-2', true));
      add(s + last, 'vn-extra');
    } else {
      add(s + bare(s.slice(-1)), 'vn-long', true);
    }
    return list;
  }

  return { candidates, isSyllable, isMarked, parse };
})();
if (typeof module !== 'undefined') module.exports = TiengViet;
