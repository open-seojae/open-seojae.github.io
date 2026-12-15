#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""열린서재 — 실시간·이주·이달 베스트셀러 수집기 (GitHub Actions 매일 실행).

알라딘 국내도서 베스트 공개 페이지(서버 렌더링 HTML)에서
  · 어제 베스트(=실시간·일간, DailyBest)
  · 주간 베스트(Bestseller, 최근 1주)
  · 월간 베스트(MonthlyBest, 최근 1달)
각각 1~100위를 받아 data/bestsellers.json 으로 저장합니다.

    python3 scripts/fetch_bestsellers.py            # 갱신 (변경 없으면 파일 그대로)
    python3 scripts/fetch_bestsellers.py --dry-run  # 저장 없이 결과만 확인

· 표준 라이브러리만 씁니다(러너에 pip install 불필요).
· 한 차트가 실패하면 그 차트는 직전 JSON 값을 그대로 두고, 세 차트가 모두 실패하면
  파일을 쓰지 않고 종료 코드 0으로 끝납니다(사이트를 깨뜨리지 않는 쪽).
· 책 제목/저자/출판사/출간월/판매지수/가격/알라딘 링크만 담습니다. 본문·책 소개 원문은
  저장하지 않습니다(저작권).
"""
import argparse
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "bestsellers.json")

BASE = "https://www.aladin.co.kr/shop/common/wbest.aspx?BranchType=1&BestType={t}&CID=0&page={p}"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")

CHARTS = [
    {"key": "live", "type": "DailyBest", "label": "실시간 베스트셀러", "short": "실시간",
     "icon": "🔥", "period": "일간 · 어제 하루 국내도서 판매 순위", "limit": 100},
    {"key": "week", "type": "Bestseller", "label": "이주의 베스트셀러", "short": "이주",
     "icon": "📅", "period": "최근 1주 판매 순위", "limit": 100},
    {"key": "month", "type": "MonthlyBest", "label": "이달의 베스트셀러", "short": "이달",
     "icon": "🏆", "period": "최근 1개월 판매 순위", "limit": 100},
]

ROLE = {"지은이": "지음", "옮긴이": "옮김", "글": "글", "그림": "그림", "원작": "원작",
        "감수": "감수", "편저": "편저", "엮은이": "엮음", "사진": "사진", "저": "지음"}


def kst_now():
    return datetime.now(timezone(timedelta(hours=9)))


def http_get(url, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": UA,
                "Accept": "text/html,application/xhtml+xml",
                "Accept-Language": "ko-KR,ko;q=0.9",
                "Referer": "https://www.aladin.co.kr/",
            })
            with urllib.request.urlopen(req, timeout=45) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001 - 러너에서 어떤 예외든 재시도
            last = e
            time.sleep(3 * (i + 1))
    raise last


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()


def parse_author(meta):
    """'무라카미 하루키 (지은이), 홍은주 (옮긴이) | 문학동네 | 2026년 10월' → 저자/출판사/출간월."""
    parts = [p.strip() for p in meta.split("|")]
    who = parts[0] if parts else ""
    publisher = parts[1] if len(parts) > 1 else ""
    pubdate = parts[2] if len(parts) > 2 else ""

    names = []
    for chunk in re.split(r",\s*", who):
        chunk = chunk.strip()
        if not chunk:
            continue
        # 역할은 마지막 괄호에서 읽는다(이름 안에 괄호가 있는 경우 대비): '팀 나빠(나사 빠진 친구들) (원작)'
        m = re.match(r"^(.*)\((지은이|옮긴이|글|그림|원작|감수|편저|엮은이|저|사진)\)\s*$", chunk)
        if m:
            name, role = m.group(1).strip(), ROLE.get(m.group(2).strip(), m.group(2).strip())
            if name:
                names.append([name, role])
        else:
            names.append([chunk, ""])
    # 같은 사람이 두 번 나오면(글/그림) 합친다
    seen, merged = {}, []
    for name, role in names:
        if name in seen:
            if role and role not in merged[seen[name]][1]:
                merged[seen[name]][1] += ("·" if merged[seen[name]][1] else "") + role
        else:
            seen[name] = len(merged)
            merged.append([name, role])

    cleaned = []
    for n, r in merged[:3]:
        cleaned.append(n + (" " + r if r else ""))
    author = " · ".join(cleaned)
    if len(merged) > 3:
        author += " 외"
    return author, clean(publisher), clean(pubdate)


def parse_page(text):
    items = []
    blocks = re.split(r'<div class="ss_book_box" itemId="(\d+)">', text)
    for k in range(1, len(blocks), 2):
        item_id, body = blocks[k], blocks[k + 1]
        rank = re.search(r'text-align: center;">\s*([\d,]+)\.', body)
        title = re.search(r'class="bo3">([^<]+)</a>', body)
        if not (rank and title):
            continue
        meta_m = re.search(r"<li>((?:(?!</li>).)*\((?:지은이|옮긴이|글|그림|원작|감수|편저|엮은이|저)\).*?)</li>", body, re.S)
        if not meta_m:
            meta_m = re.search(r"<li>((?:(?!</li>).)*\|.*?)</li>", body, re.S)
        meta = clean(meta_m.group(1)) if meta_m else ""
        sales = re.search(r'세일즈포인트 :<span class="sales_point">\s*([\d,]+)', body)
        price = re.search(r'class="ss_p2"\s*><em>([\d,]+)원', body)
        list_price = re.search(r'<span class="">([\d,]+)</span>원', body)
        # 책이 아닌 굿즈(간식·문구·잡지 별책)는 저자 역할 표기가 없다 → 건너뛴다
        if "|" not in meta or not re.search(r"\((지은이|옮긴이|글|그림|원작|감수|편저|엮은이|저|사진)\)", meta):
            continue
        author, publisher, pubdate = parse_author(meta)
        items.append({
            "rank": int(rank.group(1).replace(",", "")),
            "title": clean(title.group(1)),
            "author": author,
            "publisher": publisher,
            "pubdate": pubdate,
            "itemId": item_id,
            "link": "https://www.aladin.co.kr/shop/wproduct.aspx?ItemId=" + item_id,
            "sales": int(sales.group(1).replace(",", "")) if sales else None,
            "price": int(price.group(1).replace(",", "")) if price else None,
            "listPrice": int(list_price.group(1).replace(",", "")) if list_price else None,
        })
    items.sort(key=lambda x: x["rank"])
    # 순위가 비어도 1~N으로 이어지게 정리(페이지 겹침·광고 제거 대비)
    out, expect = [], 1
    for it in items:
        if it["rank"] < expect:
            continue
        it["rank"] = expect
        out.append(it)
        expect += 1
    return out


def fetch_chart(chart):
    seen, items = set(), []
    # 굿즈·간식처럼 책이 아닌 항목을 걸러내므로, 100권이 찰 때까지 3~4페이지까지 본다.
    for page in (1, 2, 3, 4):
        url = BASE.format(t=chart["type"], p=page)
        text = http_get(url)
        got = parse_page(text)
        for it in got:
            if it["itemId"] in seen:
                continue
            seen.add(it["itemId"])
            items.append(it)
        if len(items) >= chart["limit"] or not got:
            break
        time.sleep(1.5)
    items = items[:chart["limit"]]
    for i, it in enumerate(items, 1):
        it["rank"] = i
    return {"key": chart["key"], "label": chart["label"], "short": chart["short"],
            "icon": chart["icon"], "period": chart["period"],
            "sourceUrl": BASE.format(t=chart["type"], p=1).split("&page=")[0],
            "count": len(items), "items": items}


def load_prev():
    try:
        with open(OUT, encoding="utf-8") as f:
            return json.load(f)
    except Exception:  # noqa: BLE001
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    prev = load_prev() or {}
    prev_charts = {c.get("key"): c for c in prev.get("charts", [])}
    good, failed = [], []

    for chart in CHARTS:
        try:
            got = fetch_chart(chart)
            if len(got["items"]) < 10:
                raise RuntimeError("수집 권수가 너무 적습니다: %d권" % len(got["items"]))
            good.append(got)
            print("[ok] %-8s %3d권 1위=%s" % (chart["key"], len(got["items"]), got["items"][0]["title"]))
        except Exception as e:  # noqa: BLE001
            failed.append(chart["key"])
            print("[fail] %s: %s" % (chart["key"], e), file=sys.stderr)
            old = prev_charts.get(chart["key"])
            if old and old.get("items"):
                good.append(old)  # 직전 차트 유지
                print("[keep] %s: 직전 데이터(%d권) 유지" % (chart["key"], len(old["items"])), file=sys.stderr)

    if not good:
        print("모든 차트 수집 실패 — 파일을 그대로 둡니다.", file=sys.stderr)
        return 0

    order = [c["key"] for c in CHARTS]
    good.sort(key=lambda c: order.index(c["key"]))
    now = kst_now()
    data = {
        "schema": 1,
        "site": "열린서재",
        "source": "알라딘 국내도서 베스트셀러 (일간·주간·월간)",
        "sourceName": "Aladin 국내도서",
        "charts": good,
        "updatedAt": now.isoformat(timespec="minutes"),
        "updatedAtLabel": now.strftime("%Y-%m-%d %H:%M"),
        "asOfDate": now.strftime("%Y-%m-%d"),
        "note": "순위는 알라딘 국내도서 베스트 공개 페이지를 그대로 옮겼습니다. 소개·키워드는 열린서재가 직접 씁니다.",
    }
    if failed:
        data["partial"] = failed

    body = json.dumps(data, ensure_ascii=False, indent=1) + "\n"
    if args.dry_run:
        print(body[:1200])
        print("... dry-run: 저장하지 않았습니다.")
        return 0

    prev_body = ""
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as f:
            prev_body = f.read()
    # updatedAt만 다른 경우는 커밋하지 않는다(변경 없음으로 처리)
    def strip_ts(t):
        try:
            d = json.loads(t)
            d.pop("updatedAt", None)
            d.pop("updatedAtLabel", None)
            return json.dumps(d, ensure_ascii=False, sort_keys=True)
        except Exception:  # noqa: BLE001
            return t
    if prev_body and strip_ts(prev_body) == strip_ts(body):
        print("변경 없음 — 파일을 그대로 둡니다.")
        return 0

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(body)
    print("저장: %s (%s)" % (OUT, data["updatedAtLabel"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
