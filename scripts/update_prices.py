"""Fetch the complete Aurora 21 price snapshot. Use only Python's standard library."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
import json
import time

ROOT = Path(__file__).resolve().parents[1]
def fetch(page):
    url = f'https://21.aurcdn.com/bin/api/players?minRating=76&page={page}'
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={'User-Agent':'Aurora-SBC-price-sync/1'}), timeout=30) as response:
                data = json.load(response)
            if data['page'] != page:
                raise ValueError('Unexpected page number')
            return data
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(2 ** (attempt + 1))

def main():
    first = fetch(1)
    cards = {}
    def collect(page):
        if page['total'] != first['total']:
            raise ValueError('Catalogue changed during refresh')
        for card in page['players']:
            quote = card.get('price') or {}
            buy, estimate = quote.get('lowestBuyNow'), quote.get('estimate')
            if any(v is not None and (type(v) is not int or v < 0) for v in (buy, estimate)):
                raise ValueError('Invalid coin amount')
            cards[str(card['id'])] = [buy or None, estimate or None]
    collect(first)
    with ThreadPoolExecutor(max_workers=4) as pool:
        for page in pool.map(fetch, range(2, first['pages'] + 1)):
            collect(page)
    if not cards or len(cards) != first['total']:
        raise ValueError('Incomplete catalogue; keeping previous snapshot')
    snapshot = {'updatedAt':datetime.now(timezone.utc).isoformat(), 'count':len(cards), 'cards':cards}
    temporary = ROOT / 'prices.json.tmp'
    temporary.write_text(json.dumps(snapshot, separators=(',',':')), encoding='utf-8')
    temporary.replace(ROOT / 'prices.json')
    print(f'Updated {len(cards)} price records')

if __name__ == '__main__':
    main()
