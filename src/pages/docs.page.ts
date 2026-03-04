import type { Page } from '@playwright/test';
import { createBasePage } from './base.page';

/**
 * Docs page factory for `https://playwright.dev/docs/intro`.
 *
 * Covers the Getting Started / Installation section of the Playwright docs.
 * Provides locators for structural elements (sidebar, headings, tabs, code
 * blocks) and action methods for common interactions such as switching
 * package-manager tabs or navigating the sidebar.
 *
 * @param page - The Playwright {@link Page} instance for this test.
 *
 * @example
 * ```ts
 * const docs = createDocsPage(page);
 * await docs.goto();
 * await docs.selectTab('yarn');
 * await expect(docs.locators.activeTab).toContainText('yarn');
 * ```
 */
export const createDocsPage = (page: Page) => {
  const base = createBasePage(page);

  /**
   * Pre-built locators for key elements on the docs installation page.
   */
  const locators = {
    /** Top-level `<h1>` heading (e.g. "Installation"). */
    mainHeading: page.getByRole('heading', { level: 1 }),

    /** Docs sidebar `<nav>` container. */
    sidebar: page.locator('nav[aria-label="Docs sidebar"]'),

    /** All anchor links inside the docs sidebar — used for counting and navigation. */
    sidebarItems: page.locator('nav[aria-label="Docs sidebar"] a'),

    /** "Installing Playwright" section heading. */
    installingSection: page.getByRole('heading', { name: /installing playwright/i }),

    /**
     * First "Running the Example Test" section heading.
     * `.first()` prevents a strict-mode violation caused by a second heading
     * "Running the Example Test in UI Mode" that also matches the regex.
     */
    runningTestsSection: page.getByRole('heading', { name: /running the example test/i }).first(),

    /** "API" link in the top navigation bar. */
    apiNavLink: page.getByRole('link', { name: 'API', exact: true }),

    /** The currently selected package-manager tab (`aria-selected="true"`). */
    activeTab: page.locator('[role="tab"][aria-selected="true"]').first(),

    /** The "npm" package-manager tab (first occurrence on the page). */
    npmTab: page.getByRole('tab', { name: 'npm' }).first(),

    /** All `<code>` elements on the page — used to verify code samples exist. */
    codeBlocks: page.locator('code'),
  };

  return {
    ...base,
    locators,

    /** Navigate to the Getting Started / Installation page (`/docs/intro`). */
    async goto(): Promise<void> {
      await base.navigate('/docs/intro');
    },

    /**
     * Click a package-manager tab by its visible label and wait for it to
     * become the active selection.
     *
     * @param name - Visible tab label to select (e.g. `'npm'`, `'yarn'`, `'pnpm'`).
     */
    async selectTab(name: string): Promise<void> {
      await page.getByRole('tab', { name }).first().click();
    },

    /**
     * Click a named link inside the docs sidebar.
     *
     * @param name - Visible link text to match (e.g. `'Writing tests'`).
     */
    async clickSidebarLink(name: string): Promise<void> {
      await locators.sidebar.getByRole('link', { name }).click();
    },

    /**
     * Return the trimmed inner text of the page's `<h1>` heading.
     * Useful for assertions that need the resolved string value.
     */
    async getMainHeadingText(): Promise<string> {
      return locators.mainHeading.innerText();
    },
  };
};

/** Inferred type of the docs page object. */
export type DocsPage = ReturnType<typeof createDocsPage>;
