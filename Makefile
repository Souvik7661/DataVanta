.PHONY: help install test test-unit run-api run-web dev build-web clean

PYTHON := $(shell which python3 2>/dev/null || echo python)

help:
	@echo "DataVanta Developer & Demo Commands"
	@echo "------------------------------------"
	@echo "make install    : Install Python virtualenv & Node dependencies"
	@echo "make test       : Run all deterministic unit and API integration tests"
	@echo "make run-api    : Start FastAPI backend service (port 8000)"
	@echo "make run-web    : Start Vite React web application (port 4000)"
	@echo "make build-web  : Build production web bundle"
	@echo "make clean      : Remove build artifacts and temporary cache"

install:
	python3 -m venv .venv
	.venv/bin/pip install --upgrade pip
	.venv/bin/pip install -r requirements.txt
	cd apps/web && npm install

test:
	PYTHONPATH=. $(PYTHON) -m unittest discover tests -v

run-api:
	PYTHONPATH=. $(PYTHON) -m uvicorn services.api.main:app --host 0.0.0.0 --port 8000 --reload

run-web:
	cd apps/web && npm run dev

build-web:
	cd apps/web && npm run build

clean:
	rm -rf apps/web/dist .pytest_cache **/__pycache__
