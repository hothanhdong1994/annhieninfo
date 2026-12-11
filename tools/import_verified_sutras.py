"""Import two revision-pinned, explicitly CC BY-SA Vietnamese Wikisource translations.

Never translate, rewrite, correct spelling or import the surrounding commentary.
"""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import json
import re
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'source-assets' / 'sutras'
RAW.mkdir(parents=True, exist_ok=True)
LICENSE = 'https://creativecommons.org/licenses/by-sa/4.0/'


def get(params):
    url = 'https://vi.wikisource.org/w/api.php?' + urllib.parse.urlencode(params)
    # Reproduce from pinned snapshots when already fetched; respect API rate limits.
    for path in RAW.glob('*-provenance.json'):
        provenance = json.loads(path.read_text(encoding='utf-8'))
        for key, suffix in [('apiUrl', 'parse'), ('revisionApiUrl', 'revision'), ('contributorsApiUrl', 'contributors'), ('historyApiUrl', 'history')]:
            if provenance.get(key) == url:
                cached = path.with_name(path.name.replace('provenance.json', suffix + '.json'))
                if cached.exists():
                    data = cached.read_bytes()
                    return json.loads(data), data, url
    request = urllib.request.Request(url, headers={'User-Agent': 'AnNhien/0.3 content provenance audit'})
    with urllib.request.urlopen(request, timeout=40) as response:
        data = response.read()
    return json.loads(data), data, url


