import { test, expect } from '../fixtures';

test.describe('Home page', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  // ── Title & URL ────────────────────────────────────────────────────────────

  test('has correct page title', async ({ page }) => {
    // toHaveTitle accepts a regex — no need for an exact string match
    await expect(page).toHaveTitle(/playwright/i);
  });

  test('loads at the canonical URL', async ({ page }) => {
    // toHaveURL with a full string enforces an exact URL check
    await expect(page).toHaveURL('https://playwright.dev/');
  });

  // ── Hero section ───────────────────────────────────────────────────────────

  test('hero heading contains the brand name', async ({ homePage }) => {
    // toContainText checks for a substring — useful when the full text may change
    await expect(homePage.locators.heading).toContainText('Playwright');
  });

  test('hero heading is not empty', async ({ homePage }) => {
    // Negation: verifies the element has some text content
    await expect(homePage.locators.heading).not.toBeEmpty();
  });

  test('Get Started link points to the installation guide', async ({ homePage }) => {
    // toHaveAttribute with a regex matches partial attribute values
    await expect(homePage.locators.getStartedBtn).toHaveAttribute('href', /docs\/intro/);
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  test('Docs nav link is visible and enabled', async ({ homePage }) => {
    // Chain multiple assertions on the same locator to verify both state and visibility
    await expect(homePage.locators.navDocs).toBeVisible();
    await expect(homePage.locators.navDocs).toBeEnabled();
  });

  test('primary navigation links are all visible', async ({ homePage }) => {
    // expect.soft() collects all failures instead of stopping at the first —
    // ideal for verifying a group of related elements in a single test
    await expect.soft(homePage.locators.navDocs).toBeVisible();
    await expect.soft(homePage.locators.navApi).toBeVisible();
    await expect.soft(homePage.locators.navCommunity).toBeVisible();
  });

  test('GitHub link points to the microsoft/playwright repository', async ({ homePage }) => {
    // Regex attribute assertion: flexible enough to survive minor URL changes
    await expect(homePage.locators.githubLink).toHaveAttribute(
      'href',
      /github\.com\/microsoft\/playwright/,
    );
  });

  test('search button is accessible', async ({ homePage }) => {
    await expect(homePage.locators.searchButton).toBeVisible();
    await expect(homePage.locators.searchButton).toBeEnabled();
  });

  // ── Feature sections ───────────────────────────────────────────────────────

  test('all key feature section headings are present', async ({ homePage }) => {
    // Soft assertions let the test report every missing heading in one run
    // rather than failing on the first absent element
    await expect.soft(homePage.locators.resilientHeading).toBeVisible();
    await expect.soft(homePage.locators.fullIsolationHeading).toBeVisible();
    await expect.soft(homePage.locators.powerfulToolingHeading).toBeVisible();
    await expect.soft(homePage.locators.anyBrowserText).toBeVisible();
  });

  // ── Footer ─────────────────────────────────────────────────────────────────

  test('footer contains a copyright notice', async ({ homePage }) => {
    // Regex with alternatives — matches "©", "Copyright", or any 4-digit year
    await expect(homePage.locators.footer).toContainText(/©|copyright|\d{4}/i);
  });

  // ── Navigation actions ─────────────────────────────────────────────────────

  test('clicking Docs nav navigates to the docs section', async ({ homePage, page }) => {
    await homePage.clickDocs();
    await expect(page).toHaveURL(/\/docs\//);
  });

  test('clicking Get Started navigates to the installation guide', async ({ homePage, page }) => {
    await homePage.clickGetStarted();
    await expect(page).toHaveURL(/\/docs\/intro/);
  });
});
