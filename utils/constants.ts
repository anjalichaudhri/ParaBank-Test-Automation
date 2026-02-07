/**
 * Application Constants
 * Centralized location for all constants used across the test framework
 */

export const APP_CONFIG = {
    BASE_URL: 'https://parabank.parasoft.com',
    API_BASE_URL: 'https://parabank.parasoft.com/parabank/services_proxy/bank',
    API_DIRECT_BASE_URL: 'http://parabank.parasoft.com:8080/parabank/services/bank',
    TIMEOUT: {
        DEFAULT: 30000,
        LONG: 60000,
        SHORT: 10000
    }
} as const;

export const TEST_DATA = {
    BILL_PAYMENT_AMOUNT: '25.00',
    TRANSFER_AMOUNT: '50.00',
    MIN_ACCOUNT_BALANCE: 100.00
} as const;

export const SELECTORS = {
    LOGIN: {
        USERNAME: "input[name='username']",
        PASSWORD: "input[name='password']",
        LOGIN_BUTTON: "button:has-text('Log In')"
    },
    REGISTRATION: {
        FIRST_NAME: 'input[id="customer.firstName"]',
        LAST_NAME: 'input[id="customer.lastName"]',
        ADDRESS_STREET: 'input[id="customer.address.street"]',
        ADDRESS_CITY: 'input[id="customer.address.city"]',
        ADDRESS_STATE: 'input[id="customer.address.state"]',
        ADDRESS_ZIP_CODE: 'input[id="customer.address.zipCode"]',
        PHONE_NUMBER: 'input[id="customer.phoneNumber"]',
        SSN: 'input[id="customer.ssn"]',
        USERNAME: 'input[id="customer.username"]',
        PASSWORD: 'input[id="customer.password"]',
        CONFIRM_PASSWORD: 'input[id="repeatedPassword"]',
        REGISTER_BUTTON: "button:has-text('Register')"
    },
    ACCOUNT: {
        ACCOUNTS_TABLE: 'table#accountTable',
        NEW_ACCOUNT_ID: 'a[id="newAccountId"]',
        ACCOUNT_TYPE_DROPDOWN: 'select[id="type"]',
        FROM_ACCOUNT_DROPDOWN: 'select[id="fromAccountId"]'
    }
} as const;

export const MESSAGES = {
    REGISTRATION_SUCCESS: 'Your account was created successfully. You are now logged in.',
    ACCOUNT_OPENED: 'Account Opened!',
    TRANSFER_COMPLETE: 'Transfer Complete!',
    BILL_PAYMENT_COMPLETE: 'Bill Payment Complete'
} as const;