class Blocks(HTMLParser):
    """Retain paragraph and poem line breaks, omit reference/edit UI text."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.current = None
        self.depth = 0
        self.items = []
        self.skip = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get('class', '').split()
        void = tag in ['br', 'img', 'hr', 'meta', 'link', 'input', 'wbr', 'source']
        if tag == 'br' and self.current is not None and not any(self.skip):
            self.current.append('\n')
        if void:
            return
        blocked = tag in ['sup', 'script', 'style'] or any(c in classes for c in ['mw-editsection', 'reference'])
        self.stack.append(tag)
        self.skip.append(blocked)
        if self.current is None and (tag == 'p' or (tag == 'div' and 'poem' in classes)):
            self.current = []
            self.depth = len(self.stack)

    def handle_endtag(self, tag):
        if tag not in self.stack:
            return
        position = len(self.stack) - 1 - self.stack[::-1].index(tag)
        if self.current is not None and position + 1 <= self.depth:
            lines = [' '.join(line.split()) for line in ''.join(self.current).split('\n')]
            text = '\n'.join(lines).strip()
            if text:
                self.items.append(text)
            self.current = None
        del self.stack[position:]
        del self.skip[position:]

    def handle_data(self, text):
        if self.current is not None and not any(self.skip):
            # HTML source formatting newlines are spaces; actual poem breaks come from <br>.
            self.current.append(re.sub(r'\s+', ' ', text))


SPECS = [
    {
        'id': 'a-di-da', 'title': 'Kinh A Di Đà', 'revision': 204409,
        'start': 'Tôi nghe như vầy:', 'end': 'lễ Phật mà đi.',
        'description': 'Toàn văn phần kinh chính trong bản dịch cộng đồng Wikisource; không kèm phụ lục Chú Vãng Sanh hoặc lời giải.',
        'excluded': 'Phụ lục Chú Vãng Sanh, lời dẫn trì chú và chú thích diễn nghĩa/diễn thơ sau kinh chính.',
    },
    {
        'id': 'pho-mon', 'title': 'Phẩm Phổ Môn', 'revision': 204406,
        'start': 'Lúc bấy giờ, Vô Tận Ý Bồ-tát', 'end': 'đều phát tâm Vô thượng Chánh đẳng Chánh giác.',
        'description': 'Toàn bộ phần văn xuôi và kệ của phẩm Phổ Môn trong bản dịch cộng đồng Wikisource; đây là một phẩm của Kinh Pháp Hoa.',
        'excluded': 'Ngự Chế Quán Thế Âm Phổ Môn Phẩm Kinh Tự đứng trước phẩm kinh và giao diện/giấy phép điều hướng sau phẩm.',
    },
]

books = []
for spec in SPECS:
    parsed, raw, api = get({'action': 'parse', 'oldid': spec['revision'], 'prop': 'text|wikitext|revid|displaytitle', 'format': 'json'})
    content = parsed['parse']
    wikitext = content['wikitext']['*']
    if 'bản dịch={{CC-BY-SA-4.0}}' not in wikitext:
        raise RuntimeError('Specific translation license missing: ' + spec['id'])
    flags = re.findall(r'ChatGPT|Gemini|Claude|AI-generated|machine.translat|trí tuệ nhân tạo', wikitext, re.I)
    if flags:
        raise RuntimeError('Review declared AI/machine translation before importing: ' + repr(flags))
    parser = Blocks()
    parser.feed(content['text']['*'])
    start = next(i for i, text in enumerate(parser.items) if text.startswith(spec['start']))
    end = next(i for i in range(start, len(parser.items)) if spec['end'] in parser.items[i])
    paragraphs = parser.items[start:end + 1]
    paragraphs[-1] = paragraphs[-1].split(spec['end'], 1)[0] + spec['end']
    if len(paragraphs) < 10:
        raise RuntimeError('Unexpected short extraction: ' + spec['id'])
    revision, revision_raw, revision_api = get({'action': 'query', 'revids': spec['revision'], 'prop': 'revisions', 'rvprop': 'ids|timestamp|user|comment', 'format': 'json'})
    contributors, contributors_raw, contributors_api = get({'action': 'query', 'titles': content['title'], 'prop': 'contributors', 'pclimit': 'max', 'format': 'json'})
    revisions, history_raw, history_api = get({'action': 'query', 'titles': content['title'], 'prop': 'revisions', 'rvprop': 'ids|timestamp|user|comment', 'rvlimit': 'max', 'format': 'json'})
    if 'continue' in contributors or 'continue' in revisions:
        raise RuntimeError('Contributor/history pagination needs explicit handling')
    history_flags = re.findall(r'ChatGPT|Gemini|Claude|AI-generated|machine.translat|trí tuệ nhân tạo', history_raw.decode('utf-8'), re.I)
    if history_flags:
        raise RuntimeError('Review AI attribution in history: ' + spec['id'])
    prefix = f"{spec['id']}-{spec['revision']}"
    for suffix, data in [('parse.json', raw), ('revision.json', revision_raw), ('contributors.json', contributors_raw), ('history.json', history_raw)]:
        (RAW / f'{prefix}-{suffix}').write_bytes(data)
    title = content['title']
    source_url = 'https://vi.wikisource.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'), safe=':')
    revision_url = 'https://vi.wikisource.org/w/index.php?oldid=' + str(spec['revision'])
    text_hash = hashlib.sha256(json.dumps(paragraphs, ensure_ascii=False, separators=(',', ':')).encode('utf-8')).hexdigest()
    provenance = {
        'sourceUrl': source_url, 'revisionUrl': revision_url,
        'historyUrl': 'https://vi.wikisource.org/w/index.php?' + urllib.parse.urlencode({'title': title, 'action': 'history'}),
        'apiUrl': api, 'revisionApiUrl': revision_api, 'contributorsApiUrl': contributors_api, 'historyApiUrl': history_api,
        'license': 'CC BY-SA 4.0', 'licenseUrl': LICENSE,
        'specificLicenseEvidence': 'Wikitext giấy phép dịch: bản gốc PD-old; bản dịch CC-BY-SA-4.0 và GFDL.',
        'parsePayloadSha256': hashlib.sha256(raw).hexdigest(),
        'sourceWikitextSha256': hashlib.sha256(wikitext.encode('utf-8')).hexdigest(),
        'paragraphsSha256': text_hash, 'paragraphCount': len(paragraphs),
        'excluded': spec['excluded'], 'declaredAiFlags': flags + history_flags,
        'qualityNote': 'Không thấy khai báo AI trong wikitext/lịch sử được kiểm tra; không phải chứng nhận không dùng AI hoặc đã được chuyên gia hiệu đính.',
        'changes': 'Chỉ bỏ UI, phần nằm ngoài kinh chính, chuẩn hóa khoảng trắng; giữ nguyên từ ngữ, dấu câu và xuống dòng kệ. Không sửa lỗi chữ của bản nguồn.',
    }
    (RAW / f'{prefix}-provenance.json').write_text(json.dumps(provenance, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    books.append({
        'id': spec['id'], 'title': spec['title'], 'translator': 'Cộng đồng Wikisource tiếng Việt',
        'source': 'Wikisource tiếng Việt · Bản dịch cộng đồng từ Hán văn',
        'sourceUrl': source_url, 'revisionUrl': revision_url, 'license': 'CC BY-SA 4.0', 'licenseUrl': LICENSE,
        'reviewedAt': '2026-11-13', 'description': spec['description'], 'paragraphs': paragraphs,
        'rightsNote': 'Bản dịch cộng đồng được nguồn cấp phép riêng CC BY-SA 4.0: ghi công, liên kết giấy phép và phiên bản nguồn; phần tái phân phối/phái sinh giữ cùng giấy phép. Đây không phải CC0 hoặc bản dịch được một vị thầy xác nhận. Đã bỏ phần ngoài kinh chính và chuẩn hóa khoảng trắng, không viết lại kinh.',
        'historyUrl': provenance['historyUrl'], 'sourceSha256': provenance['sourceWikitextSha256'], 'paragraphsSha256': text_hash,
    })
    print(spec['id'], 'paragraphs', len(paragraphs), 'characters', sum(map(len, paragraphs)), 'sha256', text_hash)
(ROOT / 'src/data/verified-sutras.json').write_text(json.dumps({'schemaVersion': 1, 'books': books}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
