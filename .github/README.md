# GitHub Actions Workflows

This directory contains GitHub Actions workflows for continuous integration, code quality checks, and automated releases.

## 📋 Workflows Overview

### 🔄 CI (`ci.yml`)

**Trigger:** Push to `main`/`develop`, Pull Requests, Manual dispatch

The main continuous integration workflow that runs on every push and pull request. It performs comprehensive checks across multiple jobs:

- **Lint** - Runs Ruff linting checks
- **Format Check** - Verifies code formatting with Ruff
- **Type Check** - Runs Pyright for static type checking
- **Test** - Tests installation across Python 3.9, 3.10, 3.11, and 3.12
- **Summary** - Aggregates results and reports overall status

**Status Badge:**
```markdown
![CI](https://github.com/YOUR_USERNAME/docling-ui/workflows/CI/badge.svg)
```

---

### ✨ Code Quality (`quality.yml`)

**Trigger:** Push to `main`/`develop`, Pull Requests

Focused workflow for code quality checks, running:
- Ruff linting
- Code formatting verification
- Pyright type checking

This is a simplified version of the CI workflow, useful for quick quality checks.

---

### 🧪 Tests (`test.yml`)

**Trigger:** Push to `main`/`develop`, Pull Requests

Runs test suite across multiple Python versions (3.9-3.12). Currently validates installation but is ready for pytest integration.

**To add tests:**
1. Install pytest: `uv pip install pytest`
2. Create `tests/` directory
3. Add test files
4. Uncomment the pytest line in the workflow

---

### 🚀 Release (`release.yml`)

**Trigger:** Git tags matching `v*.*.*`, Manual dispatch

Automated release workflow that:
1. **Validates** - Runs all quality checks
2. **Builds** - Creates Python distribution packages
3. **Releases** - Creates GitHub release with artifacts
4. **Docker** - Builds and pushes Docker images to GitHub Container Registry
5. **Announces** - Reports successful release

**To create a release:**

```bash
# Tag and push
git tag v1.0.0
git push origin v1.0.0

# Or manually trigger from GitHub Actions UI
```

**Docker images are published to:**
```
ghcr.io/YOUR_USERNAME/docling-ui:latest
ghcr.io/YOUR_USERNAME/docling-ui:1.0.0
ghcr.io/YOUR_USERNAME/docling-ui:1.0
ghcr.io/YOUR_USERNAME/docling-ui:1
```

---

## 🤖 Dependabot (`dependabot.yml`)

Automated dependency updates configuration:

- **Python dependencies** - Weekly updates on Mondays at 9:00 AM
- **GitHub Actions** - Weekly updates on Mondays at 9:00 AM
- **npm dependencies** - Weekly updates for frontend packages

**Features:**
- Groups patch updates together
- Separates dev dependencies
- Automatic PR labels
- Configurable reviewers

---

## 🔧 Configuration

### Required Secrets

No secrets are required for basic workflows. For extended features:

- `GITHUB_TOKEN` - Automatically provided by GitHub Actions
- Custom secrets can be added in repository settings for additional integrations

### Branch Protection

Recommended branch protection rules for `main`:

```yaml
Required status checks:
  - Lint
  - Format Check
  - Type Check
  - Test (Python 3.9)
  - Test (Python 3.10)
  - Test (Python 3.11)
  - Test (Python 3.12)

Require branches to be up to date: true
Require linear history: true
```

---

## 🛠️ Local Development

Run the same checks locally using Make:

```bash
# Install dev dependencies
make dev

# Run all checks (same as CI)
make check

# Individual checks
make lint
make format
make typecheck
```

---

## 📦 Workflow Artifacts

Workflows may produce artifacts:

- **CI** - No artifacts
- **Quality** - No artifacts
- **Test** - No artifacts
- **Release** - Distribution packages (`*.tar.gz`, `*.whl`)

---

## 🎯 Best Practices

### Pull Requests

1. Ensure all CI checks pass before requesting review
2. Run `make format` to auto-fix formatting issues
3. Run `make check` locally before pushing
4. Keep PRs focused and small

### Commits

Use conventional commit format:

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
ci: Update workflows
```

### Releases

1. Update `CHANGELOG.md` with changes
2. Bump version in `pyproject.toml`
3. Create and push version tag
4. GitHub Actions will handle the rest

---

## 🐛 Troubleshooting

### Workflow fails with "uv not found"

The `astral-sh/setup-uv@v3` action should install uv automatically. If it fails, check:
- Action version is up to date
- Runner has internet access
- No conflicting Python installations

### Type checking fails locally but passes in CI

Ensure you have the same Python version:
```bash
python --version  # Should be 3.11 to match CI
make dev          # Reinstall dependencies
```

### Docker build fails

Check:
- `Dockerfile` has correct paths
- `.dockerignore` doesn't exclude required files
- Base image is accessible

---

## 📚 Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Ruff Documentation](https://docs.astral.sh/ruff/)
- [Pyright Documentation](https://github.com/microsoft/pyright)
- [uv Documentation](https://docs.astral.sh/uv/)
- [Dependabot Documentation](https://docs.github.com/en/code-security/dependabot)

---

## 🤝 Contributing

To modify workflows:

1. Edit `.github/workflows/*.yml`
2. Test locally with [act](https://github.com/nektos/act) if possible
3. Create PR with clear description of changes
4. Monitor first run carefully

---

**Last Updated:** December 2024