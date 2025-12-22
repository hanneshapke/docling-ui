.PHONY: help install dev lint format typecheck check security security-audit security-bandit test clean start

# Default target - show help
help:
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "🚀 Docling UI - Development Commands"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make install       Install all dependencies"
	@echo "  make dev           Install with dev dependencies"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint          Run Ruff linting checks"
	@echo "  make format        Auto-format code with Ruff"
	@echo "  make typecheck     Run Pyright type checking"
	@echo "  make check         Run all quality checks (lint + format + typecheck)"
	@echo ""
	@echo "Security:"
	@echo "  make security      Run all security checks"
	@echo "  make security-audit  Check for dependency vulnerabilities"
	@echo "  make security-bandit Run Bandit security linter"
	@echo ""
	@echo "Running:"
	@echo "  make start         Start the application (backend + frontend)"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean         Remove build artifacts and caches"
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Install production dependencies
install:
	@echo "📦 Installing dependencies..."
	@uv pip install --quiet .
	@echo "✅ Dependencies installed!"

# Install with dev dependencies
dev:
	@echo "📦 Installing dependencies (including dev tools)..."
	@uv pip install --quiet -e ".[dev]"
	@echo "✅ Dev dependencies installed!"

# Run linting checks
lint:
	@echo "🔍 Running Ruff checks..."
	@uv run ruff check backend/
	@echo ""
	@echo "✨ Running Ruff format check..."
	@uv run ruff format --check backend/
	@echo ""
	@echo "✅ All linting checks passed!"

# Auto-format code
format:
	@echo "✨ Formatting code with Ruff..."
	@uv run ruff format backend/
	@echo ""
	@echo "🔧 Fixing auto-fixable linting issues..."
	@uv run ruff check --fix backend/
	@echo ""
	@echo "✅ Code formatting complete!"

# Run type checking
typecheck:
	@echo "🔎 Running Pyright type checks..."
	@uv run pyright backend/
	@echo ""
	@echo "✅ Type checking complete!"

# Run all quality checks
check:
	@echo "🚀 Running all code quality checks..."
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "1️⃣  Linting with Ruff"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@uv run ruff check backend/
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "2️⃣  Format check with Ruff"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@uv run ruff format --check backend/
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "3️⃣  Type checking with Pyright"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@uv run pyright backend/
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "✅ All checks passed successfully!"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Run security audit for dependencies
security-audit:
	@echo "🔒 Running pip-audit for dependency vulnerabilities..."
	@uv run pip-audit --desc --skip-editable || true
	@echo ""
	@echo "✅ Security audit complete!"

# Run Bandit security linter
security-bandit:
	@echo "🔒 Running Bandit security checks..."
	@uv run bandit -r backend/ -f screen
	@echo ""
	@echo "✅ Bandit scan complete!"

# Run all security checks
security:
	@echo "🔒 Running all security checks..."
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "1️⃣  Dependency Vulnerability Scan"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@uv run pip-audit --desc --skip-editable || true
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "2️⃣  Bandit Security Linting"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@uv run bandit -r backend/ -f screen || true
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "✅ Security checks complete!"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Start the application
start:
	@./start.sh

# Clean build artifacts and caches
clean:
	@echo "🧹 Cleaning build artifacts and caches..."
	@find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
	@find . -type d -name ".ruff_cache" -exec rm -rf {} + 2>/dev/null || true
	@find . -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
	@find . -type d -name ".mypy_cache" -exec rm -rf {} + 2>/dev/null || true
	@find . -type f -name "*.pyc" -delete 2>/dev/null || true
	@find . -type f -name "*.pyo" -delete 2>/dev/null || true
	@echo "✅ Cleanup complete!"
