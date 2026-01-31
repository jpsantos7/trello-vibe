# Testing Guide - Recruitment Kanban App

This guide provides instructions for running and understanding the test suite for both backend and frontend.

---

## 🎯 Quick Start

### Run All Backend Tests
```bash
cd backend
source venv/bin/activate
pytest tests/ -v
```

### Run All Frontend Tests
```bash
cd frontend
npm test -- --run
```

---

## 📁 Project Structure

```
vibe-coding-backend/
├── backend/
│   ├── tests/
│   │   ├── conftest.py           # Test fixtures
│   │   ├── test_models.py        # Model validation tests
│   │   ├── test_database.py      # Database CRUD tests
│   │   ├── test_api_board.py     # Board API tests
│   │   ├── test_api_candidates.py # Candidate API tests
│   │   └── test_api_phases.py    # Phase API tests
│   ├── pytest.ini                 # pytest configuration
│   └── requirements-test.txt      # Test dependencies
│
└── frontend/
    ├── src/
    │   ├── components/__tests__/  # Component tests
    │   └── api/__tests__/         # API client tests
    ├── e2e/                       # E2E tests (to be added)
    ├── vitest.config.ts           # Vitest configuration
    └── test-setup.ts              # Test environment setup
```

---

## 🐍 Backend Tests (Python/FastAPI)

### Test Stack
- **pytest** - Test runner
- **pytest-cov** - Code coverage
- **httpx** - HTTP client for API testing
- **SQLite** - In-memory database for tests

### Running Tests

**Basic test run:**
```bash
cd backend
source venv/bin/activate
pytest tests/
```

**With verbose output:**
```bash
pytest tests/ -v
```

**With coverage:**
```bash
pytest tests/ --cov
```

**With HTML coverage report:**
```bash
pytest tests/ --cov --cov-report=html
# Open htmlcov/index.html in browser
```

**Run specific test file:**
```bash
pytest tests/test_api_candidates.py -v
```

**Run specific test:**
```bash
pytest tests/test_api_candidates.py::TestCandidateEndpoints::test_create_candidate_success -v
```

**Watch mode (requires pytest-watch):**
```bash
pip install pytest-watch
ptw tests/
```

### Test Coverage Breakdown

| Module | Tests | Status |
|--------|-------|--------|
| Phase Models | 9 tests | ✅ Passing |
| Candidate Models | 9 tests | ✅ Passing |
| Database CRUD | 33 tests | ✅ Passing |
| Board API | 4 tests | ✅ Passing |
| Candidates API | 15 tests | ✅ Passing |
| Phases API | 14 tests | ✅ Passing |
| **Total** | **84 tests** | **✅ All Passing** |

### Key Test Features

**Test Fixtures:**
- `test_db` - In-memory SQLite database
- `test_client` - FastAPI TestClient with mocked database
- `sample_phases` - Pre-populated test phases
- `sample_candidates` - Pre-populated test candidates
- `auth_token` - Valid JWT for authenticated endpoints
- `auth_headers` - Authorization headers

**What's Tested:**
- ✅ Pydantic model validation
- ✅ Database CRUD operations
- ✅ API endpoint responses
- ✅ Authentication & authorization
- ✅ Error handling
- ✅ Edge cases (empty data, not found, etc.)

---

## ⚛️ Frontend Tests (React/TypeScript)

### Test Stack
- **Vitest** - Fast Vite-native test runner
- **@testing-library/react** - Component testing
- **@testing-library/user-event** - User interaction simulation
- **jsdom** - Browser environment simulation

### Running Tests

**Run tests in watch mode:**
```bash
cd frontend
npm test
```

**Run tests once (CI mode):**
```bash
npm test -- --run
```

**With coverage:**
```bash
npm run test:cov
```

**With UI:**
```bash
npm run test:ui
```

**Run specific test file:**
```bash
npm test Card.test.tsx
```

**Watch specific file:**
```bash
npm test Card
```

### Test Files

| File | Tests | Description |
|------|-------|-------------|
| `Card.test.tsx` | 10 tests | Card component rendering, interaction, a11y |
| `ConfirmDialog.test.tsx` | Multiple | Dialog confirmation flows |
| `client.test.ts` | 18 tests | API client methods, error handling |

### Key Test Features

**Mocked APIs:**
- `fetch` - Mocked globally for API testing
- `matchMedia` - For responsive design tests
- `IntersectionObserver` - For scroll detection

**What's Tested:**
- ✅ Component rendering
- ✅ User interactions (click, keyboard)
- ✅ Accessibility attributes
- ✅ API client methods
- ✅ Error handling
- ✅ Form validation

### Testing Best Practices

**Use semantic queries:**
```typescript
// Good ✅
screen.getByRole('button', { name: 'Save' })
screen.getByLabelText('Candidate Name')

// Avoid ❌
screen.getByClassName('btn-primary')
```

