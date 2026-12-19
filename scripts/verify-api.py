"""Low-volume, sequential API inspection. Python stdlib only; no app dependency."""
import json
import time
import urllib.error
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

PRIMARY = "https://berita-indo-api-next.vercel.app"
BACKUP = "https://api-berita-indonesia-iota.vercel.app"
CATEGORIES = ["terbaru", "nasional", "internasional", "ekonomi", "olahraga", "teknologi", "hiburan", "gaya-hidup"]
TARGETS = [("primary", category, PRIMARY + "/api/cnn-news" + ("" if category == "terbaru" else "/" + category)) for category in CATEGORIES]
TARGETS += [("backup", category, BACKUP + "/cnn/" + category.replace("gaya-hidup", "gayahidup")) for category in CATEGORIES]
TARGETS += [("primary-cnbc", "terbaru", PRIMARY + "/api/cnbc-news"), ("backup-antara", "terbaru", BACKUP + "/antara/terbaru"), ("primary", "invalid", PRIMARY + "/api/cnn-news/not-a-category"), ("backup", "invalid", BACKUP + "/cnn/not-a-category")]
TARGETS += [("backup", "gaya-hidup-corrected", BACKUP + "/cnn/gayaHidup"), ("backup", "catalog", BACKUP + "/")]


def shape(value):
    if isinstance(value, dict):
        return {key: shape(item) for key, item in value.items()}
    if isinstance(value, list):
        return {"type": "array", "sampleItem": shape(value[0]) if value else None}
    return type(value).__name__


def articles_in(payload):
    if not isinstance(payload, dict):
        return []
    data = payload.get("data", [])
    if isinstance(data, dict):
        return data.get("posts", [])
    return data if isinstance(data, list) else []


def inspect(provider, category, url):
    started = time.perf_counter()
    result = {"provider": provider, "category": category, "url": url, "checkedAt": datetime.now(timezone.utc).isoformat(), "status": None}
    try:
        request = urllib.request.Request(url, headers={"Origin": "http://localhost:5173", "Accept": "application/json"})
        try:
            response = urllib.request.urlopen(request, timeout=12)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            body = response.read(2_000_000)
            result.update(status=response.status, headers={key.lower(): value for key, value in response.headers.items() if key.lower() in ["access-control-allow-origin", "access-control-allow-methods", "access-control-allow-headers", "content-type", "retry-after"]})
        try:
            payload = json.loads(body)
            result["schema"] = shape(payload)
            articles = articles_in(payload)
            result["articleCount"] = len(articles)
            result["declaredTotal"] = payload.get("total") if isinstance(payload, dict) else None
            result["fieldPresence"] = dict(Counter(key for article in articles if isinstance(article, dict) for key, value in article.items() if value not in [None, ""]))
            result["sampleDate"] = next((a.get("isoDate", a.get("pubDate")) for a in articles if a.get("isoDate", a.get("pubDate"))), None)
            result["sampleImage"] = next((a.get("image", a.get("thumbnail")) for a in articles if a.get("image", a.get("thumbnail"))), None)
            result["fullContentFields"] = sorted({key for a in articles for key in a if key in ["content", "content:encoded", "body", "fullContent"]})
            if not articles:
                result["responseSummary"] = str(payload)[:350]
            raw = Path("references/.audit/api")
            raw.mkdir(parents=True, exist_ok=True)
            (raw / f"{provider}-{category}.json").write_bytes(body)
        except (ValueError, TypeError):
            result["articleCount"] = None
            result["responseSummary"] = body.decode("utf-8", errors="replace")[:350]
    except Exception as error:
        result["error"] = str(error)
    result["responseMs"] = round((time.perf_counter() - started) * 1000)
    return result


if __name__ == "__main__":
    results = []
    for provider, category, url in TARGETS:
        result = inspect(provider, category, url)
        results.append(result)
        print(provider, category, result["status"], result["responseMs"], result.get("articleCount"), flush=True)
        Path("docs/api-results.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
        time.sleep(0.3)
