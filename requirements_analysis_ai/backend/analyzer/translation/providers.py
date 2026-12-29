"""Machine translation services. Each one turns a text into English or raises."""

import re
from concurrent.futures import ThreadPoolExecutor

import httpx

TIMEOUT = httpx.Timeout(10, connect=5)


class TranslationFailed(Exception):
    pass


class DeepL:
    """Best quality. Needs a key: https://www.deepl.com/pro-api"""

    name = "DeepL"

    def __init__(self, api_key: str, transport: httpx.BaseTransport | None = None):
        # Keys of the free plan end in ":fx" and have their own host.
        host = "api-free.deepl.com" if api_key.endswith(":fx") else "api.deepl.com"
        self._client = httpx.Client(
            base_url=f"https://{host}",
            headers={"Authorization": f"DeepL-Auth-Key {api_key}"},
            timeout=TIMEOUT,
            transport=transport,
        )

    def to_english(self, text: str, source: str) -> str:
        response = self._client.post("/v2/translate", json={"text": [text], "target_lang": "EN-US"})
        response.raise_for_status()
        return response.json()["translations"][0]["text"]


class MyMemory:
    """Free and without a key: 5,000 characters a day, 50,000 with a contact email."""

    name = "MyMemory"
    MAX_BYTES = 480  # the service accepts 500 per request

    def __init__(self, email: str | None = None, transport: httpx.BaseTransport | None = None):
        self._email = {"de": email} if email else {}
        self._client = httpx.Client(
            base_url="https://api.mymemory.translated.net", timeout=TIMEOUT, transport=transport
        )

    def to_english(self, text: str, source: str) -> str:
        lines = [self._chunks(line) for line in text.splitlines()]
        chunks = [chunk for line in lines for chunk in line]
        with ThreadPoolExecutor(max_workers=4) as pool:
            translated = iter(list(pool.map(lambda c: self._translate(c, source), chunks)))
        return "\n".join(" ".join(next(translated) for _ in line) for line in lines)

    def _translate(self, chunk: str, source: str) -> str:
        response = self._client.get(
            "/get", params={"q": chunk, "langpair": f"{source}|en", "mt": "1", **self._email}
        )
        response.raise_for_status()
        body = response.json()
        # Errors and used-up quotas also come with HTTP 200.
        if int(body.get("responseStatus") or 0) != 200 or body.get("quotaFinished"):
            raise TranslationFailed("MyMemory refused the request")
        return body["responseData"]["translatedText"].strip()

    @classmethod
    def _chunks(cls, line: str) -> list[str]:
        """Split a line into requests, between sentences or, failing that, words."""

        def size(value: str) -> int:
            return len(value.encode())

        pieces = []
        for sentence in re.split(r"(?<=[.!?;:])\s+|(?<=[。！？；])", line.strip()):
            if size(sentence) <= cls.MAX_BYTES:
                pieces.append(sentence)
                continue
            # Languages without spaces are cut every few characters.
            words = sentence.split() if " " in sentence else re.findall(r".{1,120}", sentence)
            pieces += [w[i : i + 120] for w in words for i in range(0, len(w), 120)]

        chunks: list[str] = []
        for piece in filter(None, pieces):
            if chunks and size(chunks[-1]) + size(piece) < cls.MAX_BYTES:
                chunks[-1] += f" {piece}"
            else:
                chunks.append(piece)
        return chunks
