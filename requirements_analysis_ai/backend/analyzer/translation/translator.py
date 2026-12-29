"""Puts the requirements in English before they reach the AI model."""

import logging
from typing import Protocol

import httpx

from ..domain.models import Translation
from .language import foreign_language, language_name
from .providers import TranslationFailed

logger = logging.getLogger(__name__)

# httpx logs full addresses, and the ones of MyMemory contain the user's text.
logging.getLogger("httpx").setLevel(logging.WARNING)


class Provider(Protocol):
    name: str

    def to_english(self, text: str, source: str) -> str: ...


class Translator:
    def __init__(self, providers: list[Provider]):
        self._providers = providers

    def translate(self, text: str) -> Translation | None:
        """Return None for an English text.

        If no provider answers, the text comes back as it was, without a
        provider: Gemini understands it and is told to answer in English.
        """
        source = foreign_language(text)
        if source is None:
            return None
        for provider in self._providers:
            try:
                english = provider.to_english(text, source)
            except (httpx.HTTPError, TranslationFailed, KeyError, ValueError, TypeError) as error:
                logger.warning("%s: %s", provider.name, type(error).__name__)
                continue
            if english.strip() and foreign_language(english) != source:
                return Translation(
                    language=language_name(source), provider=provider.name, text=english
                )
            logger.warning("%s: the text came back untranslated", provider.name)
        return Translation(language=language_name(source), provider=None, text=text)
