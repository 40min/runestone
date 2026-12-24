"""
Tests for the LLM factory.
"""

import logging
from unittest.mock import MagicMock, patch

import pytest
from langchain_core.messages import HumanMessage
from pydantic import SecretStr

from runestone.agents.llm import build_chat_model
from runestone.config import (
    DEFAULT_AGENT_LLM_TIMEOUT_SECONDS,
    DEFAULT_AGENT_MAX_RETRIES,
    AgentLLMSettings,
    ReasoningLevel,
    Settings,
)
from runestone.core.service_llm import build_service_llm_model
from runestone.model_costs.langchain_callback import LangChainCostCallback


def _make_settings(
    provider="openrouter",
    model="test-chat-model",
    temperature=0.3,
    reasoning_level=ReasoningLevel.NONE,
    timeout_seconds=DEFAULT_AGENT_LLM_TIMEOUT_SECONDS,
    max_retries=DEFAULT_AGENT_MAX_RETRIES,
) -> AgentLLMSettings:
    return AgentLLMSettings(
        provider=provider,
        model=model,
        temperature=temperature,
        reasoning_level=reasoning_level,
        timeout_seconds=timeout_seconds,
        max_retries=max_retries,
    )


@pytest.fixture
def mock_settings():
    """Create mock settings for testing."""
    settings = MagicMock(spec=Settings)
    settings.openrouter_api_key = "test-openrouter-key"
    settings.openai_api_key = "test-openai-key"
    settings.gemini_api_key = "test-gemini-key"
    settings.resolve_openrouter_disallowed_providers.return_value = []
    settings.get_agent_llm_settings.return_value = _make_settings()
    return settings


def test_build_chat_model_openrouter(mock_settings):
    """Test building a model with OpenRouter provider."""
    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "teacher")

        mock_chat_openai.assert_called_once()
        call_kwargs = mock_chat_openai.call_args[1]
        assert call_kwargs["model"] == "test-chat-model"
        assert call_kwargs["api_key"] == SecretStr("test-openrouter-key")
        assert call_kwargs["base_url"] == "https://openrouter.ai/api/v1"
        assert call_kwargs["temperature"] == 0.3
        assert call_kwargs["timeout"] == DEFAULT_AGENT_LLM_TIMEOUT_SECONDS
        assert call_kwargs["max_retries"] == DEFAULT_AGENT_MAX_RETRIES
        callback = call_kwargs["callbacks"][0]
        assert isinstance(callback, LangChainCostCallback)
        assert (callback.component, callback.provider, callback.model) == (
            "teacher",
            "openrouter",
            "test-chat-model",
        )
        assert "extra_body" not in call_kwargs
        mock_settings.get_agent_llm_settings.assert_called_once_with("teacher")


def test_build_chat_model_openai(mock_settings):
    """Test building a model with OpenAI provider."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="openai",
        model="test-chat-model",
        temperature=0.1,
    )

    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "coordinator")

        mock_chat_openai.assert_called_once()
        call_kwargs = mock_chat_openai.call_args[1]
        assert call_kwargs["model"] == "test-chat-model"
        assert call_kwargs["api_key"] == SecretStr("test-openai-key")
        assert call_kwargs.get("base_url") is None
        assert call_kwargs["temperature"] == 0.1
        assert call_kwargs["timeout"] == DEFAULT_AGENT_LLM_TIMEOUT_SECONDS
        assert call_kwargs["max_retries"] == DEFAULT_AGENT_MAX_RETRIES


def test_build_chat_model_gemini(mock_settings):
    """Test building a model with Gemini provider."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="gemini",
        model="gemini-2.5-flash",
        temperature=0.2,
    )

    with patch("runestone.agents.llm.ChatGoogleGenerativeAI") as mock_chat_gemini:
        build_chat_model(mock_settings, "coordinator")

        mock_chat_gemini.assert_called_once()
        call_kwargs = mock_chat_gemini.call_args[1]
        assert call_kwargs["model"] == "gemini-2.5-flash"
        assert call_kwargs["api_key"] == SecretStr("test-gemini-key")
        assert "temperature" not in call_kwargs
        assert mock_chat_gemini.return_value.temperature is None
        assert call_kwargs["timeout"] == DEFAULT_AGENT_LLM_TIMEOUT_SECONDS
        assert call_kwargs["max_retries"] == DEFAULT_AGENT_MAX_RETRIES
        assert call_kwargs["disable_streaming"] == "tool_calling"
        callback = call_kwargs["callbacks"][0]
        assert isinstance(callback, LangChainCostCallback)
        assert (callback.component, callback.provider, callback.model) == (
            "coordinator",
            "gemini",
            "gemini-2.5-flash",
        )
        assert "thinking_level" not in call_kwargs


