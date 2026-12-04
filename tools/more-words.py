"""Makes loi-dong-am/more-words.js: extra sound-alike spellings for the most common English words.

Each spelling changes a word in a common way (c -> k, ee -> ea, er -> ur, a doubled consonant after a short vowel...)
and is kept only when espeak-ng reads it with the same sounds as the word. espeak-ng only stands in for Suno, so the
list also leaves out words with two pronunciations (live, read, wind...) and spellings that look odd.

Needs espeak-ng (apt install espeak-ng) and wordfreq (pip install -r tools/requirements.txt).
Run: python tools/more-words.py; with --check it only says whether the file is still what it would make (CI).
"""
import json
import os
import re
import subprocess
import sys

from wordfreq import top_n_list

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'loi-dong-am', 'more-words.js')
TOP = 8000

# (name, pattern, replacement), each applied at one place at a time.
CHANGES = [
    ('ph', r'ph', 'f'), ('ck', r'ck', 'k'), ('c>k', r'c(?=[aoulrt]|$)', 'k'), ('c>s', r'c(?=[eiy])', 's'),
    ('qu', r'qu', 'kw'), ('x', r'x', 'ks'), ('wh', r'^wh', 'w'), ('kn', r'^kn', 'n'), ('wr', r'^wr', 'r'),
    ('mb', r'mb$', 'm'), ('tch', r'tch', 'ch'), ('dge', r'dge', 'j'), ('s>z', r'(?<=[aeiouy])s(?=[aeiouy])', 'z'),
    ('se>z', r'(?<=[aeiouy])se$', 'z'), ('s$>z', r'(?<=[bdglmnrv])s$', 'z'),
    ('es>z', r'(?<=[aeiouy][bdglmnrv])es$', 'z'), ('ss', r'(?<=[aeiou])s$', 'ss'), ('ce>ss', r'(?<=[aeiou])ce$', 'ss'),
    ('ce>se', r'(?<=[aeiou])ce$', 'se'), ('dbl', r'(?<=[aeiou])([bdfgklmnprtvz])(?=[aeiouy])', r'\1\1'),
    ('dblc', r'(?<=[aeiou])(?<![aeiou][aeiou])([bdfgmnpstvz])(?=[bcdfgjklmnpqstvz])', r'\1\1'),
    ('ll>l', r'll$', 'l'), ('ed>d', r'(?<=[aeiouy][bglmnrvz])ed$', 'd'),
    ('ed>t', r'(?:(?<=[kpfsx])|(?<=ch)|(?<=sh))ed$', 't'), ('ee>ea', r'ee', 'ea'), ('ea>ee', r'ea', 'ee'),
    ('ie>ee', r'ie', 'ee'), ('ei>ee', r'ei', 'ee'), ('y>ie', r'(?<=[^aeiou])y$', 'ie'), ('y>ee', r'(?<=[^aeiou])y$', 'ee'),
    ('y>ey', r'(?<=[^aeiou])y$', 'ey'), ('y>ye', r'^([^aeiou]+)y$', r'\1ye'), ('y>ie1', r'^([^aeiou]+)y$', r'\1ie'),
    ('y>i', r'(?<=[^aeiou])y(?=[^aeiou])', 'i'), ('igh>y', r'igh', 'y'), ('igh>ie', r'igh', 'ie'),
    ('ight>ite', r'ight', 'ite'), ('i_e>y_e', r'i(?=[^aeiouy]e$)', 'y'), ('a_e>ay', r'a([^aeiouy])e$', r'ay\1'),
    ('a_e>ai', r'a([^aeiouy])e$', r'ai\1'), ('o_e>oa', r'o([^aeiouy])e$', r'oa\1'), ('u_e>oo', r'u([^aeiouy])e$', r'oo\1'),
    ('ow>oe', r'ow$', 'oe'), ('ow>o', r'ow$', 'o'), ('ou>ow', r'ou', 'ow'), ('ou>u', r'ou', 'u'), ('ou>oo', r'ou', 'oo'),
    ('oo>u', r'oo', 'u'), ('oo>ew', r'oo', 'ew'), ('ew>oo', r'ew', 'oo'), ('ai>ay', r'ai', 'ay'),
    ('oa>o_e', r'oa([^aeiouy])$', r'o\1e'), ('er>ur', r'er', 'ur'), ('ir>ur', r'ir', 'ur'),
    ('ur>er', r'ur', 'er'), ('wor>wur', r'wor', 'wur'), ('ear>er', r'ear', 'er'), ('au>aw', r'au', 'aw'), ('al>awl', r'^([^aeiou]*)all', r'\1awll'), ('alk', r'alk', 'awk'), ('o$>oh', r'(?<=[^aeiou])o$', 'oh'),
    ('o$>oe', r'(?<=[^aeiou])o$', 'oe'), ('le>ul', r'(?<=[^aeiou])le$', 'ul'), ('le>el', r'(?<=[^aeiou])le$', 'el'),
    ('tion', r'tion', 'shun'), ('sion', r'(?<=[aeiou])sion', 'zhun'), ('ture', r'ture$', 'chur'), ('ous', r'ous$', 'us'),
    ('ng>ng', r'ong$', 'awng'), ('o>aw', r'^([^aeiou]+)o(?=(ng|ss|ff|ft|st|th)$)', r'\1aw'), ('ve', r'(?<=[ai])ve$', 'v'),
    ('one', r'one$', 'un'), ('eo', r'eo', 'e'), ('ue>oo', r'ue$', 'oo'),
]
CHANGES = [(n, re.compile(p), r) for n, p, r in CHANGES]

