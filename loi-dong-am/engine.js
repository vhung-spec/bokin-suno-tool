// Lời Đồng Âm engine: rewrites English lyrics so every word is spelled differently but sung the same.
// Runs in the browser (loaded by index.html, defines the global Respell) and in Node (module.exports) for the tests.
const Respell = (() => {
  // Sound-alike spellings, best first. Every entry is meant to be sung exactly like the word.
  const RESPELL_SRC = `
you:yoo,yu;your:yor;you're:yur;yours:yorz;you'll:yool;you've:yoov;me:mee;he:hee;she:shee;they:thay;
of:uv;is:iz;was:wuz;his:hiz;has:haz;as:az;are:ar;were:wur;her:hur;what:wut,whut;when:wen;where:whair;
who:hoo;whose:hooz;there:thair;their:thair;they're:thair;would:wud;one:wun;once:wunce;some:sum;come:kum;
comes:kumz;coming:kumming;become:bekum;love:luv;loves:luvz;loved:luvd;lover:luvver;lovers:luvverz;
lovely:luvly;loving:luvving;above:abuv;because:becuz,bekuz;enough:enuff;tough:tuff;rough:ruff;though:tho;
through:thru;thought:thawt;brought:brawt;taught:tawt;caught:kawt;night:nite;nights:nites;tonight:tonite;
light:lite;lights:lites;bright:brite;right:rite;sight:site;might:mite;fight:fite;delight:delite;heart:hart;
hearts:harts;knew:nu;knows:noze;new:nu;our:owr;hour:owr;here:heer;hear:heer;dear:deer;near:neer;year:yeer;
years:yeerz;tears:teerz;fear:feer;clear:kleer;please:pleez;sleep:sleap;dream:dreem;dreams:dreemz;
believe:beleeve;peace:peese;holy:holee;rain:rane;days:dayz;praise:prayz;grace:grayce;amazing:amayzing;
place:playce;face:fayce;name:naym;same:saym;came:kaym;gave:gayv;save:sayv;saved:sayvd;said:sed;says:sez;
again:agen;friend:frend;friends:frendz;heaven:hevven;heavenly:hevvenly;heavens:hevvenz;ready:reddy;
head:hed;dead:ded;death:deth;breath:breth;every:evry;everything:evrything;everyone:evrywun;
everybody:evrybody;many:menny;any:enny;money:munny;honey:hunny;country:kuntry;young:yung;touch:tutch;
trouble:trubble;double:dubble;does:duz;done:dun;don't:dont;can't:cant;won't:wont;it's:its;that's:thats;
what's:wuts;let's:lets;there's:thairz;world:wurld;worlds:wurldz;word:wurd;words:wurdz;work:wurk;girl:gurl;
earth:urth;learn:lern;first:furst;bird:burd;birds:burdz;mother:muther;brother:bruther;other:uther;
another:anuther;nothing:nuthing;something:sumthing;wonder:wunder;wonderful:wunderful;mountain:mountin;
mountains:mountinz;fountain:fountin;shepherd:shepperd;shepherds:shepperdz;christmas:krissmas,chrismas;
jesus:jeezus;glory:glorey;angel:aynjel;angels:aynjelz;savior:sayvior;saviour:sayvior;receive:reseeve;
merry:merrie;happy:happie;calm:kahm;call:kawl;fall:fawl;small:smawl;tall:tawl;walk:wawk;talk:tawk;
child:chyld;mild:myld;wild:wyld;tender:tendur;virgin:vurgin;round:rownd;around:arownd;ground:grownd;
sound:sownd;found:fownd;out:owt;about:abowt;loud:lowd;proud:prowd;cloud:klowd;clouds:klowdz;mouth:mowth;
south:sowth;blue:bloo;true:troo,tru;do:doo;move:moov;prove:proov;lose:looz;choose:chooz;truth:trooth;
beautiful:byootiful;beauty:byooty;music:myoozik;eyes:eyez;high:hy;sky:skye;cry:kry;time:tyme;
times:tymes;life:lyfe;alive:alyve;fire:fyre;shine:shyne;line:lyne;mind:mynd;find:fynd;kind:kynd;
behind:behynd;side:syde;ride:ryde;wide:wyde;hide:hyde;smile:smyle;while:whyle;rise:ryze;wise:wyze;
white:whyte;like:lyke;goodbye:goodby;cold:kold;alone:aloan;boat:bote;coat:kote;only:onlee;baby:baybee;
lady:laydee;crazy:crayzee;easy:eezy;pretty:pritty;river:rivver;ever:evver;never:nevver;forever:forevver;
whatever:wutevver;cover:kuvver;lonely:lonelee;sorry:sorrie;story:storee;worry:wurry;hurry:hurree;
carry:karry;mary:mairy;city:sitty;pity:pitty;susanna:suzanna;knee:nee;knees:neez;clementine:klementine;
sunshine:sunshyne;before:befor;more:moar;shore:shoar;sure:shur;pure:pyoor;wrong:rong;bless:bles;
faith:fayth;saint:saynt;joyful:joyfull;triumphant:triumfant;ye:yee;herald:herrald;newborn:nuborn;
mercy:mersy;sinners:sinnerz;star:starr;stars:starz;arms:armz;will:wil;can:kan;from:frum;have:hav;
give:giv;this:thiss;feel:feal;bells:belz;jingle:jingel;blind:blynd;lost:lawst;precious:preshus;appear:appeer;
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
rough:ruff;turn:tern;horse:hoarse`;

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

  // Vietnamese syllables (tieng-viet.js).
  // Extra letter (the owner asked for it after the Vietnamese one, trồngg): the last consonant twice, night -> nightt,
  // luv -> luvv. A one-syllable word or spelling takes one unless espeak-ng read it differently (EXTRA.no); a longer one
  // only when listed (EXTRA.yes: read the same, last syllable stressed). Lists from tools/extra-words.py, same rule.
  const EXTRA = typeof EXTRA_WORDS !== 'undefined' ? EXTRA_WORDS
    : typeof require === 'function' ? require('./extra-words.js') : { no: '', yes: '' };
  const NO_EXTRA = new Set(EXTRA.no.split(/\s+/).filter(Boolean));
  const YES_EXTRA = new Set(EXTRA.yes.split(/\s+/).filter(Boolean));
  function extraLetter(s) {
    if (!s || !/^[a-z]+$/.test(s)) return null;
    const last = s.slice(-1), before = s.slice(-2, -1), groups = (s.match(/[aeiouy]+/g) || []).length;
    if (!'bdfgklmnprtvz'.includes(last) || before === last || (last === 'g' && before === 'n') ||
      (last === 'k' && before === 'c') || !groups) return null;
    // one doubled letter is enough (annd, not anndd), and z doubles only after a vowel (izz, not belzz)
    if (/([b-df-hj-np-tv-z])\1/.test(s) || (last === 'z' && !/[aeiouy]/.test(before))) return null;
    return (groups === 1 ? !NO_EXTRA.has(s) : YES_EXTRA.has(s)) ? s + last : null;
  }

  const VIET = typeof TiengViet !== 'undefined' ? TiengViet
    : typeof require === 'function' ? require('./tieng-viet.js') : null;

  const NO_RULES = new Set(('shepherd uphill haphazard loophole upholstery deny rely reply apply supply imply comply ' +
    'july ally multiply occupy over clover rover hover dover wound drought plaid said again certain captain ' +
    'bargain the and quiet come some done gone none one give live have shall friend friends put son won ton ' +
    'wind comes becomes ones whom wan naked stephen of colonel entry').split(' '));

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
    [/ound(s)?$/, 'ownd$1'],
    [/out(s)?$/, 'owt$1'],
    [/ieve(d|s)?$/, 'eeve$1'],
    [/ained$/, 'aynd'],
    [/^([^aeiouy]*)all(s|ing|ed)?$/, '$1awl$2'],
    [/^([^aeiouy]*)ie(ld|lds|f|fs|st|sts)$/, '$1ee$2'],
    [/^([^aeiouy]*)o([mnltdkz])e(s)?$/, '$1oa$2$3'],
    [/^([^aeiouy]*)i([bdfklmnptvz])e(s|d)?$/, '$1y$2e$3', w => !/^(giv|liv)/.test(w)],
    [/^([^aeiouy]*)a([bdklmnptvz])e(s|d)?$/, '$1ay$2$3', w => !/[td]ed$/.test(w)],
    [/^([^aeiouy]*[rljtdn])u([dlmnt])e(s)?$/, '$1oo$2$3'],
    [/^c(?=[alr]|o(?![uv]))/, 'k'],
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
  // Last resort for short words: a doubled final consonant keeps the vowel short (sun -> sunn, hot -> hott).
  const DOUBLE = /^([^aeiouy]*[aeiou])([bdfglmnpt])$/;

  function ruleSpelling(word) {
    if (word.length < 2 || NO_RULES.has(word) || !/^[a-z]+$/.test(word)) return null;
    let out = word;
    for (const [re, rep, when] of RULES) {
      if (!when || when(out)) out = out.replace(re, rep);
    }
    if (out === word && word.length <= 4) out = word.replace(DOUBLE, '$1$2$2');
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

  const isVowelAt = (p, i) => {
    const c = p[i], next = p[i + 1] || '';
    if (c === 'u' && p[i - 1] === 'q') return false;
    return 'aeiou'.includes(c) || (c === 'y' && i > 0 && !(next && 'aeiou'.includes(next)));
  };
  // Spans of sung vowels in a piece; a silent final e (make, loved, makes) is not one, a syllabic "-le" is.
  function vowelSpans(p) {
    const spans = [];
    for (let i = 0; i < p.length; i++) {
      if (!isVowelAt(p, i)) continue;
      const start = i;
      while (i + 1 < p.length && isVowelAt(p, i + 1)) i++;
      spans.push([start, i + 1]);
    }
    const lastSpan = spans[spans.length - 1];
    if (spans.length > 1 && lastSpan[1] - lastSpan[0] === 1 && p[lastSpan[0]] === 'e') {
      const tail = p.slice(lastSpan[0]);
      const before = p.slice(0, lastSpan[0]);
      const silent = (tail === 'e' && !/[^aeiouy]l$/.test(before))
        || (tail === 'es' && !/(s|x|z|ch|sh|[cg])$/.test(before))
        || (tail === 'ed' && !/[td]$/.test(before));
      if (silent) spans.pop();
    }
    return spans;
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
      if (!between) continue;
      if (between.length === 1) cuts.push(between === 'x' ? to : from);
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

  function syllables(word) {
    if (!HYPH || word.length < 3 || !/^[a-z]+$/.test(word)) return [word];
    // Every piece must be sung: one without a vowel joins its neighbour.
    return texSyllables(word).flatMap(vowelSyllables).reduce((out, piece) => {
      if (!/[aeiouy]/.test(piece) && out.length) out[out.length - 1] += piece;
      else if (out.length && !/[aeiouy]/.test(out[out.length - 1])) out[out.length - 1] += piece;
      else out.push(piece);
      return out;
    }, []);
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
    if (custom && custom.toLowerCase() === key) return list; // the user wants this word kept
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
    if (m) candidates(m[1], { method, homophones: false, noExtra: true }).forEach(c => add(c.text + m[2], c.kind, c.max));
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
    if (custom && custom.toLowerCase() === word) return list;
    if (custom) list.push({ text: custom, kind: 'custom' });
    // Vietnamese has no syllables to split: with spaces only, a syllable changes only at the strongest level.
    for (const c of VIET.candidates(word, opts.accent || '')) {
      if (c.text !== custom) list.push(opts.method === 'space' ? { ...c, max: true } : c);
    }
    return list;
  }

  function applyCase(orig, repl) {
    if (orig.length > 1 && orig === orig.toUpperCase() && /\p{Lu}/u.test(orig)) return repl.toUpperCase();
    if (/^\p{Lu}/u.test(orig)) return repl.charAt(0).toUpperCase() + repl.slice(1);
    return repl;
  }

  const WORD = /[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu;
  const isTagLine = line => /^\s*\[[^\]]*\]\s*$/.test(line);

  // 'vi' when enough of the words carry Vietnamese letters or tone marks, otherwise 'en'.
  function language(text) {
    if (!VIET) return 'en';
    const words = (text.normalize('NFC').match(WORD) || []);
    const marked = words.filter(w => VIET.isMarked(w)).length;
    return marked >= 2 && marked >= words.length * 0.15 ? 'vi' : 'en';
  }

  // In a Vietnamese song, which words are Vietnamese: those with Vietnamese letters, and those that could be a
  // Vietnamese syllable (anh, em, con) unless the nearest sure word is English ("..., baby oh my love"). Punctuation
  // between two words puts them further apart (BREAK words), so "mẹ, my love" reads my as English; a tie is Vietnamese.
  const BREAK = 3;
  function wordLanguages(words, breaks = []) {
    const sure = words.map(w => (VIET.isMarked(w) ? 'vi' : VIET.isSyllable(w) ? '' : 'en'));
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

  // Lyrics text -> lines of parts. A word part keeps its candidates and the chosen one (pick: -1 = unchanged).
  // opts.lang: 'auto' (the default), 'en' or 'vi'.
  function analyse(text, opts) {
    const lang = opts.lang && opts.lang !== 'auto' ? opts.lang : language(text);
    return text.normalize('NFC').replace(/\r\n?/g, '\n').split('\n').map(line => {
      if (isTagLine(line)) return { tag: true, parts: [{ s: line }] };
      const found = [...line.matchAll(WORD)];
      const breaks = found.map((m, k) => k > 0 && /[^\s'’-]/.test(line.slice(found[k - 1].index + found[k - 1][0].length, m.index)));
      const langs = lang === 'vi' && VIET ? wordLanguages(found.map(m => m[0].toLowerCase()), breaks) : found.map(() => 'en');
      const parts = [];
      let last = 0;
      found.forEach((m, k) => {
        let between = line.slice(last, m.index);
        // one-horse -> one horse, so the split syllables read the same way
        if (between === '-' && parts.length && opts.method && opts.method !== 'respell' && langs[k] === 'en' &&
          langs[k - 1] === 'en') between = ' ';
        if (between) parts.push({ s: between });
        const lower = m[0].toLowerCase();
        const alts = langs[k] === 'vi' ? vietCandidates(lower, opts) : candidates(lower, opts);
        parts.push({ w: m[0], lang: langs[k], alts, pick: -1 });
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

  function rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // The candidates a level may use, in the order to try them.
  function usable(p, level) {
    const idx = p.alts.map((a, i) => i).filter(i => level === 'max' || !p.alts[i].max);
    const rank = a => (MAX_RANK[a.kind] ?? 2) + (a.max ? 0.5 : 0);
    if (level === 'max') idx.sort((a, b) => rank(p.alts[a]) - rank(p.alts[b]) || a - b);
    return idx;
  }

  // Choose which words to change so that no run of untouched words is longer than the level allows.
  function plan(lines, level, seed) {
    const rand = rng(seed + 1);
    const words = lines.flatMap(l => l.parts.filter(p => p.w));
    words.forEach(p => {
      p.pick = -1;
      p.can = usable(p, level);
      p.order = p.can.length > 1 && seed > 0 ? Math.floor(rand() * Math.min(p.can.length, 2)) : 0;
    });
    const choose = p => { p.pick = p.can[p.order] ?? p.can[0]; };
    const maxRun = LEVELS[level] ?? 2;
    words.forEach(p => { if (p.alts[0] && p.alts[0].kind === 'custom') p.pick = 0; });
    if (maxRun === 0) {
      words.forEach(p => { if (p.can.length && p.pick < 0) choose(p); });
      return;
    }
    let lastChanged = -1;
    for (let i = 0; i < words.length; i++) {
      if (words[i].pick >= 0) { lastChanged = i; continue; }
      if (i - lastChanged <= maxRun) continue;
      let best = -1, bestScore = -Infinity;
      for (let j = lastChanged + 1; j <= i; j++) {
        const p = words[j];
        if (!p.can.length) continue;
        const score = KIND_SCORE[p.alts[p.can[0]].kind] + Math.min(p.w.length, 8) + (j - lastChanged) * 3 + rand() * 6;
        if (score > bestScore) { bestScore = score; best = j; }
      }
      if (best >= 0) { choose(words[best]); lastChanged = best; }
    }
  }

  const shown = p => (p.pick >= 0 ? applyCase(p.w, p.alts[p.pick].text) : p.w);

  function toText(lines) {
    return lines.map(l => l.parts.map(p => (p.w ? shown(p) : p.s)).join('')).join('\n');
  }

  function stats(lines) {
    let total = 0, changed = 0, run = 0, longest = 0, runWords = [], longestWords = [], vi = 0;
    for (const l of lines) {
      if (l.tag) continue;
      for (const p of l.parts) {
        if (!p.w) continue;
        total++;
        if (p.lang === 'vi') vi++;
        if (p.pick >= 0) { changed++; run = 0; runWords = []; continue; }
        run++;
        runWords.push(p.w);
        if (run > longest) { longest = run; longestWords = runWords.slice(); }
      }
    }
    return { total, changed, longest, longestWords, vi };
  }

  function parseCustom(text) {
    const map = new Map();
    for (const line of (text || '').split('\n')) {
      const m = line.normalize('NFC').match(/^\s*([\p{L}\p{M}'’]+)\s*(?:=|->|→|:)\s*(\S.*?)\s*$/u);
      if (m) map.set(m[1].toLowerCase().replace(/’/g, "'"), m[2]);
    }
    return map;
  }

  return {
    analyse, plan, toText, stats, shown, applyCase, parseCustom, ruleSpelling, syllables, stacked, language, LEVELS,
  };
})();
if (typeof module !== 'undefined') module.exports = Respell;
