/**
 * ParaBank End-to-End Test Suite
 * Tests the complete user journey from registration to bill payment
 */

import { test, expect, request as playwrightRequest, Page, APIRequestContext } from '@playwright/test';
import { ParaBankLoginPage } from '../pages/ParaBankLoginPage';
import { ApiHelper } from '../utils/apiHelper';
import { TestDataGenerator } from '../utils/testDataGenerator';
import { Logger } from '../utils/logger';
import { APP_CONFIG, TEST_DATA } from '../utils/constants';
import registrationData from '../data/registrationData.json';
import { RegistrationData } from '../types';

// Test state variables
let page: Page;
let username: string;
let firstName: string;
let parabankLoginPage: ParaBankLoginPage;
let savingsAccountNumber: string = '';
let defaultAccountId: string = '';
let apiContext: APIRequestContext;
let apiHelper: ApiHelper;

test.describe('ParaBank E2E Test Suite', () => {
    test.beforeAll(async ({ browser }) => {
        // Initialize browser context and page
        const userContext = await browser.newContext();
        page = await userContext.newPage();
        parabankLoginPage = new ParaBankLoginPage(page);

        // Generate unique test data
        username = TestDataGenerator.generateUniqueUsername(registrationData.username);
        firstName = TestDataGenerator.generateUniqueFirstName(registrationData.firstName);

        // Initialize API context for API validation
        apiContext = await playwrightRequest.newContext({
            ignoreHTTPSErrors: true
        });
        apiHelper = new ApiHelper(apiContext, page);

        Logger.info('Test suite initialized', { username, firstName });
    });

    test.afterAll(async () => {
        // Cleanup resources
        if (page) {
            await page.close();
        }
        if (apiContext) {
            await apiContext.dispose();
        }
        Logger.info('Test suite cleanup completed');
    });

    test('Step 1: Navigate to ParaBank application', async () => {
        await parabankLoginPage.navigateToLoginPage();
        Logger.info('Successfully navigated to ParaBank application');
    });

    test('Step 2: Create a new user from registration page', async () => {
        await parabankLoginPage.navigateToLoginPage();
        await parabankLoginPage.clickRegisterLink();
        await parabankLoginPage.fillRegistrationForm(
            registrationData as RegistrationData,
            username,
            firstName
        );
        await parabankLoginPage.clickRegisterButton();
        await parabankLoginPage.verifyRegistrationSuccess();
        Logger.info('User registration completed', { username });
    });

    test('Step 3: Logout after registration', async () => {
        await parabankLoginPage.logout();
        await page.waitForLoadState('domcontentloaded');
        await expect(page.getByRole('heading', { name: 'Customer Login' })).toBeVisible();
        Logger.info('User logged out successfully');
    });

    test('Step 4: Login to the application', async () => {
        const usernameInput = page.locator("input[name='username']");
        await usernameInput.waitFor({ state: 'attached', timeout: APP_CONFIG.TIMEOUT.DEFAULT });
        await usernameInput.waitFor({ state: 'visible', timeout: APP_CONFIG.TIMEOUT.DEFAULT });
        await page.goto(`${APP_CONFIG.BASE_URL}/parabank/index.htm`);
        await parabankLoginPage.fillLoginForm(username, registrationData.password);
        Logger.info('User logged in successfully', { username });
    });

    test('Step 5: Verify Global navigation menu in home page', async () => {
        await parabankLoginPage.verifyGlobalNavigationMenu(username, registrationData.password);
        Logger.info('Global navigation menu verified');
    });

    test('Step 6: Create Savings account and capture account number', async () => {
        // Ensure we're logged in and on the accounts overview page
        await page.goto(`${APP_CONFIG.BASE_URL}/parabank/overview.htm`);
        await page.waitForLoadState('networkidle');

        // Wait for accounts table to be visible
        const accountsTable = page.locator('table#accountTable');
        await accountsTable.waitFor({ state: 'visible', timeout: APP_CONFIG.TIMEOUT.DEFAULT });

        // Get the first account ID
        const firstAccountLink = accountsTable.locator('tbody tr').first().locator('a').first();
        await firstAccountLink.waitFor({ state: 'visible', timeout: APP_CONFIG.TIMEOUT.SHORT });
        defaultAccountId = await firstAccountLink.textContent() || '';
        expect(defaultAccountId).toBeTruthy();
        expect(defaultAccountId.length).toBeGreaterThan(0);

        // Create savings account and capture the account number
        savingsAccountNumber = await parabankLoginPage.createSavingsAccount();
        expect(savingsAccountNumber).toBeTruthy();
        expect(savingsAccountNumber.length).toBeGreaterThan(0);
        Logger.info('Savings account created', { savingsAccountNumber, defaultAccountId });
    });

    test('Step 7: Validate Accounts overview page displays balance details', async () => {
        await parabankLoginPage.verifyAccountsOverview();
        Logger.info('Accounts overview page validated');
    });

    test('Step 8: Transfer funds from account to another account', async () => {
        expect(defaultAccountId).toBeTruthy();
        expect(savingsAccountNumber).toBeTruthy();
        await parabankLoginPage.transferFunds(
            defaultAccountId,
            savingsAccountNumber,
            TEST_DATA.TRANSFER_AMOUNT
        );
        Logger.info('Funds transferred', {
            from: defaultAccountId,
            to: savingsAccountNumber,
            amount: TEST_DATA.TRANSFER_AMOUNT
        });
    });

    test('Step 9: Pay the bill with account', async () => {
        expect(savingsAccountNumber).toBeTruthy();
        await parabankLoginPage.payBill(
            savingsAccountNumber,
            'Test Payee',
            TEST_DATA.BILL_PAYMENT_AMOUNT,
            '123456789'
        );
        Logger.info('Bill payment completed', {
            accountId: savingsAccountNumber,
            amount: TEST_DATA.BILL_PAYMENT_AMOUNT
        });
    });

    test('Step 10: Search transactions using Find transactions API and validate JSON response', async () => {
        expect(savingsAccountNumber).toBeTruthy();

        // Search transactions by amount
        const transactions = await apiHelper.searchTransactionsByAmount(
            savingsAccountNumber,
            TEST_DATA.BILL_PAYMENT_AMOUNT
        );

        expect(transactions.length).toBeGreaterThan(0);
        Logger.logJsonResponse('Transaction Search Results', transactions);

        // Find payment transaction
        const paymentTransaction = transactions.find((t: any) =>
            t.type === 'Debit' ||
            t.description?.toLowerCase().includes('payment') ||
            t.description?.toLowerCase().includes('bill')
        );

        expect(paymentTransaction).toBeDefined();
        if (!paymentTransaction) {
            throw new Error('Payment transaction not found in the response');
        }

        Logger.logTransaction(paymentTransaction, 0);

        // Validate transaction structure
        const validation = apiHelper.validateTransactionStructure(paymentTransaction);
        expect(validation.isValid).toBeTruthy();
        if (!validation.isValid) {
            Logger.error('Transaction validation failed', validation.errors);
        }

        // Validate payment transaction values
        expect(paymentTransaction.type).toBe('Debit');
        const transactionAmount = typeof paymentTransaction.amount === 'string'
            ? parseFloat(paymentTransaction.amount)
            : paymentTransaction.amount;
        expect(Math.abs(transactionAmount - parseFloat(TEST_DATA.BILL_PAYMENT_AMOUNT))).toBeLessThan(0.01);

        // Validate accountId matches
        expect(paymentTransaction.accountId.toString()).toBe(savingsAccountNumber);

        // Validate date is reasonable
        const transactionDate = new Date(paymentTransaction.date);
        const now = new Date();
        const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        expect(transactionDate.getTime()).toBeLessThanOrEqual(now.getTime());
        expect(transactionDate.getTime()).toBeGreaterThanOrEqual(oneYearAgo.getTime());

        // Validate all transactions in response
        Logger.info(`Validating ${transactions.length} transaction(s)`);
        transactions.forEach((transaction: any, index: number) => {
            Logger.logTransaction(transaction, index);

            // Validate required properties
            expect(transaction).toHaveProperty('id');
            expect(transaction).toHaveProperty('accountId');
            expect(transaction).toHaveProperty('date');
            expect(transaction).toHaveProperty('amount');
            expect(transaction).toHaveProperty('type');
            expect(transaction).toHaveProperty('description');

            // Validate data types
            expect(typeof transaction.id).toBe('number');
            expect(typeof transaction.accountId).toBe('number');
            expect(typeof transaction.amount === 'string' || typeof transaction.amount === 'number').toBeTruthy();
            expect(typeof transaction.type).toBe('string');
            expect(typeof transaction.date).toBe('number');
            expect(typeof transaction.description).toBe('string');

            // Validate data values
            expect(transaction.id).toBeGreaterThan(0);
            expect(transaction.accountId).toBeGreaterThan(0);
            expect(transaction.accountId.toString()).toBe(savingsAccountNumber);
            expect(transaction.date).toBeGreaterThan(0);
            expect(['Credit', 'Debit']).toContain(transaction.type);
            expect(transaction.description.trim().length).toBeGreaterThan(0);

            // Validate amount is reasonable
            const amountValue = typeof transaction.amount === 'string'
                ? parseFloat(transaction.amount)
                : transaction.amount;
            expect(!isNaN(amountValue)).toBeTruthy();
            expect(amountValue).toBeGreaterThanOrEqual(0);
            expect(amountValue).toBeLessThan(1000000);
        });

        Logger.info('API transaction validation completed successfully');
    });
});
