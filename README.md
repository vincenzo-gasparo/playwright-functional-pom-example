# pom-example

A reference implementation of the **functional Page Object Model** pattern for [Playwright](https://playwright.dev/), written in TypeScript. Use this project as a starting point or learning resource for structuring real-world e2e test suites.

---

## Why functional POM?

The traditional class-based POM wraps selectors and methods in a `class` with a constructor. The functional variant does the same with a plain factory function and a closure — no `this`, no `new`, no inheritance chains.

```ts
// Class-based (traditional)
class HomePage {
  constructor(private page: Page) {}
  async goto() {
    await this.page.goto('/');
  }
}

// Functional (this project)
const createHomePage = (page: Page) => ({
  async goto() {
    await page.goto('/');
  },
});
```

Benefits:

- **Simpler mental model** — just a function that returns an object
- **No `this` binding issues** — `page` is captured in the closure
- **Composable** — spread a base page object into any page: `{ ...base, ...locators }`
- **Better TypeScript inference** — return types are inferred automatically; no class generics needed

---

## Features

- Functional/closure-based POM pattern (zero classes)
- Fixtures for automatic page object injection via `test.extend()`
- Exposed locators for flexible assertions in test files
- Rich assertion variety: `toHaveTitle`, `toHaveURL`, `toHaveAttribute`, `toContainText`, `toBeEnabled`, `not.toBeEmpty`, `expect.soft`, and more
- ESLint v10 flat config with `typescript-eslint` and `eslint-plugin-playwright`
- Prettier, Husky pre-commit hooks, lint-staged, commitlint (Conventional Commits)
- Docker Compose for containerised test runs
- GitHub Actions CI workflow

---

## Tech stack

| Tool                                                                                         | Version |
| -------------------------------------------------------------------------------------------- | ------- |
| [@playwright/test](https://playwright.dev/)                                                  | `^1.58` |
| [TypeScript](https://www.typescriptlang.org/)                                                | `^5.8`  |
| [ESLint](https://eslint.org/)                                                                | `^10`   |
| [typescript-eslint](https://typescript-eslint.io/)                                           | `^8`    |
| [eslint-plugin-playwright](https://github.com/playwright-community/eslint-plugin-playwright) | `^2`    |
| [Prettier](https://prettier.io/)                                                             | `^3`    |
| [Husky](https://typicode.github.io/husky/)                                                   | `^9`    |
| [commitlint](https://commitlint.js.org/)                                                     | `^20`   |
| [lint-staged](https://github.com/lint-staged/lint-staged)                                    | `^16`   |

---

## Prerequisites

- [Node.js](https://nodejs.org/) 22+
- [pnpm](https://pnpm.io/) 10+ — install with `npm install -g pnpm`

---

## Getting started

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/pom-example.git
cd pom-example

# 2. Install dependencies (also sets up Husky hooks via the prepare script)
pnpm install

# 3. Install Playwright browsers
pnpm exec playwright install --with-deps
```

---

## Running tests

```bash
# Run all tests (all three browsers)
pnpm test

# Run in headed mode (watch the browser)
pnpm test:headed

# Run with the interactive UI
pnpm test:ui

# Open the HTML report from the last run
pnpm test:report
```

To target a single browser:

```bash
pnpm test --project=chromium
pnpm test --project=firefox
pnpm test --project=webkit
```

---

## Linting & formatting

```bash
# Check for lint errors
pnpm lint

# Auto-fix lint errors
pnpm lint:fix

# Check formatting
pnpm format:check

# Auto-format all files
pnpm format
```

---

## Docker

Run the full test suite inside a container (mirrors the CI environment):

```bash
# Build the image
pnpm docker:build

# Run tests (exits with the Playwright exit code)
pnpm docker:up

# Tail container logs
pnpm docker:logs

# Remove containers
pnpm docker:down
```

The test report is mounted to `./playwright-report/` so it is accessible on the host after the run.

---

## Project structure

```
pom-example/
├── .github/
│   └── workflows/
│       └── playwright.yml      # GitHub Actions CI
├── .husky/
│   ├── commit-msg              # Runs commitlint on every commit message
│   └── pre-commit              # Runs lint-staged before every commit
├── src/
│   ├── fixtures/
│   │   └── index.ts            # Custom test fixtures (page object injection)
│   ├── pages/
│   │   ├── base.page.ts        # Shared navigation helpers (navigate, reload, …)
│   │   ├── home.page.ts        # playwright.dev home page object
│   │   └── docs.page.ts        # playwright.dev docs page object
│   └── tests/
│       ├── home.spec.ts        # 13 tests covering the home page
│       └── docs.spec.ts        # 7 tests covering the docs page
├── commitlint.config.ts
├── docker-compose.yml
├── Dockerfile
├── eslint.config.ts
├── package.json
├── playwright.config.ts
├── prettier.config.ts
└── tsconfig.json
```

---

## Page Object Model walkthrough

### 1. Base page (`src/pages/base.page.ts`)

Provides navigation helpers shared by every page object:

```ts
export const createBasePage = (page: Page) => ({
  page,                                           // expose for locator building
  async navigate(path = '/') { ... },
  async getTitle(): Promise<string>   { ... },
  async getURL(): Promise<string>     { ... },
  async reload(): Promise<void>       { ... },
});
```

### 2. Page objects (`src/pages/*.page.ts`)

Each page object spreads `createBasePage` and adds page-specific locators and actions:

```ts
export const createHomePage = (page: Page) => {
  const base = createBasePage(page);

  const locators = {
    heading: page.getByRole('heading', { name: /enables reliable/i }),
    getStartedBtn: page.getByRole('link', { name: /get started/i }).first(),
    // …
  };

  return {
    ...base, // inherit navigate, getTitle, …
    locators, // expose to tests for assertions
    async goto() {
      await base.navigate('/');
    },
    async clickGetStarted() {
      await locators.getStartedBtn.click();
    },
  };
};

export type HomePage = ReturnType<typeof createHomePage>;
```

### 3. Fixtures (`src/fixtures/index.ts`)

Fixtures wire up page objects with Playwright's dependency injection so tests receive them automatically:

```ts
export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => {
    await use(createHomePage(page));
  },
  docsPage: async ({ page }, use) => {
    await use(createDocsPage(page));
  },
});
```

### 4. Tests (`src/tests/*.spec.ts`)

Tests import the extended `test` and use fixtures without any setup boilerplate. Locators are accessed directly for assertions:

```ts
import { test, expect } from '../fixtures';

test.describe('Home page', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('Get Started link points to the installation guide', async ({ homePage }) => {
    await expect(homePage.locators.getStartedBtn).toHaveAttribute('href', /docs\/intro/);
  });

  test('clicking Get Started navigates to the installation guide', async ({ homePage, page }) => {
    await homePage.clickGetStarted();
    await expect(page).toHaveURL(/\/docs\/intro/);
  });
});
```

---

## Commit conventions

This project enforces [Conventional Commits](https://www.conventionalcommits.org/) via `commitlint`. Examples:

```bash
git commit -m "feat: add search page object"
git commit -m "fix: update sidebar locator for new docs layout"
git commit -m "chore: bump playwright to 1.59"
```

---

## CI/CD

The GitHub Actions workflow (`.github/workflows/playwright.yml`) runs on every push and pull request to `main`:

1. Installs `pnpm` and Node.js 22
2. Installs dependencies (`--frozen-lockfile`)
3. Installs the Chromium browser
4. Runs `pnpm test`
5. Uploads the HTML report as a build artifact (retained for 30 days)

---

## License

[MIT](LICENSE)