def test_build_chat_model_gemini_25_ignores_thinking_level_when_reasoning_configured(mock_settings):
    """Gemini 2.5 should not receive thinking_level."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="gemini",
        model="gemini-2.5-flash",
        temperature=0.2,
        reasoning_level=ReasoningLevel.MINIMAL,
    )

    with patch("runestone.agents.llm.ChatGoogleGenerativeAI") as mock_chat_gemini:
        build_chat_model(mock_settings, "coordinator")

        call_kwargs = mock_chat_gemini.call_args[1]
        assert "thinking_level" not in call_kwargs


def test_build_chat_model_gemini_3_adds_thinking_level_when_reasoning_configured(mock_settings):
    """Gemini 3 models should map reasoning_level to thinking_level."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="gemini",
        model="gemini-3-flash-preview",
        temperature=0.2,
        reasoning_level=ReasoningLevel.MINIMAL,
    )

    with patch("runestone.agents.llm.ChatGoogleGenerativeAI") as mock_chat_gemini:
        build_chat_model(mock_settings, "coordinator")

        call_kwargs = mock_chat_gemini.call_args[1]
        assert call_kwargs["thinking_level"] == "minimal"


@pytest.mark.parametrize(
    ("model_name", "reasoning_level", "expected_level"),
    [
        ("gemini-helium", ReasoningLevel.MINIMAL, "MINIMAL"),
        ("gemini-helium", ReasoningLevel.NONE, None),
        ("gemini-3-flash-preview", ReasoningLevel.MINIMAL, "MINIMAL"),
        ("gemini-3-flash-preview", ReasoningLevel.NONE, None),
        ("gemini-2.5-flash", ReasoningLevel.MINIMAL, None),
        ("gemini-helium-preview", ReasoningLevel.MINIMAL, None),
    ],
)
def test_teacher_gemini_request_thinking_level(mock_settings, model_name, reasoning_level, expected_level):
    """Teacher forwards thinking levels only for supported model names."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="gemini", model=model_name, reasoning_level=reasoning_level
    )
    model = build_chat_model(mock_settings, "teacher")
    request = model._prepare_request([HumanMessage(content="Explain this sentence")])
    config = request["config"].model_dump(exclude_none=True)
    thinking_config = config.get("thinking_config", {})
    if expected_level is None:
        assert "thinking_level" not in thinking_config
    else:
        assert thinking_config["thinking_level"] == expected_level
    mock_settings.get_agent_llm_settings.assert_called_once_with("teacher")


def test_build_chat_model_adds_openrouter_reasoning_when_configured(mock_settings):
    """Test reasoning is derived from config instead of hardcoded model logic."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="openrouter",
        model="google/gemini-3-flash-preview",
        temperature=0.0,
        reasoning_level=ReasoningLevel.MINIMAL,
    )

    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "coordinator")

        call_kwargs = mock_chat_openai.call_args[1]
        assert call_kwargs["extra_body"] == {"reasoning": {"effort": "minimal"}}


def test_build_chat_model_adds_openrouter_ignored_providers(mock_settings):
    """OpenRouter requests should include provider ignore list when configured."""
    mock_settings.resolve_openrouter_disallowed_providers.return_value = ["bad-provider"]

    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "teacher")

        call_kwargs = mock_chat_openai.call_args[1]
        assert call_kwargs["extra_body"] == {"provider": {"ignore": ["bad-provider"]}}


def test_build_chat_model_does_not_send_reasoning_when_disabled(mock_settings):
    """Test reasoning settings are omitted when set to none."""
    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "word_keeper")

        call_kwargs = mock_chat_openai.call_args[1]
        assert "extra_body" not in call_kwargs


def test_build_chat_model_supports_news_agent(mock_settings):
    """Test news_agent uses the standard per-agent config path."""
    with patch("runestone.agents.llm.ChatOpenAI"):
        build_chat_model(mock_settings, "news_agent")

    mock_settings.get_agent_llm_settings.assert_called_once_with("news_agent")


def test_build_chat_model_supports_memory_maintainer(mock_settings):
    """Test memory_maintainer uses the standard per-agent config path."""
    with patch("runestone.agents.llm.ChatOpenAI"):
        build_chat_model(mock_settings, "memory_maintainer")

    mock_settings.get_agent_llm_settings.assert_called_once_with("memory_maintainer")


