"""Audit Vietnamese SuttaCentral texts without guessing their licence.

Run with Python 3.10+; standard library only. UTF-8 output. This importer
records official metadata and hashes, and links to legacy texts whose
redistribution rights have not been individually confirmed. It deliberately
does not turn SuttaCentral's general CC0 policy into a legacy-text licence.
No model is used to generate, translate or rewrite scripture.
"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
POLICY = "https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/en/site/licensing_root-en-site.json"
PUBLICATIONS = "https://raw.githubusercontent.com/suttacentral/bilara-data/published/_publication.json"
AUTHOR = "minh_chau"
CANDIDATES = [
    "snp1.8", "kp6", "snp2.4", "sn56.11", "sn22.59",
    "mn10", "dn31", "mn131", "mn118", "mn61",
]
EDITORIAL_KEYWORDS = {
    "snp1.8": ["từ bi", "metta"],
    "kp6": ["ratana", "tam bảo"],
    "snp2.4": ["hạnh phúc", "mangala"],
    "sn56.11": ["chuyển pháp luân", "dhammacakkappavattana"],
    "sn22.59": ["vô ngã tướng", "anattalakkhana"],
    "mn10": ["tứ niệm xứ", "satipatthana"],
    "dn31": ["thi ca la việt", "sigalovada", "gia đình"],
    "mn131": ["nhất dạ hiền giả", "baddhekaratta"],
    "mn118": ["hơi thở", "anapanasati"],
    "mn61": ["la hầu la", "ambalatthika rahulovada"],
}


def fetch(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "AnNhien-SourceAudit/1.0"})
    with urllib.request.urlopen(request, timeout=40) as response:
        return response.read()


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def inspect(uid: str) -> dict:
    api = f"https://suttacentral.net/api/suttas/{uid}/{AUTHOR}?lang=vi"
    try:
        raw = fetch(api)
        data = json.loads(raw.decode("utf-8"))
        text = data.get("translation") or {}
        html = text.get("text") or ""
        if text.get("lang") != "vi" or text.get("author_uid") != AUTHOR or not html:
            raise ValueError("Requested Vietnamese translation missing or mismatched")
        footer = re.search(r"<footer\b[^>]*>(.*?)</footer>", html, re.S | re.I)
        footer_text = re.sub(r"<[^>]+>", " ", footer[1] if footer else "")
        footer_text = re.sub(r"\s+", " ", footer_text).strip()
        # Flags are evidence to review, not an automatic permission decision.
        rights_flags = re.findall(
            r".{0,80}(?:copyright|licen[cs]e|bản quyền|permission|CC0|Creative Commons).{0,180}",
            html, re.I,
        )
        return {
            "id": uid,
            "title": text.get("title") or data.get("suttaplex", {}).get("translated_title") or uid,
            "translator": text.get("author") or "",
            "originalTitle": data.get("suttaplex", {}).get("original_title") or "",
            "editorialKeywords": EDITORIAL_KEYWORDS.get(uid, []),
            "language": "vi",
            "source": "SuttaCentral",
            "sourceUrl": f"https://suttacentral.net/{uid}/vi/{AUTHOR}",
            "apiUrl": api,
            "rightsStatus": "unverified-redistribution",
            "availableOffline": False,
            "readingMode": "external-source",
            "apiSha256": sha256(raw),
            "sourceHtmlSha256": sha256(html.encode("utf-8")),
            "paragraphCount": len(re.findall(r"<p\b", html, re.I)),
            "footerNotice": footer_text,
            "rightsFlags": rights_flags,
        }
    except Exception as exc:
        return {"id": uid, "apiUrl": api, "error": f"{type(exc).__name__}: {exc}"}


def main() -> None:
    policy_raw = fetch(POLICY)
    publications_raw = fetch(PUBLICATIONS)
    policy = json.loads(policy_raw.decode("utf-8"))
    publications = json.loads(publications_raw.decode("utf-8"))
    vietnamese_publications = [
        {
            "publicationId": key,
            "textUid": value.get("text_uid"),
            "authorUid": value.get("author_uid"),
            "authorName": value.get("author_name"),
            "sourceUrl": value.get("source_url"),
            "published": value.get("is_published"),
            "license": value.get("license", {}).get("license_abbreviation"),
            "licenseUrl": value.get("license", {}).get("license_url"),
        }
        for key, value in publications.items()
        if value.get("translation_lang_iso") == "vi"
    ]
    with ThreadPoolExecutor(max_workers=4) as pool:
        audited = list(pool.map(inspect, CANDIDATES))
    references = [item for item in audited if "error" not in item]
    if not references:
        raise RuntimeError("No valid official Vietnamese reference retrieved; refusing to overwrite catalog")
    audit = {
        "checkedAt": datetime.now(timezone.utc).isoformat(),
        "policyUrl": POLICY,
        "policySha256": sha256(policy_raw),
        "publicationMetadataUrl": PUBLICATIONS,
        "publicationMetadataSha256": sha256(publications_raw),
        "legacyMaterialRequiresIndividualRightsReview": "legacy" in policy.get("licensing:14", "").lower(),
        "vietnamesePublicationRecords": vietnamese_publications,
        "candidateCount": len(CANDIDATES),
        "verifiedExternalReferenceCount": len(references),
        "redistributionApprovedBookCount": 0,
        "errors": [item for item in audited if "error" in item],
    }
    output = {
        "schemaVersion": 1,
        "books": [],
        "externalReferences": references,
        "notice": "Các liên kết mở bản dịch tiếng Việt tại SuttaCentral. Chưa sao chép toàn văn hoặc gán CC0 cho các bản legacy chưa xác minh quyền phân phối. Kinh Pháp Cú CC0 đang được đóng gói riêng.",
        "audit": audit,
    }
    destination = ROOT / "src/data/extra-sutras.json"
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "docs/sourcing-research.json").write_text(
        json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Verified {len(references)} official Vietnamese reading links; 0 unlicensed full-text imports")


if __name__ == "__main__":
    main()
