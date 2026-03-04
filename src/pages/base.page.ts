import type { Page } from '@playwright/test';

/**
 * Base page factory that provides common navigation helpers shared by all
 * page objects. Every page object spreads this to inherit these utilities.
 *
 * @param page - The Playwright {@link Page} instance for this test.
 * @returns An object of shared navigation helpers and the raw `page` ref.
 *
 * @example
 * ```ts
 * const base = createBasePage(page);
 * await base.navigate('/docs/intro');
 * const title = await base.getTitle();
 * ```
 */
export const createBasePage = (page: Page) => ({
  /** The underlying Playwright {@link Page} instance. Exposed so page objects
   *  can build locators against it and tests can use it for page-level assertions
   *  (`expect(page).toHaveURL(...)`, etc.). */
  page,

  /**
   * Navigate to a path relative to the `baseURL` configured in `playwright.config.ts`.
   *
   * @param path - URL path to navigate to. Defaults to `'/'`.
   */
  async navigate(path = '/'): Promise<void> {
    await page.goto(path);
  },

  /** Wait until network activity has settled (`networkidle`).
   *  Useful after interactions that trigger background requests. */
  async waitForLoad(): Promise<void> {
    await page.waitForLoadState('networkidle');
  },

  /** Return the current document `<title>`. */
  async getTitle(): Promise<string> {
    return page.title();
  },

  /** Return the full URL of the current page. */
  async getURL(): Promise<string> {
    return page.url();
  },

  /** Reload the current page and wait for it to reach `load` state. */
  async reload(): Promise<void> {
    await page.reload();
  },
});

/** Inferred type of the base page object. */
export type BasePage = ReturnType<typeof createBasePage>;
