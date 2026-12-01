
import json

from copy import deepcopy

import pytest

from backend.app.core.config import settings

from backend.app.core.model_loader import (
    ModelLoader,
    model_loader
)


@pytest.fixture
def loader():

    model_loader.load()

    instance = ModelLoader()

    instance.model = model_loader.get_model()

    instance.metadata = deepcopy(
        model_loader.metadata
    )

    instance.feature_schema = deepcopy(
        model_loader.feature_schema
    )

    instance.metrics = deepcopy(
        model_loader.metrics
    )

    instance.is_loaded = True

    return instance


# =====================================
# UNINITIALIZED MODEL TESTS
# =====================================

def test_uninitialized_model():

    instance = ModelLoader()

    assert instance.is_loaded is False

    with pytest.raises(RuntimeError):

        instance.get_model()


def test_uninitialized_threshold():

    instance = ModelLoader()

    with pytest.raises(RuntimeError):

        _ = instance.threshold


def test_uninitialized_features():

    instance = ModelLoader()

    with pytest.raises(RuntimeError):

        _ = instance.required_features


# =====================================
# JSON ARTIFACT TESTS
# =====================================

def test_invalid_json_structure(tmp_path):

    file_path = tmp_path / "invalid.json"

    file_path.write_text(
        json.dumps([1, 2, 3]),
        encoding="utf-8"
    )

    with pytest.raises(ValueError):

        ModelLoader._load_json(file_path)


def test_corrupted_json(tmp_path):

    file_path = tmp_path / "corrupted.json"

    file_path.write_text(
        "{invalid json",
        encoding="utf-8"
    )

    with pytest.raises(json.JSONDecodeError):

        ModelLoader._load_json(file_path)


# =====================================
# MISSING ARTIFACT TEST
# =====================================

def test_missing_artifacts(
    monkeypatch,
    tmp_path
):

    monkeypatch.setattr(
        settings,
        "artifact_dir",
        tmp_path
    )

    instance = ModelLoader()

    with pytest.raises(FileNotFoundError):

        instance.load()

    assert instance.is_loaded is False

    assert instance.model is None

    assert instance.metadata == {}

    assert instance.feature_schema == {}

    assert instance.metrics == {}


# =====================================
# MODEL VALIDATION TESTS
# =====================================

def test_invalid_model_type(loader):

    loader.model = object()

    with pytest.raises(TypeError):

        loader._validate_model()


@pytest.mark.parametrize(
    "threshold",
    [
        -0.1,
        0,
        1,
        1.5,
        "invalid",
        None,
        True
    ]
)
def test_invalid_threshold(loader, threshold):

    loader.metadata[
        "classification_threshold"
    ] = threshold

    with pytest.raises(ValueError):

        loader._validate_model()


def test_missing_required_features(loader):

    loader.feature_schema[
        "required_features"
    ] = []

    with pytest.raises(ValueError):

        loader._validate_model()


def test_feature_count_mismatch(loader):

    loader.metadata[
        "original_feature_count"
    ] = 100

    with pytest.raises(ValueError):

        loader._validate_model()


def test_feature_order_mismatch(loader):

    features = loader.feature_schema[
        "required_features"
    ]

    loader.feature_schema[
        "required_features"
    ] = features[::-1]

    with pytest.raises(ValueError):

        loader._validate_model()


# =====================================
# SUCCESSFUL MODEL LOADING
# =====================================

def test_successful_model_loading():

    instance = ModelLoader()

    instance.load()

    assert instance.is_loaded is True

    assert instance.model is not None

    assert instance.threshold == pytest.approx(
        0.32
    )

    assert len(
        instance.required_features
    ) == 19


def test_repeated_loading():

    instance = ModelLoader()

    instance.load()

    original_model = instance.get_model()

    instance.load()

    assert instance.get_model() is original_model
