import { test as base } from '@playwright/test';
import { createHomePage, type HomePage } from '../pages/home.page';
import { createDocsPage, type DocsPage } from '../pages/docs.page';

/**
 * Custom fixture interface that extends Playwright's built-in `test` fixtures.
 * Each fixture is instantiated fresh for every test and torn down automatically
 * after it completes — no manual setup or teardown required in test files.
 */
interface Fixtures {
  /** Pre-built {@link HomePage} object, ready to use without calling `goto()`. */
  homePage: HomePage;

  /** Pre-built {@link DocsPage} object, ready to use without calling `goto()`. */
  docsPage: DocsPage;
}

/**
 * Extended `test` function with `homePage` and `docsPage` available as fixtures.
 *
 * Import this `test` (and `expect`) in every spec file instead of importing
 * directly from `@playwright/test`. This gives every test instant access to
 * the page objects without any boilerplate.
 *
 * @example
 * ```ts
 * import { test, expect } from '../fixtures';
 *
 * test('hero heading is visible', async ({ homePage }) => {
 *   await homePage.goto();
 *   await expect(homePage.locators.heading).toBeVisible();
 * });
 * ```
 */
export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => {
    await use(createHomePage(page));
  },
  docsPage: async ({ page }, use) => {
    await use(createDocsPage(page));
  },
});

export { expect } from '@playwright/test';