**Test user behavior:**
```typescript
// Good ✅
await user.click(saveButton)
expect(onSave).toHaveBeenCalled()

// Avoid ❌
fireEvent.click(saveButton)
```

---

## 🎭 E2E Tests (Playwright) - Coming Soon

### Setup
```bash
cd frontend
npm install --save-dev @playwright/test @axe-core/playwright
npx playwright install
```

### Running E2E Tests
```bash
# Run all E2E tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui

# Run accessibility tests only
npm run test:a11y

# Run specific test file
npx playwright test board.spec.ts
```

### Planned E2E Tests

1. **board.spec.ts** - Board viewing and navigation
   - Load board with all phases
   - Search candidates
   - Navigate between views

2. **candidate-crud.spec.ts** - Candidate management
   - Create new candidate
   - Edit candidate
   - Delete candidate
   - Cancel operations

3. **admin-phases.spec.ts** - Phase management
   - Create new phase
   - Rename phase
   - Reorder phases
   - Delete phase

4. **drag-and-drop.spec.ts** - DnD functionality
   - Drag candidate between phases
   - Reorder within same phase
   - Verify persistence

5. **accessibility.spec.ts** - Accessibility testing
   - Run axe-core on all pages
   - Keyboard navigation
   - Screen reader compatibility

---

## 📊 Code Coverage

### Coverage Targets
- **Lines**: 80%
- **Functions**: 80%
- **Branches**: 80%
- **Statements**: 80%

### Backend Coverage
```bash
cd backend
pytest tests/ --cov --cov-report=term-missing
```

View detailed HTML report:
```bash
pytest tests/ --cov --cov-report=html
open htmlcov/index.html
```

### Frontend Coverage
```bash
cd frontend
npm run test:cov
```

View detailed HTML report:
```bash
npm run test:cov
open coverage/index.html
```

---

## 🐛 Debugging Tests

### Backend Debugging

**Print debug info:**
```python
def test_something(test_db):
    # Add print statements
    print(f"Database: {test_db}")
    
    # Or use pytest's built-in
    import pytest
    pytest.set_trace()  # Drops into debugger
```

**Run with output:**
```bash
pytest tests/ -v -s  # -s shows print statements
```

**Run failed tests only:**
```bash
pytest --lf  # last failed
pytest --ff  # failed first
```

### Frontend Debugging

**Debug in browser:**
```bash
npm run test:ui  # Opens Vitest UI
```

**Print debug info:**
```typescript
it('test something', () => {
  const { debug } = render(<Component />)
  debug()  // Prints DOM tree
  
  // Or use screen
  screen.debug()
})
```

**Run with Node debugger:**
```bash
node --inspect-brk ./node_modules/.bin/vitest --run
```

---

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-python@v4
        with:
          python-version: '3.12'
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
          pip install -r requirements-test.txt
      - name: Run tests
        run: |
          cd backend
          pytest tests/ --cov --cov-report=xml
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: cd frontend && npm ci
      - name: Run tests
        run: cd frontend && npm run test:cov
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

---

## 📝 Writing New Tests

### Backend Test Template

```python
# tests/test_new_feature.py
import pytest
from models import Something

class TestNewFeature:
    """Test new feature functionality."""
    
    def test_basic_case(self, test_client, auth_headers):
        """Test the basic case."""
        response = test_client.get("/endpoint", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["key"] == "expected_value"
    
    def test_error_case(self, test_client, auth_headers):
        """Test error handling."""
        response = test_client.get("/invalid", headers=auth_headers)
        
        assert response.status_code == 404
```

### Frontend Test Template

```typescript
// Component.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Component from '../Component'

describe('Component', () => {
  it('renders correctly', () => {
    render(<Component />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
  
  it('handles user interaction', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    
    render(<Component onClick={handleClick} />)
    
    await user.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })
})
```

---

## 🎓 Testing Resources

### Documentation
- [pytest documentation](https://docs.pytest.org/)
- [Vitest documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Playwright](https://playwright.dev/)

### Best Practices
- [Testing Trophy](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)
- [Common Testing Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## 🆘 Troubleshooting

### Backend Issues

**Issue**: Tests fail with database errors
**Solution**: Ensure test database is properly isolated:
```python
@pytest.fixture
def test_db():
    conn = sqlite3.connect(":memory:", check_same_thread=False)
    # ... setup
    yield conn
    conn.close()
```

**Issue**: Import errors
**Solution**: Run from project root and ensure PYTHONPATH is set

### Frontend Issues

**Issue**: `Cannot find module` errors
**Solution**: Check imports use correct paths and aliases

**Issue**: Tests timeout
**Solution**: Increase timeout in vitest.config.ts:
```typescript
test: {
  testTimeout: 10000  // 10 seconds
}
```

---

**Last Updated**: 2026-01-30
**Status**: Backend Complete ✅ | Frontend Partial 🟡 | E2E Pending ⏳