def test_build_chat_model_supports_teacher_backup(mock_settings):
    """Test teacher_backup uses the standard per-agent config path."""
    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "teacher_backup")

    mock_settings.get_agent_llm_settings.assert_called_once_with("teacher_backup")
    callback = mock_chat_openai.call_args.kwargs["callbacks"][0]
    assert isinstance(callback, LangChainCostCallback)
    assert callback.component == "teacher_backup"


def test_build_chat_model_teacher_backup_requires_provider_api_key(mock_settings):
    """An enabled backup profile requires the API key for its selected provider."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(provider="gemini")
    mock_settings.gemini_api_key = None

    with pytest.raises(ValueError, match="API key for gemini is not configured"):
        build_chat_model(mock_settings, "teacher_backup")


def test_build_chat_model_uses_agent_settings_timeout(mock_settings):
    """Timeout applied to the LLM client comes from AgentLLMSettings.timeout_seconds."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="openai",
        model="gpt-4o-mini",
        temperature=0.2,
        timeout_seconds=3.0,
    )

    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "coordinator")

        call_kwargs = mock_chat_openai.call_args[1]
        assert call_kwargs["timeout"] == 3.0


def test_build_chat_model_uses_agent_settings_max_retries(mock_settings):
    """max_retries applied to the LLM client comes from AgentLLMSettings.max_retries."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="openai",
        model="gpt-4o-mini",
        temperature=0.2,
        max_retries=5,
    )

    with patch("runestone.agents.llm.ChatOpenAI") as mock_chat_openai:
        build_chat_model(mock_settings, "coordinator")

        call_kwargs = mock_chat_openai.call_args[1]
        assert call_kwargs["max_retries"] == 5


def test_build_chat_model_uses_configured_gemini_timeout(mock_settings, caplog):
    """Gemini receives and logs the configured per-agent timeout."""
    mock_settings.get_agent_llm_settings.return_value = _make_settings(
        provider="gemini",
        model="gemini-2.5-flash",
        temperature=0.2,
        timeout_seconds=12.0,
    )

    with patch("runestone.agents.llm.ChatGoogleGenerativeAI") as mock_chat_gemini:
        with caplog.at_level(logging.DEBUG, logger="runestone.agents.llm"):
            build_chat_model(mock_settings, "teacher")

        call_kwargs = mock_chat_gemini.call_args[1]
        assert call_kwargs["timeout"] == 12.0
        assert "timeout=12.0s" in caplog.text


def test_build_chat_model_unsupported_provider(mock_settings):
    """Test that unsupported provider raises ValueError."""
    mock_settings.get_agent_llm_settings.return_value = AgentLLMSettings.model_construct(
        provider="unsupported",
        model="test-chat-model",
        temperature=0.0,
        reasoning_level=ReasoningLevel.NONE,
        timeout_seconds=10.0,
        max_retries=3,
    )
    with pytest.raises(ValueError, match="Unsupported chat provider: unsupported"):
        build_chat_model(mock_settings, "teacher")


def test_build_chat_model_missing_api_key(mock_settings):
    """Test that missing API key raises ValueError."""
    for provider_name, attr_name in (
        ("openai", "openai_api_key"),
        ("openrouter", "openrouter_api_key"),
        ("gemini", "gemini_api_key"),
    ):
        mock_settings.get_agent_llm_settings.return_value = _make_settings(provider=provider_name)
        setattr(mock_settings, attr_name, None)
        with pytest.raises(ValueError, match=f"API key for {provider_name} is not configured"):
            build_chat_model(mock_settings, "teacher")
        setattr(mock_settings, attr_name, f"restored-{provider_name}-key")


@pytest.mark.parametrize("model_name", ["gemini-3-flash-preview", "gemini-2.5-flash"])
@pytest.mark.parametrize("flow", ["agent", "service"])
def test_gemini_request_omits_temperature(mock_settings, model_name, flow):
    """Real SDK request serialization must leave sampling to the Gemini API."""
    if flow == "agent":
        mock_settings.get_agent_llm_settings.return_value = _make_settings(
            provider="gemini", model=model_name, temperature=0.2
        )
        model = build_chat_model(mock_settings, "teacher")
    else:
        model = build_service_llm_model(mock_settings, provider="gemini", model_name=model_name, temperature=0.2)

    request = model._prepare_request([HumanMessage(content="Transcribe this text")])
    assert model.temperature is None
    assert "temperature" not in request["config"].model_dump(exclude_none=True)
