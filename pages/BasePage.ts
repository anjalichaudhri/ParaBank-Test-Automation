/**
 * Base Page Object
 * Contains common functionality shared across all page objects
 */

import { Page, expect, Locator } from '@playwright/test';
import { APP_CONFIG } from '../utils/constants';

export abstract class BasePage {
    protected page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Navigates to a specific URL
     * @param url URL to navigate to (relative or absolute)
     */
    protected async navigateTo(url: string): Promise<void> {
        const fullUrl = url.startsWith('http') ? url : `${APP_CONFIG.BASE_URL}${url}`;
        await this.page.goto(fullUrl);
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Waits for an element to be visible
     * @param locator Element locator
     * @param timeout Timeout in milliseconds
     */
    protected async waitForElement(locator: Locator, timeout: number = APP_CONFIG.TIMEOUT.DEFAULT): Promise<void> {
        await locator.waitFor({ state: 'visible', timeout });
    }

    /**
     * Fills an input field with text
     * @param locator Input field locator
     * @param text Text to fill
     */
    protected async fillField(locator: Locator, text: string): Promise<void> {
        await this.waitForElement(locator);
        await locator.fill(text);
    }

    /**
     * Clicks an element
     * @param locator Element locator
     */
    protected async clickElement(locator: Locator): Promise<void> {
        await this.waitForElement(locator);
        await locator.click();
    }

    /**
     * Gets text content from an element
     * @param locator Element locator
     * @returns Text content
     */
    protected async getText(locator: Locator): Promise<string> {
        await this.waitForElement(locator);
        const text = await locator.textContent();
        return text?.trim() || '';
    }

    /**
     * Verifies element is visible
     * @param locator Element locator
     */
    protected async verifyElementVisible(locator: Locator): Promise<void> {
        await expect(locator).toBeVisible();
    }

    /**
     * Verifies element contains text
     * @param locator Element locator
     * @param expectedText Expected text content
     */
    protected async verifyElementText(locator: Locator, expectedText: string): Promise<void> {
        await expect(locator).toContainText(expectedText);
    }
}