# Changes that look natural cost 1; others cost more and are used only when nothing better is found.
NATURAL = set('''ph ck c>k qu x wh kn wr mb tch dge s>z se>z s$>z es>z ed>d ed>t ee>ea ea>ee ie>ee ei>ee y>ie y>ee
y>ye y>ie1 igh>y igh>ie ight>ite i_e>y_e a_e>ay o_e>oa u_e>oo ow>oe ou>ow ew>oo ai>ay er>ur ir>ur wor>wur ear>er
au>aw al>awl alk o$>oh le>ul tion sion ture ous o>aw ng>ng ll>l dbl dblc ue>oo ve'''.split())
COST = {'a_e>ai': 2, 'le>el': 2, 'ss': 3, 'ce>ss': 2, 'ce>se': 2, 'y>ey': 2, 'oa>o_e': 2,
        'ur>er': 2, 'o$>oe': 2, 'one': 2, 'oo>ew': 3, 'ow>o': 3, 'ou>u': 3,
        'eo': 3, 'y>i': 3}
# Spelled one way, said two ways: no spelling can be right for both.
TWO_WAYS = set('''live lives read lead leads wind winds tear tears close closed closes use used uses bow bows row rows
wound minute object objects present presents record records refuse desert deserts does moped polish produce project
projects permit permits content contract conduct convict separate estimate graduate house houses excuse abuse reading
leading winding sow sewer bass dove invalid entrance console compact perfect progress rebel rebels subject subjects
suspect suspects increase decrease address addresses advocate alternate attribute contrast insult deliberate
appropriate associate duplicate elaborate moderate approximate articulate intimate predicate august job number agape
axes buffet coax colon combine compound conflict consult converse defect digest discount extract import incense insert
invite learned lima mobile multiply overall pasty proceeds recount refund reject relay repent resume sake second
slough tarry tower unionized wicked'''.split())
# Long vowels some changes rely on, as espeak-ng writes them.
NEEDS = {'i_e>y_e': 'aɪ', 'igh>y': 'aɪ', 'igh>ie': 'aɪ', 'a_e>ay': 'eɪ', 'a_e>ai': 'eɪ', 'o_e>oa': 'oʊ', 'u_e>oo': 'uː'}
# Differences between two espeak-ng readings that are not heard when sung.
SAME = [('ᵻ', 'ɪ'), ('ɐ', 'ə'), ('ʌ', 'ə'), ('ɜɹ', 'ɚ'), ('ɜ', 'ɚ'), ('əɹ', 'ɚ'), ('θ', 'ð'), ('ɾ', 't'), ('ɔ', 'ɑ'),
        ('oɹ', 'ɔɹ'), ('ʊɹ', 'ɔɹ'), ('nts', 'nz'), ('lts', 'lz')]


def espeak(strings):
    """espeak-ng's IPA for each string."""
    strings = sorted(set(strings))
    out = {}
    for i in range(0, len(strings), 5000):
        chunk = strings[i:i + 5000]
        lines = subprocess.run(['espeak-ng', '-q', '-v', 'en-us', '--ipa'], input='\n'.join(s + '.' for s in chunk),
                               capture_output=True, text=True, check=True).stdout.split('\n')
        lines = [line.strip() for line in lines if line.strip()]
        if len(lines) != len(chunk):
            sys.exit('espeak-ng gave a different number of lines; try a newer espeak-ng')
        out.update(zip(chunk, lines))
    return out


def sounds(ipa):
    p = re.sub(r'[ˈˌː\s]', '', ipa)
    for a, b in SAME:
        p = p.replace(a, b)
    return p


def variants(word):
    """Every spelling one or two changes away, with the names of the changes."""
    found = {}
    frontier = [(word, ())]
    for _ in range(2):
        nxt = []
        for w, names in frontier:
            for name, pat, rep in CHANGES:
                for m in pat.finditer(w):
                    new = w[:m.start()] + m.expand(rep) + w[m.end():]
                    if new != word and new not in found:
                        found[new] = names + (name,)
                        nxt.append((new, names + (name,)))
        frontier = nxt
    return found


