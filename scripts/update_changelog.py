"""Generate the public version log from main's first-parent history."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
REPO = 'ryanlsa/aurora-sbc1'
GITHUB = f'https://github.com/{REPO}'
PUBLISH_SUBJECT = 'Update generated solver changelog'


def run(*args):
    return subprocess.check_output(args, cwd=ROOT, text=True).rstrip('\n')


def github(path):
    return json.loads(run('gh', 'api', f'repos/{REPO}/{path}'))


def summary(text):
    """Prefer a named patch notes or summary section when one is supplied."""
    match = re.search(r'^#{1,6}\s+(?:patch notes|summary|what changed)\s*:?\s*\n', text, re.I | re.M)
    if match:
        text = re.split(r'^#{1,6}\s+', text[match.end():], maxsplit=1, flags=re.M)[0]
    else:
        text = text.strip().split('\n\n', 1)[0]
    lines = [re.sub(r'^\s*[-*]\s+', '', line.strip()) for line in text.splitlines()]
    return [line for line in lines if line and not line.startswith(('<!--', '#'))]


def main(ref):
    notes = json.loads((ROOT / 'docs/patch-notes.json').read_text())
    raw = run('git', 'log', '--first-parent', '--format=%H%x1f%cI%x1f%s%x1f%b%x1e', ref)
    entries = []
    seen_prs = set()
    for record in raw.split('\x1e'):
        if not record.strip():
            continue
        sha, date, subject, body = record.strip('\n').split('\x1f', 3)
        short = sha[:7]
        files = run('git', 'diff-tree', '--first-parent', '-m', '--root', '--no-commit-id',
                    '--name-only', '-r', sha).splitlines()
        if subject == PUBLISH_SUBJECT and set(files) == {'CHANGELOG.md'}:
            continue

        pr = None
        known = notes.get(short) or notes.get(f'title:{subject}')
        match = re.match(r'Merge pull request #(\d+)\b', subject)
        squash = re.search(r'\(#(\d+)\)$', subject)
        if match or squash:
            pr = int((match or squash).group(1))
            known = notes.get(f'pr-{pr}', known)
        price = set(files) == {'prices.json'}
        if not known and not price and not pr and os.environ.get('GH_TOKEN'):
            linked = github(f'commits/{sha}/pulls')
            pr = next((item['number'] for item in linked
                       if item['merged_at'] and item['base']['ref'] == 'main'), None)

        if pr in seen_prs:
            continue
        if pr:
            seen_prs.add(pr)
        if known:
            title, *details = known
        elif price:
            title, details = 'Aurora market price refresh', ['Published an updated card price and listing snapshot.']
        elif pr and os.environ.get('GH_TOKEN'):
            info = github(f'pulls/{pr}')
            if not info['merged_at'] or info['base']['ref'] != 'main':
                pr = None
                title, details = subject, summary(body)
            else:
                title, details = info['title'], summary(info['body'] or '') or summary(body)
        else:
            title, details = (summary(body) or [subject])[0], [] if match else summary(body)
            if not match:
                title = subject
        if not details and files:
            details = ['Updated ' + ', '.join(f'`{name}`' for name in dict.fromkeys(files)) + '.']

        version = f'PR #{pr}' if pr else short
        url = f'{GITHUB}/pull/{pr}' if pr else f'{GITHUB}/commit/{sha}'
        entries.extend([f'## {date[:10]} · {title.strip()}', '', *[f'- {line}' for line in details],
                        '', f'[GitHub {version}]({url})', ''])

    header = ['# SBC Lab version history', '',
              'Updates to the solver on the main branch, newest first. Each entry links to its pull request or commit.',
              '', f'[Open pull requests]({GITHUB}/pulls)', '']
    (ROOT / 'CHANGELOG.md').write_text('\n'.join(header + entries) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ref', default='HEAD')
    main(parser.parse_args().ref)
