.PHONY: help install test test-unit test-sec run-api run-web dev build-web clean

PYTHON := .venv/bin/python
PIP := .venv/bin/pip
PYTEST := .venv/bin/pytest

help:
	@echo "DataPilot Developer Commands"
	@echo "----------------------------"
	@echo "make install    : Install Python virtualenv & Node dependencies"
	@echo "make test       : Run all test suites"
	@echo "make test-unit  : Run deterministic engine unit tests"
	@echo "make run-api    : Start FastAPI backend service (port 8000)"
	@echo "make run-web    : Start Vite React web application (port 3000)"
	@echo "make dev        : Launch full stack locally"
	@echo "make build-web  : Build production web bundle"

install:
	python3 -m venv .venv
	$(PIP) install --upgrade pip
	$(PIP) install -r requirements.txt
	cd apps/web && npm install

test: test-unit

test-unit:
	PYTHONPATH=. $(PYTEST) tests/unit/test_engine.py -v

run-api:
	PYTHONPATH=. $(PYTHON) -m uvicorn services.api.main:app --host 0.0.0.0 --port 8000 --reload

run-web:
	cd apps/web && npm run dev

build-web:
	cd apps/web && npm run build

clean:
	rm -rf apps/web/dist .pytest_cache **/__pycache__
