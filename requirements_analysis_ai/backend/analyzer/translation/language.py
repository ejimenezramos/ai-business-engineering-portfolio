"""Finds out which language a text is written in. Runs locally, sends nothing."""

from fast_langdetect import LangDetectConfig, LangDetector

_detector = LangDetector(LangDetectConfig(max_input_length=2_000))

# A few words are not enough to be sure, and translating a text that is already
# English can only damage it.
MIN_CHARS = 16

NAMES = {
    "af": "Afrikaans", "ar": "Arabic", "bg": "Bulgarian", "bn": "Bengali", "ca": "Catalan",
    "cs": "Czech", "cy": "Welsh", "da": "Danish", "de": "German", "el": "Greek",
    "es": "Spanish", "et": "Estonian", "fa": "Persian", "fi": "Finnish", "fr": "French",
    "gu": "Gujarati", "he": "Hebrew", "hi": "Hindi", "hr": "Croatian", "hu": "Hungarian",
    "id": "Indonesian", "it": "Italian", "ja": "Japanese", "kn": "Kannada", "ko": "Korean",
    "lt": "Lithuanian", "lv": "Latvian", "mk": "Macedonian", "ml": "Malayalam", "mr": "Marathi",
    "ne": "Nepali", "nl": "Dutch", "no": "Norwegian", "pa": "Punjabi", "pl": "Polish",
    "pt": "Portuguese", "ro": "Romanian", "ru": "Russian", "sk": "Slovak", "sl": "Slovenian",
    "so": "Somali", "sq": "Albanian", "sv": "Swedish", "sw": "Swahili", "ta": "Tamil",
    "te": "Telugu", "th": "Thai", "tl": "Tagalog", "tr": "Turkish", "uk": "Ukrainian",
    "ur": "Urdu", "vi": "Vietnamese", "zh": "Chinese", "gl": "Galician", "eu": "Basque",
    "sr": "Serbian", "is": "Icelandic", "ga": "Irish", "mt": "Maltese", "ms": "Malay",
}  # fmt: skip


def foreign_language(text: str) -> str | None:
    """Return the language code, or None when the text is English or cannot be told."""
    if not any(c.isalpha() for c in text) or (text.isascii() and len(text.strip()) < MIN_CHARS):
        return None
    # "lite" is the model that comes with the package, so nothing is downloaded.
    language = _detector.detect(" ".join(text.split()), model="lite")[0]["lang"]
    return None if language == "en" else language


def language_name(code: str) -> str:
    return NAMES.get(code, code)
