// Lời Đồng Âm engine: rewrites English lyrics so every word is spelled differently but sung the same.
// Runs in the browser (loaded by index.html, defines the global Respell) and in Node (module.exports) for the tests.
const Respell = (() => {
  // Sound-alike spellings, best first. Every entry is meant to be sung exactly like the word.
  const RESPELL_SRC = `
you:yoo,yu;your:yor;you're:yur;yours:yorz;you'll:yool;you've:yoov;me:mee;he:hee;she:shee;they:thay;
of:uv;is:iz;was:wuz;his:hiz;has:haz;as:az;are:ar;were:wur;her:hur;what:wut,whut;when:wen;where:whair;
who:hoo;whose:hooz;there:thair;their:thair;they're:thair;one:wun;once:wunce;some:sum;come:kum;
comes:kumz;coming:kumming;become:bekum;love:luv;loves:luvz;loved:luvd;lover:luvver;lovers:luvverz;
lovely:luvly;loving:luvving;above:abuv;because:becuz,bekuz;enough:enuff;tough:tuff;rough:ruff;though:tho;
through:thru;thought:thawt;brought:brawt;taught:tawt;caught:kawt;night:nite;nights:nites;tonight:tonite;
light:lite;lights:lites;bright:brite;right:rite;sight:site;might:mite;fight:fite;delight:delite;heart:hart;
hearts:harts;knew:nu;knows:noze;new:nu;here:heer;hear:heer;dear:deer;near:neer;year:yeer;
years:yeerz;tears:teerz;fear:feer;clear:kleer;please:pleez;sleep:sleap;dream:dreem;dreams:dreemz;
believe:beleeve;peace:peese;holy:holee;rain:rane;days:dayz;praise:prayz;grace:grayce;amazing:amayzing;
place:playce;face:fayce;name:naym;same:saym;came:kaym;gave:gayv;save:sayv;saved:sayvd;said:sed;says:sez;
friend:frend;friends:frendz;heaven:hevven;heavenly:hevvenly;heavens:hevvenz;ready:reddy;
head:hed;dead:ded;death:deth;breath:breth;every:evry;everything:evrything;everyone:evrywun;
everybody:evrybody;many:menny;any:enny;money:munny;honey:hunny;country:kuntry;young:yung;touch:tutch;
trouble:trubble;double:dubble;does:duz;done:dun;don't:dont;can't:cant;won't:wont;it's:its;that's:thats;
what's:wuts;let's:lets;there's:thairz;world:wurld;worlds:wurldz;word:wurd;words:wurdz;work:wurk;girl:gurl;
earth:urth;learn:lern;first:furst;bird:burd;birds:burdz;mother:muther;brother:bruther;other:uther;
another:anuther;nothing:nuthing;something:sumthing;wonder:wunder;wonderful:wunderful;mountain:mountin;
mountains:mountinz;fountain:fountin;shepherd:shepperd;shepherds:shepperdz;christmas:krissmas,chrismas;
jesus:jeezus;glory:glorey;angel:aynjel;angels:aynjelz;savior:sayvior;saviour:sayvior;receive:reseeve;
merry:merrie;happy:happie;calm:kahm;call:kawl;fall:fawl;small:smawl;tall:tawl;walk:wawk;talk:tawk;
tender:tendur;virgin:vurgin;blue:bloo;true:troo,tru;do:doo;move:moov;prove:proov;lose:looz;choose:chooz;truth:trooth;
beautiful:byootiful;beauty:byooty;music:myoozik;eyes:eyez;high:hy;sky:skye;cry:kry;time:tyme;
times:tymes;life:lyfe;alive:alyve;fire:fyre;shine:shyne;line:lyne;side:syde;ride:ryde;wide:wyde;hide:hyde;smile:smyle;while:whyle;rise:ryze;wise:wyze;
white:whyte;like:lyke;goodbye:goodby;cold:kold;alone:aloan;boat:bote;coat:kote;only:onlee;baby:baybee;
lady:laydee;crazy:crayzee;easy:eezy;pretty:pritty;river:rivver;ever:evver;never:nevver;forever:forevver;
whatever:wutevver;cover:kuvver;lonely:lonelee;sorry:sorrie;story:storee;worry:wurry;hurry:hurree;
carry:karry;mary:mairy;city:sitty;pity:pitty;susanna:suzanna;knee:nee;knees:neez;clementine:klementine;
sunshine:sunshyne;before:befor;more:moar;shore:shoar;sure:shur;pure:pyoor;wrong:rong;bless:bles;
faith:fayth;saint:saynt;joyful:joyfull;triumphant:triumfant;ye:yee;herald:herrald;newborn:nuborn;
mercy:mersy;sinners:sinnerz;star:starr;stars:starz;arms:armz;will:wil;can:kan;from:frum;have:hav;
give:giv;this:thiss;feel:feal;bells:belz;jingle:jinggle;lost:lawst;precious:preshus;appear:appeer;
making:mayking;laugh:laff;laughing:laffing;laughter:laffter;sleigh:slay;boy:boi;oh:o;o:oh;be:bee;we:wee;
believed:beleeved;relieved:releeved;weary:weery;spirit:spirrit;spirits:spirrits;open:opun;baby's:baybee's;
so:soh;go:goh;no:noh;to:tu;sleighing:slaying;silent:sylent;roses:rozes;twas:twuz;o'er:ore`;

  // Real words that sound the same. Clearer for the singer, but they change what the line says.
  const HOMO_SRC = `
i:eye,aye;you:yew,ewe;your:yore;you'll:yule;he'll:heel;we'd:weed;i'll:aisle,isle;we:wee;be:bee;see:sea;
sea:see;seen:scene;so:sew;no:know;know:no;to:too;too:two;two:too;one:won;won:one;for:four,fore;four:for;
hour:our;our:hour;by:buy,bye;dear:deer;deer:dear;here:hear;hear:here;right:write,rite;write:right,rite;
night:knight;knight:night;peace:piece;sun:son;son:sun;some:sum;whole:hole;hole:whole;holy:wholly;
soul:sole;rain:reign;reign:rain;pain:pane;made:maid;way:weigh;ways:weighs;wait:weight;great:grate;
days:daze;praise:prays;pray:prey;heard:herd;born:borne;morning:mourning;morn:mourn;mourn:morn;war:wore;
flower:flour;flowers:flours;road:rode,rowed;rose:rows;blue:blew;knew:new;new:knew;time:thyme;
side:sighed;die:dye;lie:lye;tide:tied;while:wile;high:hi;eye:aye;sweet:suite;meet:meat;feet:feat;
need:knead;not:knot;in:inn;all:awl;ball:bawl;him:hymn;done:dun;none:nun;tears:tiers;poor:pore,pour;
raise:rays,raze;sleigh:slay;bear:bare;bare:bear;fair:fare;pair:pear;air:heir;there:their;their:there;
where:wear;wear:where;weather:whether;which:witch;plain:plane;dew:due;through:threw;threw:through;
grown:groan;thrown:throne;throne:thrown;low:lo;slow:sloe;sail:sale;tale:tail;vain:vein;waste:waist;
past:passed;passed:past;missed:mist;guest:guessed;heal:heel;real:reel;steal:steel;week:weak;weak:week;
sent:cent,scent;knows:nose;ring:wring;higher:hire;flew:flu;altar:alter;isle:aisle;aisle:isle;
rough:ruff;turn:tern;horse:hoarse;would:wood;wood:would;mind:mined;find:fined;
wild:wiled`;

  const parse = src => {
    const map = new Map();
    for (const entry of src.replace(/\s+/g, '').split(';')) {
      if (!entry) continue;
      const [word, alts] = entry.split(':');
      map.set(word, alts.split(','));
    }
    return map;
  };
  const RESPELL = parse(RESPELL_SRC);
  const HOMO = parse(HOMO_SRC);

  // About 3,700 more common words, each spelling read the same by espeak-ng (more-words.js, made by tools/more-words.py).
  const MORE = parse(typeof MORE_WORDS !== 'undefined' ? MORE_WORDS
    : typeof require === 'function' ? require('./more-words.js') : '');
  // Generated spellings found to be sung differently; listed here so the next run of the tool keeps them out too.
  const NO_MORE = new Set([]);

  // Short, very common words whose other spellings are less sure (the -> thuh may lose the voiced th): only for the
  // strongest level, where every word should change.
  const SMALL = parse(`
the:thuh;a:uh;with:whith;how:howe,hau;now:nau;good:goode;sing:singh;going:goeing;think:thingk;yon:yonn;been:bin;
people:peeple;want:wawnt;much:mutch;even:eeven;should:shood;both:boath;old:olde;own:oan;help:hellp;told:tolde;
water:wawter;far:farr;half:haff;body:boddy;gone:gawn;banjo:banjoe;alabama:alabamma;infant:infunt`);

  // Extra letter (the owner asked for it after the Vietnamese one, trồngg): the last consonant twice, night -> nightt,
  // luv -> luvv. Only a word or spelling espeak-ng read the same with it (EXTRA.yes, from tools/extra-words.py, same
  // rule): one it never tried may hide a silent letter (tomb -> tombb).
  const EXTRA = typeof EXTRA_WORDS !== 'undefined' ? EXTRA_WORDS
    : typeof require === 'function' ? require('./extra-words.js') : { yes: '' };
  const YES_EXTRA = new Set(EXTRA.yes.split(/\s+/).filter(Boolean));
  function extraLetter(s) {
    if (!s || !/^[a-z]+$/.test(s)) return null;
    const last = s.slice(-1), before = s.slice(-2, -1), groups = (s.match(/[aeiouy]+/g) || []).length;
    if (!'bdfgklmnprtvz'.includes(last) || before === last || (last === 'g' && before === 'n') ||
      (last === 'k' && before === 'c') || !groups) return null;
    // one doubled letter is enough (annd, not anndd), and z doubles only after a vowel (izz, not belzz)
    if (/([b-df-hj-np-tv-z])\1/.test(s) || (last === 'z' && !/[aeiouy]/.test(before))) return null;
    return YES_EXTRA.has(s) ? s + last : null;
  }

  // Vietnamese syllables (tieng-viet.js).
  const VIET = typeof TiengViet !== 'undefined' ? TiengViet
    : typeof require === 'function' ? require('./tieng-viet.js') : null;

  const NO_RULES = new Set(('shepherd uphill haphazard loophole upholstery deny rely reply apply supply imply comply ' +
    'july ally multiply occupy over clover rover hover dover wound drought plaid said again certain captain ' +
    'bargain the and quiet come some done gone none one give live have shall friend friends put son won ton ' +
    'wind comes becomes ones whom wan naked stephen of colonel entry client clients whole wholes phase phases phased').split(' '));

  const C = '[bcdfghjklmnpqrstvxz]';
  const longWord = w => w.length >= 4;
  // One sung syllable, counting a silent final e as none (write, home).
  const oneSyllable = w => (w.replace(/e$/, '').match(/[aeiouy]+/g) || []).length <= 1;
  // Spelling rules that keep the sound, applied in order to words the lists above do not cover.
  const RULES = [
    [/^kn(?!ow)/, 'n'],
    [/^wr/, 'r', oneSyllable],
    [/(^|[^up])ph/g, '$1f'],
    [/([^ae])ight(s|ly)?$/, '$1ite$2'],
    [/ought(s)?$/, 'awt$1'],
    [/aught(s)?$/, 'awt$1'],
    [/ation(s)?$/, 'ayshun$1'],
    [/ition(s)?$/, 'ishun$1'],
    [/ution(s)?$/, 'ooshun$1'],
    [/ction(s)?$/, 'kshun$1'],
    [/([np])tion(s)?$/, '$1shun$2'],
    [/ieve(d|s)?$/, 'eeve$1'],
    [/ained$/, 'aynd'],
    [/^([^aeiouy]*)all(s|ing|ed)?$/, '$1awl$2'],
    [/^([^aeiouy]*)ie(ld|lds|f|fs|st|sts)$/, '$1ee$2'],
    [/^([^aeiouy]*)o([mnltdkz])e(s)?$/, '$1oa$2$3'],
    [/^([^aeiouy]*)i([bdfklmnptvz])e(s|d)?$/, '$1y$2e$3', w => !/^(giv|liv)/.test(w)],
    [/^([^aeiouy]*)a([bdklmnptvz])e(s|d)?$/, '$1ay$2$3', w => !/[td]ed$/.test(w)],
    [/^([^aeiouy]*[rljtdn])u([dlmnt])e(s)?$/, '$1oo$2$3'],
    [/^c(?=[alr]|o(?![uv]|ok))/, 'k'],
    [/ck(s)?$/, 'k$1'],
    [/xt$/, 'kst'],
    [/x$/, 'ks'],
    [/^([^aeiouy]+)ue$/, '$1oo'],
    [/^([^aeiouy]*)ai([^aeiouy]+)$/, '$1ay$2'],
    [new RegExp(`(${C}[bdfhjklmnpqrstvxz])er(s)?$`), '$1ur$2'],
    [new RegExp(`(${C}${C})y$`), '$1ee', w => w.length >= 5 && !/(ply|fly|by|fy)$/.test(w)],
    [/ly$/, 'lee', w => w.length >= 5 && !/(ply|fly)$/.test(w)],
    [/([bdglmnr])s$/, '$1z', longWord],
    [/(ay|ey|oy|ow|ew)s$/, '$1z', longWord],
  ];
  // Last resort for short words: a doubled final consonant keeps the vowel short (sun -> sunn, hot -> hott), where
  // espeak-ng reads the extra letter the same (not pal -> pall, than -> thann).
  const DOUBLE = /^[^aeiouy]*[aeiou][bdfglmnpt]$/;

  function ruleSpelling(word) {
    if (word.length < 2 || NO_RULES.has(word) || !/^[a-z]+$/.test(word)) return null;
    let out = word;
    for (const [re, rep, when] of RULES) {
      if (!when || when(out)) out = out.replace(re, rep);
    }
    if (out === word && word.length <= 4 && DOUBLE.test(word)) out = extraLetter(word) || word;
    return out === word ? null : out;
  }

  // Syllables: the TeX US English patterns (hyphen-en-us.js) find the safe breaks (dash|ing, jin|gle, heav|en|ly);
  // they leave some open syllables joined, so a vowel-based pass splits those (o|pen, to|night, si|lent).
  const HYPH = typeof HYPHEN_EN_US !== 'undefined' ? HYPHEN_EN_US
    : typeof require === 'function' ? require('./hyphen-en-us.js') : null;
  let PATTERNS = null, EXCEPTIONS = null, MAX_PATTERN = 0;

  function loadPatterns() {
    PATTERNS = new Map();
    for (const p of HYPH.patterns.trim().split(/\s+/)) {
      const letters = p.replace(/\d/g, '');
      const points = new Array(letters.length + 1).fill(0);
      let k = 0;
      for (const ch of p) {
        if (ch >= '0' && ch <= '9') points[k] = Number(ch);
        else k++;
      }
      PATTERNS.set(letters, points);
      MAX_PATTERN = Math.max(MAX_PATTERN, letters.length);
    }
    EXCEPTIONS = new Map(HYPH.exceptions.trim().split(/\s+/).map(e => [e.replace(/-/g, ''), e.split('-')]));
  }

  // Liang's algorithm, breaking no closer than two letters to either edge.
  function texSyllables(word) {
    if (!PATTERNS) loadPatterns();
    if (EXCEPTIONS.has(word)) return EXCEPTIONS.get(word);
    const w = `.${word}.`;
    const points = new Array(w.length + 1).fill(0);
    for (let i = 0; i < w.length; i++) {
      for (let j = i + 1; j <= Math.min(w.length, i + MAX_PATTERN); j++) {
        const found = PATTERNS.get(w.slice(i, j));
        if (found) found.forEach((v, k) => { if (v > points[i + k]) points[i + k] = v; });
      }
    }
    const pieces = [];
    let last = 0;
    for (let i = 2; i <= word.length - 2; i++) {
      if (points[i + 1] % 2) { pieces.push(word.slice(last, i)); last = i; }
    }
    pieces.push(word.slice(last));
    return pieces;
  }

  // A w or y that ends a vowel (flow|er, pray|er, loy|al) belongs to it: the next vowel starts a new syllable.
  const glide = (p, i) => (p[i] === 'w' ? 'oe' : p[i] === 'y' ? 'aeou' : '').includes(p[i - 1] || '-') &&
    'aeiou'.includes(p[i + 1] || '-');
  const isVowelAt = (p, i) => {
    const c = p[i], next = p[i + 1] || '';
    if (c === 'u' && p[i - 1] === 'q') return false;
    return 'aeiou'.includes(c) || glide(p, i) || (c === 'y' && i > 0 && !(next && 'aeiou'.includes(next)));
  };
  // Spans of sung vowels in a piece; a silent final e (make, loved, makes) is not one, a syllabic "-le" is.
  function vowelSpans(p) {
    const spans = [];
    for (let i = 0; i < p.length; i++) {
      if (!isVowelAt(p, i)) continue;
      const start = i;
      while (i + 1 < p.length && isVowelAt(p, i + 1) && !glide(p, i)) i++;
      spans.push([start, i + 1]);
    }
    const lastSpan = spans[spans.length - 1];
    if (spans.length > 1 && lastSpan[1] - lastSpan[0] === 1 && p[lastSpan[0]] === 'e' &&
      silentEnd(p.slice(0, lastSpan[0]), p.slice(lastSpan[0]))) spans.pop();
    return spans;
  }
  // A last e that is not sung: make, makes, loved (not table, places, wanted).
  function silentEnd(before, tail) {
    return (tail === 'e' && !/[^aeiouy]l$/.test(before))
      || (tail === 'es' && !/(s|x|z|ch|sh|[cg])$/.test(before))
      || (tail === 'ed' && !/[td]$/.test(before));
  }

  const DIGRAPH_BEFORE = /^(th|sh|ch|ph|wh)$/;
  const DIGRAPH_AFTER = /^(ck|ng|gh)$/;
  function vowelSyllables(p) {
    const spans = vowelSpans(p);
    if (spans.length < 2) return [p];
    const cuts = [];
    for (let k = 1; k < spans.length; k++) {
      const from = spans[k - 1][1], to = spans[k][0];
      const between = p.slice(from, to);
      if (!between) {
        if (glide(p, from - 1)) cuts.push(from);
        continue;
      }
      if (between.length === 1) cuts.push(between === 'x' ? to : from);
      // a|ble, cra|dle: a sung -le keeps the consonant before it
      else if (k === spans.length - 1 && /[^aeiouy]l$/.test(between) && p.slice(to) === 'e') cuts.push(to - 2);
      else if (DIGRAPH_BEFORE.test(between)) cuts.push(from);
      else if (DIGRAPH_AFTER.test(between)) cuts.push(to);
      else cuts.push(from + (DIGRAPH_BEFORE.test(between.slice(0, 2)) || DIGRAPH_AFTER.test(between.slice(0, 2)) ? 2 : 1));
    }
    const pieces = [];
    let last = 0;
    for (const c of cuts) { pieces.push(p.slice(last, c)); last = c; }
    pieces.push(p.slice(last));
    return pieces;
  }

  // Where espeak-ng hears the word otherwise (split-words.js, made by tools/split-words.py): not split at all
  // (e|ve|ry is two syllables, ve|ry would be read vee), or the first cut one letter later (wom|en, fath|er).
  const SPLIT = typeof SPLIT_WORDS !== 'undefined' ? SPLIT_WORDS
    : typeof require === 'function' ? require('./split-words.js') : { no: '', closed: '' };
  const NO_SPLIT = new Set(SPLIT.no.split(/\s+/).filter(Boolean));
  const CLOSED = new Set(SPLIT.closed.split(/\s+/).filter(Boolean));
  const LEADING = /^(th|sh|ch|ph|wh|ck|ng|gh|qu)/;

  function syllables(word) {
    if (NO_SPLIT.has(word)) return [word];
    const pieces = rawSyllables(word);
    if (CLOSED.has(word) && pieces.length > 1) {
      const n = LEADING.test(pieces[1]) ? 2 : 1;
      pieces[0] += pieces[1].slice(0, n);
      pieces[1] = pieces[1].slice(n);
    }
    return pieces;
  }

  // The syllables by spelling alone.
  function rawSyllables(word) {
    if (!HYPH || word.length < 3 || !/^[a-z]+$/.test(word)) return [word];
    // Every piece must be sung: one without a vowel joins its neighbour.
    const pieces = texSyllables(word).flatMap(vowelSyllables).reduce((out, piece) => {
      if (!/[aeiouy]/.test(piece) && out.length) out[out.length - 1] += piece;
      else if (out.length && !/[aeiouy]/.test(out[out.length - 1])) out[out.length - 1] += piece;
      else out.push(piece);
      return out;
    }, []);
    // dri|ve, ton|gue: a last piece that is only a silent ending joins the one before
    const last = pieces[pieces.length - 1], m = last.match(/^([^aeiouy]+)(e|es|ed)$/);
    if (pieces.length > 1 && ((m && silentEnd(word.slice(0, -m[2].length), m[2])) || /[gq]ues?$/.test(word) &&
      /^[gq]?ues?$/.test(last))) {
      pieces[pieces.length - 2] += pieces.pop();
    }
    return pieces;
  }

  const splitSpelling = word => {
    const s = syllables(word);
    return s.length > 1 ? s.join(' ') : null;
  };

  // Both ways at once: a respelling cut where the word's own syllables are (tonight -> tonite -> to nite).
  // The letters are lined up with an edit-distance alignment; a cut that would change how a piece is read is refused.
  const DIGRAPH = /^(th|sh|ch|ph|wh|ck|ng|gh)$/;
  function stacked(word, spelling) {
    if (!/^[a-z]+$/.test(spelling)) return null;
    const pieces = syllables(word);
    if (pieces.length < 2) return null;
    const n = word.length, m = spelling.length;
    const d = [];
    for (let i = 0; i <= n; i++) {
      d.push([]);
      for (let j = 0; j <= m; j++) {
        d[i].push(!i ? j : !j ? i : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
          d[i - 1][j - 1] + (word[i - 1] === spelling[j - 1] ? 0 : 1)));
      }
    }
    // at[i]: where in the spelling the first i letters of the word end
    const at = new Array(n + 1).fill(-1);
    let i = n, j = m;
    at[n] = m;
    while (i > 0 && j > 0) {
      if (d[i][j] === d[i - 1][j - 1] + (word[i - 1] === spelling[j - 1] ? 0 : 1)) { i--; j--; }
      else if (d[i][j] === d[i][j - 1] + 1) j--;
      else i--;
      if (at[i] < 0) at[i] = j;
    }
    const out = [];
    let from = 0, cut = 0;
    for (let k = 0; k < pieces.length - 1; k++) {
      cut += pieces[k].length;
      const to = at[cut];
      if (to <= from || to >= m) return null;
      out.push(spelling.slice(from, to));
      from = to;
    }
    out.push(spelling.slice(from));
    for (let k = 0; k < out.length; k++) {
      if (!/[aeiouy]/.test(out[k])) return null;
      // hap|pie, la|die: a piece that is a word of its own with another sound
      if (/^[^aeiouy]+ie$/.test(out[k])) return null;
      // a|ble -> ab|el: closing an open piece makes its vowel short
      if (k < out.length - 1 && /[aeiouy]$/.test(pieces[k]) && !/[aeiouy]$/.test(out[k])) return null;
      if (k === 0) continue;
      // jin|gel would be read with a soft g; a cut inside "th" would split the sound
      if (/^[cg][eiy]/.test(out[k]) && out[k].slice(0, 2) !== pieces[k].slice(0, 2)) return null;
      const across = out[k - 1].slice(-1) + out[k][0];
      if (DIGRAPH.test(across) && across !== pieces[k - 1].slice(-1) + pieces[k][0]) return null;
    }
    if (out.every((piece, k) => piece === pieces[k])) return null;
    return out.join(' ');
  }

  // Candidates for one lower-case English word: [{text, kind, max}] where kind is custom | homo | respell | rule |
  // split | stack | small, and max marks a spelling used only at the strongest level.
  // opts.method: 'respell' (spell by sound, the default), 'space' (split syllables with spaces) or 'both'.
  function candidates(word, opts) {
    const key = word.replace(/’/g, "'");
    const list = [];
    const add = (text, kind, max) => {
      if (text && text !== key && !list.some(c => c.text === text)) list.push({ text, kind, ...(max ? { max: true } : {}) });
    };
    const custom = opts.custom && opts.custom.get(key);
    if (custom && custom.replace(/’/g, "'") === key) return list; // the user wants this word kept
    if (custom) add(custom, 'custom');
    const method = opts.method || 'respell';
    const sounds = [];
    if (opts.homophones && method !== 'space') (HOMO.get(key) || []).forEach(t => sounds.push([t, 'homo']));
    (RESPELL.get(key) || []).forEach(t => sounds.push([t, 'respell']));
    if (!NO_MORE.has(key)) (MORE.get(key) || []).forEach(t => sounds.push([t, 'respell']));
    if (!RESPELL.has(key)) sounds.push([ruleSpelling(key), 'rule']);
    // Spaces alone cannot change a one-syllable word, so at the strongest level it is spelled by sound instead.
    if (method === 'space') add(splitSpelling(key), 'split');
    sounds.forEach(([t, kind]) => add(t, kind, method === 'space'));
    if (opts.homophones && method === 'space') (HOMO.get(key) || []).forEach(t => add(t, 'homo', true));
    (SMALL.get(key) || []).forEach(t => add(t, 'small', true));
    if (method === 'both') {
      add(splitSpelling(key), 'split');
      sounds.filter(([, kind]) => kind !== 'homo').forEach(([t]) => add(t && stacked(key, t), 'stack'));
    }
    // summer's -> summur's: change the part before a short ending.
    const m = !list.length && key.match(/^([a-z]+)('s|'ll|'d|'ve|'re)$/);
    if (m) {
      candidates(m[1], { method, homophones: false, custom: opts.custom, noExtra: true })
        .forEach(c => add(c.text + m[2], c.kind, c.max));
    }
    // An extra letter: alone the last resort; on top of another spelling (luv -> luvv) only at the strongest level.
    if (!opts.noExtra) {
      list.filter(c => !/^(split|stack|custom)$/.test(c.kind)).forEach(c => add(extraLetter(c.text), 'extra-2', true));
      add(extraLetter(key), 'extra', method === 'space');
    }
    return list;
  }

  // Candidates for one lower-case Vietnamese syllable; opts.accent: '', 'bac' or 'nam' (see tieng-viet.js).
  function vietCandidates(word, opts) {
    const list = [];
    const custom = opts.custom && opts.custom.get(word);
    if (custom && custom === word) return list;
    if (custom) list.push({ text: custom, kind: 'custom' });
    // Vietnamese has no syllables to split: with spaces only, a syllable changes only at the strongest level.
    for (const c of VIET.candidates(word, opts.accent || '')) {
      if (c.text !== custom) list.push(opts.method === 'space' ? { ...c, max: true } : c);
    }
    return list;
  }

  // The original's capitals (and curly apostrophe) on a spelling; caps: the whole line is in capitals.
  function applyCase(orig, repl, caps) {
    if (orig.includes('’')) repl = repl.replace(/'/g, '’');
    if (caps || (orig.length > 1 && orig === orig.toUpperCase() && /\p{Lu}/u.test(orig))) return repl.toUpperCase();
    if (/^\p{Lu}/u.test(orig)) return repl.charAt(0).toUpperCase() + repl.slice(1);
    return repl;
  }

  // A word starts with a letter (a lone combining mark, like the one after an emoji, is not one).
  const WORD = /\p{L}[\p{L}\p{M}]*(?:['’]\p{L}[\p{L}\p{M}]*)*/gu;
  // Suno's tags, [Verse 1], [Soft guitar], are not sung: kept as they are, also inside a line.
  const TAG = /\[[^\]\n]*\]/g;
  const isTagLine = line => /^\s*\[[^\]]*\]\s*$/.test(line);

  // 'vi' when enough of the words carry Vietnamese letters or tone marks, otherwise 'en'.
  function language(text) {
    if (!VIET) return 'en';
    const words = (text.normalize('NFC').replace(TAG, ' ').match(WORD) || []);
    const marked = words.filter(w => VIET.isMarked(w)).length;
    return marked >= 2 && marked >= words.length * 0.15 ? 'vi' : 'en';
  }

  // In a Vietnamese song, which words are Vietnamese: those with Vietnamese letters, and those that could be a
  // Vietnamese syllable (anh, em, con) unless the nearest sure word is English ("..., baby oh my love"). Punctuation
  // between two words puts them further apart (BREAK words), so "mẹ, my love" reads my as English; a tie is Vietnamese.
  const BREAK = 3;
  // Common English words that are also Vietnamese spellings: between two punctuation marks, a phrase of unsure words
  // with one of these in it is English ("Mẹ ơi, my my my", "No no no", "lắm, I do").
  const EN_HINTS = new Set('i my me by day go no so hi the baby'.split(' '));
  function wordLanguages(words, breaks = []) {
    const sure = words.map(w => (VIET.isMarked(w) ? 'vi' : VIET.isSyllable(w) ? '' : 'en'));
    for (let start = 0, i = 1; i <= words.length; i++) {
      if (i < words.length && !breaks[i]) continue;
      if (sure.slice(start, i).every(l => !l) && words.slice(start, i).some(w => EN_HINTS.has(w))) {
        sure.fill('en', start, i);
      }
      start = i;
    }
    const nearest = (i, step) => {
      let far = 0;
      for (let k = i + step; k >= 0 && k < sure.length; k += step) {
        far += 1 + (breaks[step > 0 ? k : k + 1] ? BREAK : 0);
        if (sure[k]) return [sure[k], far];
      }
      return ['', Infinity];
    };
    return sure.map((l, i) => {
      if (l) return l;
      const [left, leftFar] = nearest(i, -1);
      const [right, rightFar] = nearest(i, 1);
      if (leftFar === rightFar) return left === 'en' && right === 'en' ? 'en' : 'vi';
      return leftFar < rightFar ? left : right;
    });
  }

  // Lyrics text -> lines of parts. A word part keeps its candidates and the chosen one (pick: -1 = unchanged), and an
  // id from its line's text, which time that line came and its place in it (the same after other lines change).
  // opts.lang: 'auto' (the default), 'en' or 'vi'; in an English song a line with Vietnamese words is read word by word.
  function analyse(text, opts) {
    const auto = !opts.lang || opts.lang === 'auto';
    const lang = auto ? language(text) : opts.lang;
    const seen = new Map(), cache = new Map();
    const alts = (word, vi) => {
      const key = (vi ? 'vi ' : 'en ') + word;
      if (!cache.has(key)) cache.set(key, vi ? vietCandidates(word, opts) : candidates(word, opts));
      return cache.get(key).slice();
    };
    return text.normalize('NFC').replace(/\r\n?/g, '\n').split('\n').map(line => {
      if (isTagLine(line)) return { tag: true, parts: [{ s: line }] };
      const n = seen.get(line) || 0;
      seen.set(line, n + 1);
      const tags = [...line.matchAll(TAG)].map(m => [m.index, m.index + m[0].length]);
      const found = [...line.matchAll(WORD)].filter(m => !tags.some(([a, b]) => m.index >= a && m.index < b));
      const breaks = found.map((m, k) => k > 0 && /[^\s'’-]/.test(line.slice(found[k - 1].index + found[k - 1][0].length, m.index)));
      const vi = VIET && (lang === 'vi' || (auto && found.some(m => VIET.isMarked(m[0]) && VIET.isSyllable(m[0]))));
      const langs = vi ? wordLanguages(found.map(m => m[0].toLowerCase()), breaks) : found.map(() => 'en');
      const sung = line.replace(TAG, ' ');
      const caps = (sung.match(/\p{L}/gu) || []).length > 1 && !/\p{Ll}/u.test(sung);
      const parts = [];
      let last = 0;
      found.forEach((m, k) => {
        let between = line.slice(last, m.index);
        // one-horse -> one horse, so the split syllables read the same way
        if (between === '-' && parts.length && opts.method && opts.method !== 'respell' && langs[k] === 'en' &&
          langs[k - 1] === 'en') between = ' ';
        if (between) parts.push({ s: between });
        // McDonald, iPhone: a name written this way is left alone
        const mixed = /\p{Ll}\p{Lu}/u.test(m[0]);
        parts.push({
          w: m[0], lang: langs[k], alts: mixed ? [] : alts(m[0].toLowerCase(), langs[k] === 'vi'), pick: -1,
          id: `${line}\u0001${n}\u0001${k}`, ...(caps ? { caps } : {}),
        });
        last = m.index + m[0].length;
      });
      if (last < line.length) parts.push({ s: line.slice(last) });
      return { tag: false, parts };
    });
  }

  const LEVELS = { light: 4, medium: 2, strong: 0, max: 0 };
  const KIND_SCORE = {
    custom: 40, homo: 30, respell: 30, stack: 28, split: 25, 'extra-2': 24, rule: 20, small: 10, extra: 6,
    'vn-d': 30, 'vn-iy': 30, 'vn-k': 26, 'vn-gh': 24, 'vn-bac': 24, 'vn-nam': 24, 'vn-tone': 20, 'vn-2': 28, 'vn-f': 15,
    'vn-extra-2': 22, 'vn-extra': 8, 'vn-long': 4,
  };
  // At the strongest level the biggest change comes first: both ways at once, then one way, then the less sure ones.
  const MAX_RANK = { custom: 0, stack: 1, 'extra-2': 1, 'vn-2': 1, 'vn-extra-2': 1, homo: 3, small: 4, 'vn-long': 4 };

  // A number in [0, 1) from a text (FNV-1a, then mixed): the same seed and word id always give the same one, so
  // changing one line of a song leaves the choices in the others alone.
  function luck(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // The candidates a level may use, in the order to try them.
  function usable(p, level) {
    const idx = p.alts.map((a, i) => i).filter(i => level === 'max' || !p.alts[i].max);
    const rank = a => (MAX_RANK[a.kind] ?? 2) + (a.max ? 0.5 : 0);
    if (level === 'max') idx.sort((a, b) => rank(p.alts[a]) - rank(p.alts[b]) || a - b);
    return idx;
  }
  // Kept for when nothing better is left: another try ("Tạo bản khác") does not swap a better spelling for one.
  const LAST_RESORT = new Set(['extra', 'vn-extra', 'vn-long', 'small']);

  // Choose which words to change so that no run of untouched words is longer than the level allows. A word whose
  // choice the person made has p.fixed (-1: unchanged, else the index in p.alts): it keeps it and counts in the runs.
  function plan(lines, level, seed = 0) {
    const words = lines.flatMap(l => l.parts.filter(p => p.w));
    words.forEach((p, i) => {
      const fixed = Number.isInteger(p.fixed) && p.fixed >= -1 && p.fixed < p.alts.length;
      const id = `${seed}\u0001${p.id ?? i}`;
      p.pick = fixed ? p.fixed : -1;
      p.can = fixed ? [] : usable(p, level);
      p.luck = luck(id);
      const [a, b] = p.can.map(k => p.alts[k].kind);
      const second = b !== undefined && (!LAST_RESORT.has(b) || LAST_RESORT.has(a));
      p.order = second && seed > 0 && luck(id + '\u0002') < 0.5 ? 1 : 0;
      if (!fixed && p.alts[0] && p.alts[0].kind === 'custom') p.pick = 0;
    });
    const choose = p => { p.pick = p.can[p.order] ?? p.can[0]; };
    const maxRun = LEVELS[level] ?? 2;
    if (maxRun === 0) {
      words.forEach(p => { if (p.can.length && p.pick < 0) choose(p); });
      return;
    }
    // from: where a word that can change may still be; before it, nothing can.
    let lastChanged = -1, from = 0;
    for (let i = 0; i < words.length; i++) {
      if (words[i].pick >= 0) { lastChanged = i; continue; }
      if (i - lastChanged <= maxRun) continue;
      let best = -1, bestScore = -Infinity;
      for (let j = Math.max(lastChanged + 1, from); j <= i; j++) {
        const p = words[j];
        if (!p.can.length) continue;
        const score = KIND_SCORE[p.alts[p.can[0]].kind] + Math.min(p.w.length, 8) + (j - lastChanged) * 3 + p.luck * 6;
        if (score > bestScore) { bestScore = score; best = j; }
      }
      if (best >= 0) { choose(words[best]); lastChanged = best; } else from = i + 1;
    }
  }

  const shown = p => (p.pick >= 0 ? applyCase(p.w, p.alts[p.pick].text, p.caps) : p.w);

  function toText(lines) {
    return lines.map(l => l.parts.map(p => (p.w ? shown(p) : p.s)).join('')).join('\n');
  }

  function stats(lines) {
    const words = lines.flatMap(l => (l.tag ? [] : l.parts.filter(p => p.w)));
    let changed = 0, vi = 0, run = 0, longest = 0, at = 0;
    words.forEach((p, i) => {
      if (p.lang === 'vi') vi++;
      if (p.pick >= 0) { changed++; run = 0; return; }
      if (++run > longest) { longest = run; at = i + 1 - run; }
    });
    const longestWords = words.slice(at, at + longest).map(p => p.w);
    return { total: words.length, changed, longest, longestWords, vi };
  }

  function parseCustom(text) {
    const map = new Map();
    for (const line of (text || '').split('\n')) {
      const m = line.normalize('NFC').match(/^\s*([\p{L}\p{M}'’]+)\s*(?:=>|->|=|→|⇒|:)\s*(\S.*?)\s*$/u);
      if (m) map.set(m[1].toLowerCase().replace(/’/g, "'"), m[2].toLowerCase());
    }
    return map;
  }

  return {
    analyse, plan, toText, stats, shown, applyCase, parseCustom, ruleSpelling, syllables, rawSyllables, stacked,
    language, LEVELS,
  };
})();
if (typeof module !== 'undefined') module.exports = Respell;
