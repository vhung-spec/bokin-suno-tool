"""Makes loi-dong-am/extra-words.js: which English words and spellings can take an extra letter.

The page adds an extra letter to English words the way the owner asked for Vietnamese (trồngg): the last consonant
twice, night -> nightt, luv -> luvv. This tool tries that on the most common words and on every spelling the page offers
for them and asks espeak-ng to read both. A one-syllable word takes one unless it is listed in "no" (read differently);
a longer word only when it is listed in "yes": read the same, and its last syllable is the stressed one (a doubled
letter after an unstressed syllable, after -> afterr, invites a reader to stress it). The same rule is in engine.js
(extraLetter); change both together.

Needs espeak-ng, wordfreq (pip install -r tools/requirements.txt) and Node. Run: python tools/extra-words.py; with
--check it only says whether the file is still what it would make (CI). Run it again after changing spellings in
engine.js or more-words.js: the spellings it tries are the page's own.
"""
import importlib.util
import json
import os
import re
import subprocess
from collections import Counter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'loi-dong-am', 'extra-words.js')

spec = importlib.util.spec_from_file_location('more_words', os.path.join(ROOT, 'tools', 'more-words.py'))
more = importlib.util.module_from_spec(spec)
spec.loader.exec_module(more)

DOUBLED = set('bdfgklmnprtvz')
# Read differently all the same, found by ear or by an earlier test.
REVIEWED = {'whom'}


VOWELS = 'aeiouɪɛæəɑʊɔɚʌɐᵻɜ'


def syllables(s):
    return len(re.findall(r'[aeiouy]+', s))


def extra_letter(s):
    """The spelling with its last letter twice, or None, before the lists (same rule as extraLetter in engine.js)."""
    if not re.fullmatch(r'[a-z]+', s) or not syllables(s):
        return None
    last, before = s[-1], s[-2:-1]
    if last not in DOUBLED or before == last or (last == 'g' and before == 'n') or (last == 'k' and before == 'c'):
        return None
    # one doubled letter is enough (annd, not anndd), and z doubles only after a vowel (izz, not belzz)
    if re.search(r'([b-df-hj-np-tv-z])\1', s) or (last == 'z' and before not in 'aeiouy'):
        return None
    return s + last


def page_spellings(words):
    """Every spelling the page offers for each word (not the split ones, not the extra letters)."""
    script = r'''
const R = require(process.argv[1]);
const words = require('fs').readFileSync(0, 'utf8').split('\n').filter(Boolean);
const out = {};
for (const w of words) {
  const alts = R.analyse(w, { lang: 'en', method: 'respell', homophones: true, custom: new Map() })[0].parts[0].alts || [];
  out[w] = alts.filter(a => !/^(split|stack|extra)/.test(a.kind)).map(a => a.text.toLowerCase());
}
process.stdout.write(JSON.stringify(out));
'''
    engine = os.path.join(ROOT, 'loi-dong-am', 'engine.js')
    res = subprocess.run(['node', '-e', script, engine], input='\n'.join(words), capture_output=True, text=True,
                         check=True)
    return json.loads(res.stdout)


def last_stressed(ipa):
    """Whether the last syllable carries the stress in espeak-ng's reading."""
    p = ipa.replace('ː', '')
    k = max(p.rfind('ˈ'), p.rfind('ˌ'))
    return k >= 0 and len(re.findall(f'[{VOWELS}]+', p[k + 1:])) == 1


def lines_of(words):
    lines, line = [], ''
    for w in words:
        if len(line) + len(w) + 1 > 116:
            lines.append(line.rstrip())
            line = ''
        line += w + ' '
    lines.append(line.rstrip())
    return '\n'.join(lines)


def main():
    words = [w for w in more.top_n_list('en', more.TOP) if re.fullmatch(r'[a-z]{2,}', w) and w not in more.TWO_WAYS]
    spellings = page_spellings(words)
    bases = sorted({b for w in words for b in [w] + spellings.get(w, []) if extra_letter(b)})
    ipa = more.espeak(bases + [extra_letter(b) for b in bases])
    no, yes, tried = [], [], Counter()
    for b in bases:
        same = bool(ipa[b]) and more.sounds(ipa[extra_letter(b)]) == more.sounds(ipa[b])
        tried[(syllables(b) == 1, same)] += 1
        if syllables(b) == 1 and (not same or b in REVIEWED):
            no.append(b)
        elif syllables(b) > 1 and same and last_stressed(ipa[b]):
            yes.append(b)
    print(f'one syllable: {tried[(True, False)]} of {tried[(True, False)] + tried[(True, True)]} read differently; '
          f'longer: {len(yes)} of {tried[(False, False)] + tried[(False, True)]} take one')
    text = ('// Which English words and spellings can take an extra last letter (night -> nightt), as espeak-ng reads\n'
            '// them; made by tools/extra-words.py. Do not edit by hand.\n'
            'const EXTRA_WORDS = {\n'
            '  // one syllable, read differently with it\n  no: `\n' + lines_of(no) + '`,\n'
            '  // longer, read the same with it\n  yes: `\n' + lines_of(yes) + '`,\n};\n'
            "if (typeof module !== 'undefined') module.exports = EXTRA_WORDS;\n")
    more.write_or_check(OUT, text)
    print(os.path.relpath(OUT, ROOT), len(text.encode()), 'bytes')


if __name__ == '__main__':
    main()