def short_first_vowel(ipa):
    p = ipa.replace('ˈ', '').replace('ˌ', '')
    for i, ch in enumerate(p):
        if ch in 'aeiouɪɛæəɑʊɔɚʌɐᵻ':
            return (p[i:i + 2] not in ('aɪ', 'aʊ', 'eɪ', 'oʊ', 'ɔɪ') and ch in 'ɪɛæɑʊʌ'
                    and (ch == 'ɑ' or p[i + 1:i + 2] != 'ː'))
    return False


def looks_right(word, spelling, names, ipa):
    if re.search(r'(.)\1\1', spelling) or re.search(r'([bcdgkmnprtvj])\1$', spelling):
        return False
    if re.search(r'(aa|ii|uu|yy|hh|ww|jj|kk|vv|xx|qq)', spelling) or len(spelling) - len(word) > 3:
        return False
    # New vowel pairs only of the kinds readers know (ee, oa, ay...), never eu, ae, ao.
    pairs = set(re.findall(r'(?=([aeiou]{2}))', spelling)) - set(re.findall(r'(?=([aeiou]{2}))', word))
    if pairs - {'ee', 'ea', 'oa', 'oo', 'ai', 'ie', 'oe', 'ue'}:
        return False
    if ('dbl' in names or 'dblc' in names) and not short_first_vowel(ipa):
        return False
    if 'dblc' in names:  # went -> wennt, only in one-syllable words
        if len(re.findall(r'[aeiouy]+', re.sub(r'e$', '', word))) != 1 or re.search(r'(nn[kg]|ll|rr)', spelling):
            return False
        if re.search(r'([bdfgmnpt])\1[sz]$', spelling):
            return False
    if 'dbl' in names:  # river -> rivver, only after the first vowel and a single vowel letter
        m = re.search(r'([bdfgklmnprtvz])\1', spelling)
        if not m or len(re.findall(r'[aeiouy]+', spelling[:m.start()])) != 1:
            return False
        if m.start() < 2 or spelling[m.start() - 2] in 'aeiouy':
            return False
    if 'kn' in names and spelling.startswith('now'):  # known -> nown reads like "noun"
        return False
    if 'wr' in names and len(re.findall(r'[aeiouy]+', re.sub(r'e$', '', word))) > 1:  # writing -> riting
        return False
    return all(NEEDS[n] in ipa for n in names if n in NEEDS)


def main():
    words = [w for w in top_n_list('en', TOP) if re.fullmatch(r'[a-z]{2,}', w) and w not in TWO_WAYS]
    every = {w: variants(w) for w in words}
    ipa = espeak(words + [v for vs in every.values() for v in vs])
    rows = []
    for w in words:
        if not ipa[w]:
            continue
        ok = []
        for v, names in every[w].items():
            cost = sum(1 if n in NATURAL else COST.get(n, 99) for n in names)
            if cost < 99 and ipa[v] and sounds(ipa[v]) == sounds(ipa[w]) and looks_right(w, v, names, ipa[w]):
                ok.append((cost, abs(len(v) - len(w)), v, len(names)))
        if not ok:
            continue
        ok.sort()
        picked = [ok[0][2]]
        stronger = [t for t in ok if t[3] >= 2 and t[0] <= 3 and t[2] != picked[0]]
        if stronger:
            picked.append(stronger[0][2])
        rows.append(f"{w}:{','.join(picked)}")
    lines, line = [], ''
    for r in rows:
        if len(line) + len(r) + 1 > 118:
            lines.append(line)
            line = ''
        line += r + ';'
    lines.append(line)
    text = ('// Extra sound-alike spellings for common English words, made by tools/more-words.py: each changes the\n'
            '// spelling in a common way and was read by espeak-ng with the same sounds as the word. Do not edit by\n'
            '// hand; put fixes in engine.js (RESPELL, NO_MORE) or in the tool.\n'
            'const MORE_WORDS = `\n' + '\n'.join(lines) + '`;\n'
            "if (typeof module !== 'undefined') module.exports = MORE_WORDS;\n")
    write_or_check(OUT, text)
    print(len(rows), 'words ->', os.path.relpath(OUT, ROOT))


def write_or_check(path, text):
    """Writes the file, or with --check only compares it and fails when it differs."""
    if '--check' in sys.argv:
        with open(path, encoding='utf-8') as f:
            if f.read() != text:
                sys.exit(f'{os.path.relpath(path, ROOT)} is not what the tool makes now: run the tool and commit the file')
        return
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


if __name__ == '__main__':
    main()
