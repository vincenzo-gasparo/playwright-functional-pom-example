import { test, expect } from '../fixtures';

test.describe('Docs page', () => {
  test.beforeEach(async ({ docsPage }) => {
    await docsPage.goto();
  });

  // ── Title & URL ────────────────────────────────────────────────────────────

  test('has correct page title', async ({ page }) => {
    // Alternation regex handles any word-order variation in the title
    await expect(page).toHaveTitle(/installation.*playwright|playwright.*installation/i);
  });

  test('loads at the correct docs URL', async ({ page }) => {
    // Partial URL match with a regex — survives trailing-slash normalisation
    await expect(page).toHaveURL(/\/docs\/intro/);
  });

  // ── Page structure ─────────────────────────────────────────────────────────

  test('h1 contains "Installation"', async ({ docsPage }) => {
    // toContainText is safer than toHaveText when headings contain hidden
    // anchor children (e.g. Docusaurus "Direct link" icon anchors)
    await expect(docsPage.locators.mainHeading).toContainText('Installation');
  });

  test('sidebar is visible and contains navigation links', async ({ docsPage }) => {
    await expect(docsPage.locators.sidebar).toBeVisible();

    // count() returns a plain number, so we use standard Jest-style expect
    // rather than a Playwright matcher — shows both assertion styles in one test
    const linkCount = await docsPage.locators.sidebarItems.count();
    expect(linkCount).toBeGreaterThan(10);
  });

  // ── Package manager tabs ───────────────────────────────────────────────────

  test('package manager tabs can be switched', async ({ docsPage }) => {
    // Switch to yarn and confirm the active-tab indicator updates
    await docsPage.selectTab('yarn');
    await expect(docsPage.locators.activeTab).toContainText('yarn');

    // Switch again to pnpm — verifies the tab state is not stuck
    await docsPage.selectTab('pnpm');
    await expect(docsPage.locators.activeTab).toContainText('pnpm');
  });

  // ── Content ────────────────────────────────────────────────────────────────

  test('installation page contains code samples', async ({ docsPage }) => {
    // Playwright locators return counts as plain numbers; mixing with
    // standard expect() demonstrates using both matchers in the same file
    const codeBlockCount = await docsPage.locators.codeBlocks.count();
    expect(codeBlockCount).toBeGreaterThan(3);
  });

  // ── Navigation action ──────────────────────────────────────────────────────

  test('clicking API nav link navigates to the API reference', async ({ docsPage, page }) => {
    await docsPage.locators.apiNavLink.click();
    await expect(page).toHaveURL(/\/docs\/api\//);
  });
});
