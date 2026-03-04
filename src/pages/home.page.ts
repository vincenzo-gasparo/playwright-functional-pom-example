import type { Page } from '@playwright/test';
import { createBasePage } from './base.page';

/**
 * Home page factory for `https://playwright.dev/`.
 *
 * Follows the **functional POM** pattern: a plain closure that returns an
 * object of pre-built locators and action methods. No classes — the factory
 * is a regular function and the returned object is a plain value.
 *
 * **Locators** are exposed publicly so tests can write their own assertions
 * directly against elements, keeping test intent readable.
 *
 * **Action methods** encapsulate multi-step interactions that would otherwise
 * clutter the test body (e.g. navigating to a page, clicking a CTA).
 *
 * @param page - The Playwright {@link Page} instance for this test.
 *
 * @example
 * ```ts
 * const home = createHomePage(page);
 * await home.goto();
 * await home.clickGetStarted();
 * await expect(page).toHaveURL(/docs\/intro/);
 * ```
 */
export const createHomePage = (page: Page) => {
  const base = createBasePage(page);

  /**
   * Pre-built locators for every key element on the home page.
   * Tests consume these directly for assertions; they are never navigated
   * to or interacted with inside action methods (actions call `.click()` etc.
   * to keep responsibilities separated).
   */
  const locators = {
    /** Main hero heading — "Playwright enables reliable end-to-end testing…" */
    heading: page.getByRole('heading', { name: /enables reliable end-to-end/i }),

    /** Primary "GET STARTED" call-to-action button in the hero section. */
    getStartedBtn: page.getByRole('link', { name: /get started/i }).first(),

    /** GitHub repository icon link in the top navigation bar. */
    githubLink: page.getByRole('link', { name: 'GitHub repository' }),

    /** "Docs" text link in the primary navigation bar. */
    navDocs: page.getByRole('link', { name: 'Docs', exact: true }),

    /** "API" text link in the primary navigation bar. */
    navApi: page.getByRole('link', { name: 'API', exact: true }),

    /** "Community" text link in the primary navigation bar. */
    navCommunity: page.getByRole('link', { name: 'Community', exact: true }),

    /** Page `<footer>` element. */
    footer: page.locator('footer'),

    /** First occurrence of the "Any browser" feature copy. */
    anyBrowserText: page.getByText(/any browser/i).first(),

    /** "Resilient" feature section heading. */
    resilientHeading: page.getByRole('heading', { name: /resilient/i }),

    /** "Full isolation" feature section heading. */
    fullIsolationHeading: page.getByRole('heading', { name: /full isolation/i }),

    /** "Powerful Tooling" feature section heading. */
    powerfulToolingHeading: page.getByRole('heading', { name: /powerful tooling/i }),

    /** DocSearch trigger button ("Search ⌘K") in the top navigation bar. */
    searchButton: page.getByRole('button', { name: /search/i }),
  };

  return {
    ...base,
    locators,

    /** Navigate to the home page root (`/`). */
    async goto(): Promise<void> {
      await base.navigate('/');
    },

    /** Click the primary "GET STARTED" call-to-action in the hero section. */
    async clickGetStarted(): Promise<void> {
      await locators.getStartedBtn.click();
    },

    /** Click the "Docs" link in the top navigation bar. */
    async clickDocs(): Promise<void> {
      await locators.navDocs.click();
    },

    /** Click the "Community" link in the top navigation bar. */
    async clickCommunity(): Promise<void> {
      await locators.navCommunity.click();
    },
  };
};

/** Inferred type of the home page object. */
export type HomePage = ReturnType<typeof createHomePage>;
