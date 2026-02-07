/**
 * ParaBank Login Page Object
 * Handles all interactions with the ParaBank login and registration pages
 */

import { Page, expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { APP_CONFIG, SELECTORS, MESSAGES } from '../utils/constants';
import { RegistrationData } from '../types';

class ParaBankLoginPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // Locator getters for registration form fields
    private get firstNameLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.FIRST_NAME); }
    private get lastNameLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.LAST_NAME); }
    private get addressStreetLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.ADDRESS_STREET); }
    private get addressCityLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.ADDRESS_CITY); }
    private get addressStateLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.ADDRESS_STATE); }
    private get addressZipCodeLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.ADDRESS_ZIP_CODE); }
    private get phoneNumberLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.PHONE_NUMBER); }
    private get ssnLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.SSN); }
    private get usernameLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.USERNAME); }
    private get passwordLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.PASSWORD); }
    private get confirmPasswordLocator(): Locator { return this.page.locator(SELECTORS.REGISTRATION.CONFIRM_PASSWORD); }
    private get registerButtonLocator(): Locator { return this.page.getByRole('button', { name: 'Register' }); }

    /**
     * Navigates to the ParaBank login page
     */
    async navigateToLoginPage(): Promise<void> {
        await this.navigateTo('/');
        const title = this.page.locator('img[alt="ParaBank"]');
        await this.verifyElementVisible(title);
    }

    async clickRegisterLink() {
        await this.page.getByRole('link', {name: 'Register'}).click();
        await this.page.waitForLoadState('domcontentloaded');
        const registrationTitle = this.page.getByRole('heading', {name: 'Signing up is easy!'});
        await expect(registrationTitle).toBeVisible();
        await this.firstNameLocator.waitFor({state: 'visible'});
    }

    /**
     * Fills the registration form with provided data
     * @param registrationData Registration data object
     * @param username Unique username
     * @param firstName Unique first name
     */
    async fillRegistrationForm(registrationData: RegistrationData, username: string, firstName: string): Promise<void> {
        await this.waitForElement(this.firstNameLocator);
        await this.fillField(this.firstNameLocator, firstName);
        await this.fillField(this.lastNameLocator, registrationData.lastName);
        await this.fillField(this.addressStreetLocator, registrationData.address.street);
        await this.fillField(this.addressCityLocator, registrationData.address.city);
        await this.fillField(this.addressStateLocator, registrationData.address.state);
        await this.fillField(this.addressZipCodeLocator, registrationData.address.zipCode);
        await this.fillField(this.phoneNumberLocator, registrationData.phoneNumber);
        await this.fillField(this.ssnLocator, registrationData.ssn);
        await this.fillField(this.usernameLocator, username);
        await this.fillField(this.passwordLocator, registrationData.password);
        await this.fillField(this.confirmPasswordLocator, registrationData.confirmPassword);
    }
    async clickRegisterButton() {
        await this.registerButtonLocator.click();
    }
    /**
     * Verifies successful user registration
     */
    async verifyRegistrationSuccess(): Promise<void> {
        const successMessage = this.page.getByText(MESSAGES.REGISTRATION_SUCCESS);
        await this.verifyElementVisible(successMessage);
    }

    /**
     * Fills and submits the login form
     * @param username User's username
     * @param password User's password
     */
    async fillLoginForm(username: string, password: string): Promise<void> {
        const usernameField = this.page.locator(SELECTORS.LOGIN.USERNAME);
        const passwordField = this.page.locator(SELECTORS.LOGIN.PASSWORD);
        const loginButton = this.page.getByRole('button', { name: 'Log In' });
        
        await this.fillField(usernameField, username);
        await this.fillField(passwordField, password);
        await this.clickElement(loginButton);
        
        const accountsOverviewHeading = this.page.getByRole('heading', { name: 'Accounts Overview' });
        await this.waitForElement(accountsOverviewHeading);
        await this.verifyElementVisible(accountsOverviewHeading);
    }

    async logout() {
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForLoadState('domcontentloaded');
        // await this.page.getByText('Log Out').click();
        await this.page.getByRole('link', { name: 'Log Out' }).click();

        await this.page.waitForLoadState('networkidle');
        await this.page.waitForLoadState('domcontentloaded');
        await expect(this.page.getByRole('heading', {name: 'Customer Login'})).toBeVisible();
    }

    async clickGlobalNavLink(linkName: string) {
        const headerPanel = this.page.locator('#headerPanel');
        await headerPanel.getByRole('link', {name: linkName, exact: true}).click();
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(500);
    }

    async verifyGlobalNavLink(linkName: string, expectedUrl: string, expectedTitle?: string) {
        await this.clickGlobalNavLink(linkName);
        if (expectedTitle) {
            await expect(this.page).toHaveTitle(new RegExp(expectedTitle, 'i'), { timeout: 10000 });
        }
        await expect(this.page).toHaveURL(new RegExp(expectedUrl), { timeout: 10000 });
        // Navigate back to ParaBank if we went to external site
        if (this.page.url().includes('parasoft.com') && !this.page.url().includes('parabank')) {
            await this.page.goto('https://parabank.parasoft.com/parabank/overview.htm');
            await this.page.waitForLoadState('networkidle');
        }
    }

    async verifyGlobalNavigationMenu(username: string, password: string) {
        // Ensure we're on the accounts overview page first
        await this.page.goto('https://parabank.parasoft.com/parabank/overview.htm');
        await this.page.waitForLoadState('networkidle');
        
        const headerPanel = this.page.locator('#headerPanel');
        const navLinks = ['About Us', 'Services', 'Products', 'Locations', 'Admin Page'];
        
        // Verify all navigation links are visible
        for (const linkName of navLinks) {
            const link = headerPanel.getByRole('link', {name: linkName, exact: true});
            await expect(link).toBeVisible();
        }
        
        // Verify clicking on About Us works (internal link)
        await headerPanel.getByRole('link', {name: 'About Us', exact: true}).click();
        await this.page.waitForLoadState('domcontentloaded');
        await expect(this.page).toHaveURL(/about\.htm/);
        
        // Navigate back to overview
        await this.page.goto('https://parabank.parasoft.com/parabank/overview.htm');
        await this.page.waitForLoadState('networkidle');
    }

    async openNewAccount() {
        await this.page.getByRole('link', {name: 'Open New Account'}).click();
        await this.page.waitForLoadState('networkidle');
        await expect(this.page.getByRole('heading', {name: 'Open New Account'})).toBeVisible();
    }

    async createSavingsAccount() {
        await this.openNewAccount();
        await this.page.locator('select[id="type"]').selectOption('1');
        const defaultAccountOption = this.page.locator('select[id="fromAccountId"] option').first();
        const accountId = await defaultAccountOption.getAttribute('value');
        await this.page.locator('select[id="fromAccountId"]').selectOption(accountId || '');
        await this.page.getByRole('button', {name: 'Open New Account'}).click();
        await this.page.waitForLoadState('networkidle');
        await expect(this.page.getByText(MESSAGES.ACCOUNT_OPENED)).toBeVisible();
        
        await this.page.waitForTimeout(1000);
        
        let accountNumber = '';
        
        // Try to find account number near "Your new account number:" text
        const accountNumberText = this.page.locator('text=/Your new account number:/i');
        if (await accountNumberText.count() > 0) {
            try {
                const parentElement = accountNumberText.locator('..');
                const accountLink = parentElement.locator('a').first();
                if (await accountLink.count() > 0) {
                    await accountLink.waitFor({state: 'visible', timeout: 5000});
                    accountNumber = await accountLink.textContent() || '';
                    if (accountNumber.trim() && /^\d+$/.test(accountNumber.trim())) {
                        return accountNumber.trim();
                    }
                }
            } catch (e) {
                // Try alternative approach - look for link in the same section
                const section = accountNumberText.locator('..').locator('..');
                const links = section.locator('a');
                const linkCount = await links.count();
                for (let i = 0; i < linkCount; i++) {
                    const link = links.nth(i);
                    const linkText = await link.textContent();
                    if (linkText && /^\d+$/.test(linkText.trim())) {
                        return linkText.trim();
                    }
                }
            }
        }
        
        const successSection = this.page.locator('text=Account Opened!').locator('..');
        const accountLinkInSection = successSection.locator('a[id="newAccountId"]');
        if (await accountLinkInSection.count() > 0) {
            accountNumber = await accountLinkInSection.textContent() || '';
            if (accountNumber.trim()) {
                return accountNumber.trim();
            }
        }
        
        const accountLink = this.page.locator('a[id="newAccountId"]');
        const linkCount = await accountLink.count();
        if (linkCount > 0) {
            await accountLink.waitFor({state: 'visible', timeout: 10000});
            accountNumber = await accountLink.textContent() || '';
            if (accountNumber && accountNumber.trim()) {
                return accountNumber.trim();
            }
        }
        
        const accountNumberElement = this.page.locator('#newAccountId');
        const elementCount = await accountNumberElement.count();
        if (elementCount > 0) {
            await accountNumberElement.waitFor({state: 'visible', timeout: 10000});
            accountNumber = await accountNumberElement.textContent() || '';
            if (accountNumber && accountNumber.trim()) {
                return accountNumber.trim();
            }
        }
        
        const accountLinks = this.page.locator('a[href*="activity.htm"]');
        const accountLinkCount = await accountLinks.count();
        if (accountLinkCount > 0) {
            for (let i = 0; i < accountLinkCount; i++) {
                const link = accountLinks.nth(i);
                const linkText = await link.textContent();
                if (linkText && /^\d+$/.test(linkText.trim())) {
                    accountNumber = linkText.trim();
                    return accountNumber;
                }
            }
        }
        
        const allLinks = this.page.locator('a');
        const linkCounts = await allLinks.count();
        for (let i = 0; i < Math.min(linkCounts, 50); i++) {
            const link = allLinks.nth(i);
            const href = await link.getAttribute('href');
            if (href && href.includes('activity.htm')) {
                const linkText = await link.textContent();
                if (linkText && /^\d+$/.test(linkText.trim())) {
                    accountNumber = linkText.trim();
                    return accountNumber;
                }
            }
        }
        
        const pageContent = await this.page.content();
        const accountMatch = pageContent.match(/newAccountId[^>]*>(\d+)</i) || 
                            pageContent.match(/id="newAccountId"[^>]*>(\d+)</i) ||
                            pageContent.match(/Account #(\d+)/i);
        if (accountMatch && accountMatch[1]) {
            accountNumber = accountMatch[1];
            return accountNumber.trim();
        }
        
        throw new Error('Could not extract account number from the page');
    }

    /**
     * Navigates to the Accounts Overview page
     */
    async navigateToAccountsOverview(): Promise<void> {
        await this.page.getByRole('link', { name: 'Accounts Overview' }).click();
        await this.page.waitForLoadState('networkidle');
        const accountsOverviewHeading = this.page.getByRole('heading', { name: 'Accounts Overview' });
        await this.verifyElementVisible(accountsOverviewHeading);
    }

    /**
     * Verifies the accounts overview page displays balance details
     */
    async verifyAccountsOverview(): Promise<void> {
        const currentUrl = this.page.url();
        if (!currentUrl.includes('overview.htm')) {
            await this.navigateToAccountsOverview();
        }
        
        const accountsOverviewHeading = this.page.getByRole('heading', { name: 'Accounts Overview' });
        await this.verifyElementVisible(accountsOverviewHeading);
        
        const accountTable = this.page.locator(SELECTORS.ACCOUNT.ACCOUNTS_TABLE);
        await this.verifyElementVisible(accountTable);
        
        const balanceCells = accountTable.locator('td');
        const balanceCount = await balanceCells.count();
        expect(balanceCount).toBeGreaterThan(0);
    }

    async transferFunds(fromAccountId: string, toAccountId: string, amount: string) {
        await this.page.getByRole('link', {name: 'Transfer Funds'}).click();
        await this.page.waitForLoadState('networkidle');
        await expect(this.page.getByRole('heading', {name: 'Transfer Funds'})).toBeVisible();
        await this.page.locator('input[id="amount"]').fill(amount);
        await this.page.locator('select[id="fromAccountId"]').selectOption(fromAccountId);
        await this.page.locator('select[id="toAccountId"]').selectOption(toAccountId);
        await this.page.getByRole('button', {name: 'Transfer'}).click();
        await this.page.waitForLoadState('networkidle');
        await expect(this.page.getByText(MESSAGES.TRANSFER_COMPLETE)).toBeVisible();
    }

    async payBill(accountId: string, payeeName: string, amount: string, accountNumber: string) {
        await this.page.getByRole('link', {name: 'Bill Pay'}).click();
        await this.page.waitForLoadState('networkidle');
        await expect(this.page.getByRole('heading', {name: 'Bill Payment Service'})).toBeVisible();
        await this.page.locator('input[name="payee.name"]').fill(payeeName);
        await this.page.locator('input[name="payee.address.street"]').fill('123 Test St');
        await this.page.locator('input[name="payee.address.city"]').fill('Test City');
        await this.page.locator('input[name="payee.address.state"]').fill('CA');
        await this.page.locator('input[name="payee.address.zipCode"]').fill('12345');
        await this.page.locator('input[name="payee.phoneNumber"]').fill('123-456-7890');
        await this.page.locator('input[name="payee.accountNumber"]').fill(accountNumber);
        await this.page.locator('input[name="verifyAccount"]').fill(accountNumber);
        await this.page.locator('input[name="amount"]').fill(amount);
        await this.page.locator('select[name="fromAccountId"]').selectOption(accountId);
        await this.page.getByRole('button', {name: 'Send Payment'}).click();
        await this.page.waitForLoadState('networkidle');
        await expect(this.page.getByText(MESSAGES.BILL_PAYMENT_COMPLETE)).toBeVisible();
    }

    async getAccountBalance(accountId: string): Promise<string> {
        await this.verifyAccountsOverview();
        const accountLink = this.page.getByRole('link', {name: accountId});
        const row = accountLink.locator('..').locator('..');
        const balanceCell = row.locator('td').nth(1);
        const balance = await balanceCell.textContent();
        return balance?.trim() || '';
    }
}

export { ParaBankLoginPage };
export default ParaBankLoginPage;