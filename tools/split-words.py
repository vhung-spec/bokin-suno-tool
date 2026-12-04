"""Makes loi-dong-am/split-words.js: the common English words the "space" way must not split by spelling alone.

The page splits a word into syllables by spelling (TeX patterns, then a cut before a single consonant: o|pen, to|night).
Spelling cannot tell every (two syllables, ˈɛvɹi) from e|ve|ry, or a short stressed vowel (ve|ry, wo|men) from a long
one (ba|by, ho|ly). This tool asks espeak-ng to read each word the page splits:
- more pieces than espeak-ng hears syllables: "no", the word is not split;
- the first piece ends on its vowel, espeak-ng stresses it and reads it short: "closed", the cut moves one letter (or a
  "th", "sh"... pair) later (wom|en, fath|er), or "no" when that leaves a piece without a vowel of its own (bod|y), or
  changes how a letter is read (pre|cious: c before i; a|rea: ar).
engine.js (syllables) reads the lists. Needs espeak-ng 1.51, wordfreq (pip install -r tools/requirements.txt) and
Node. Run: python tools/split-words.py; with --check it only says whether the file is still what it would make (CI).
"""
import importlib.util
import json
import os
import re
import subprocess

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'loi-dong-am', 'split-words.js')

spec = importlib.util.spec_from_file_location('more_words', os.path.join(ROOT, 'tools', 'more-words.py'))
more = importlib.util.module_from_spec(spec)
spec.loader.exec_module(more)

TOP = 20000
VOWELS = 'aeiouɪɛæəɑʊɔɚʌɐᵻɜ'
DIPHTHONGS = ('aɪ', 'aʊ', 'eɪ', 'oʊ', 'ɔɪ')
LEADING = re.compile(r'^(th|sh|ch|ph|wh|ck|ng|gh|qu)')


def raw_syllables(words):
    """The page's split of each word by spelling alone."""
    script = r'''
const R = require(process.argv[1]);
const words = require('fs').readFileSync(0, 'utf8').split('\n').filter(Boolean);
const out = {};
for (const w of words) out[w] = R.rawSyllables(w);
process.stdout.write(JSON.stringify(out));
'''
    engine = os.path.join(ROOT, 'loi-dong-am', 'engine.js')
    res = subprocess.run(['node', '-e', script, engine], input='\n'.join(words), capture_output=True, text=True,
                         check=True)
    return json.loads(res.stdout)


def heard(ipa):
    """How many syllables espeak-ng reads; fire and hour (aɪɚ, aʊɚ) count as one, as the page splits them."""
    p = re.sub(r'[ˈˌː]', '', ipa)
    p = re.sub('(' + '|'.join(DIPHTHONGS) + ')ɚ', r'\1', p)
    p = re.sub('|'.join(DIPHTHONGS), 'D', p)
    return len(re.findall(f'[{VOWELS}D]|.̩', p))


def short_and_stressed(ipa):
    """Whether espeak-ng stresses the first syllable and reads its vowel short."""
    i = next((k for k, ch in enumerate(ipa) if ch in VOWELS), None)
    if i is None or 'ˈ' not in ipa[:i]:
        return False
    return ipa[i:i + 2] not in DIPHTHONGS and ipa[i] in 'ɪɛæɑʊʌ' and (ipa[i] == 'ɑ' or ipa[i + 1:i + 2] != 'ː')


def closed(pieces):
    """The pieces with the first cut moved past the next consonant, or None when that would change the reading."""
    first, second = pieces[0], pieces[1]
    m = LEADING.match(second)
    n = len(m.group(1)) if m else 1
    moved, rest = second[:n], second[n:]
    # a vowel, or an r, w, y that would join the vowel before it (ar|ea, ow|er)
    if moved[-1] in 'aeiouyrwy' or not re.search('[aeiouy]', rest) or re.fullmatch(r'y|ys|ies?|e[sd]?', rest):
        return None
    # c and g before e, i, y are soft; ci, si, ti before a vowel read sh (pre|cious, na|tion); x reads ks
    if (moved in 'cg' and rest[0] in 'eiy') or (moved in 'cst' and re.match('i[aeiou]', rest)) or moved == 'x':
        return None
    return [first + moved, rest] + pieces[2:]


def main():
    words = [w for w in more.top_n_list('en', TOP) if re.fullmatch(r'[a-z]{3,}', w)]
    split = {w: p for w, p in raw_syllables(words).items() if len(p) > 1}
    ipa = more.espeak(list(split))
    no, moved = [], []
    for w, pieces in split.items():
        if not ipa[w]:
            continue
        if len(pieces) > heard(ipa[w]):
            no.append(w)
        elif re.fullmatch(r'[^aeiouy]*[aeiou]', pieces[0]) and short_and_stressed(ipa[w]):
            (moved if closed(pieces) else no).append(w)
    no.sort()
    moved.sort()
    print(f'{len(split)} words split by spelling: {len(no)} not split, {len(moved)} cut later')
    text = ('// Common English words the "space" way does not split by spelling alone, as espeak-ng reads them; made by\n'
            '// tools/split-words.py. Do not edit by hand.\n'
            'const SPLIT_WORDS = {\n'
            '  // not split\n  no: `\n' + more_lines(no) + '`,\n'
            '  // the first cut one letter later\n  closed: `\n' + more_lines(moved) + '`,\n};\n'
            "if (typeof module !== 'undefined') module.exports = SPLIT_WORDS;\n")
    more.write_or_check(OUT, text)
    print(os.path.relpath(OUT, ROOT), len(text.encode()), 'bytes')


def more_lines(words):
    lines, line = [], ''
    for w in words:
        if len(line) + len(w) + 1 > 116:
            lines.append(line.rstrip())
            line = ''
        line += w + ' '
    lines.append(line.rstrip())
    return '\n'.join(lines)


if __name__ == '__main__':
    main()
