import pytest

from app.core.exceptions import DemoSampleOnlyError
from app.providers.mock_provider import (
    MockAnalysisProvider,
    SAMPLE_CLIENT_REQUEST,
    is_sample_client_request,
    normalize_request_for_comparison,
)


def test_normalize_request_for_comparison() -> None:
    assert (
        normalize_request_for_comparison("  Build   A Modern Website. ")
        == "build a modern website"
    )


@pytest.mark.parametrize(
    "variant",
    [
        SAMPLE_CLIENT_REQUEST,
        "build a modern website quickly with a contact page",
        "  Build   a modern website quickly with a contact page.  ",
        "BUILD A MODERN WEBSITE QUICKLY WITH A CONTACT PAGE.",
    ],
)
def test_supported_input_variations_preserve_source_and_verbatim_evidence(
    variant: str,
) -> None:
    assert is_sample_client_request(variant) is True
    provider = MockAnalysisProvider()
    result = provider.analyse(variant)

    assert result.source_request == variant
    assert result.metadata.mode.value == "mock"
    assert result.metadata.is_sample_data is True

    for item in result.confirmed:
        assert len(item.evidence) >= 1
        for ev in item.evidence:
            assert ev.quote in variant

    for item in result.unclear:
        assert len(item.evidence) >= 1
        for ev in item.evidence:
            assert ev.quote in variant

    for item in result.missing:
        assert item.evidence is None


def test_mock_provider_rejects_arbitrary_request() -> None:
    provider = MockAnalysisProvider()
    with pytest.raises(DemoSampleOnlyError) as exc_info:
        provider.analyse("Create a payroll platform for 500 employees.")
    assert exc_info.value.code == "DEMO_SAMPLE_ONLY"
    assert exc_info.value.status_code == 422


def test_mock_provider_returns_fresh_instances() -> None:
    provider = MockAnalysisProvider()
    first = provider.analyse(SAMPLE_CLIENT_REQUEST)
    second = provider.analyse(SAMPLE_CLIENT_REQUEST)
    first.confirmed[0].title = "Mutated"
    assert second.confirmed[0].title == "Website development"
