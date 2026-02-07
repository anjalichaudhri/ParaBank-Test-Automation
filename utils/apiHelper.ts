/**
 * API Helper Utilities
 * Reusable functions for API testing
 */

import { APIRequestContext, Page } from '@playwright/test';
import { APP_CONFIG } from './constants';

export interface Transaction {
    id: number;
    accountId: number;
    date: number;
    amount: string | number;
    type: string;
    description: string;
}

export class ApiHelper {
    private apiContext: APIRequestContext;
    private page?: Page;

    constructor(apiContext: APIRequestContext, page?: Page) {
        this.apiContext = apiContext;
        this.page = page;
    }

    /**
     * Gets session cookies from the page context
     * @returns Cookie header string
     */
    private async getCookieHeader(): Promise<string> {
        if (!this.page) {
            return '';
        }
        const cookies = await this.page.context().cookies();
        return cookies.map(c => `${c.name}=${c.value}`).join('; ');
    }

    /**
     * Gets default headers for API requests
     * @returns Headers object
     */
    private async getDefaultHeaders(): Promise<Record<string, string>> {
        const cookieHeader = await this.getCookieHeader();
        return {
            'Cookie': cookieHeader,
            'Accept': '*/*',
            'X-Requested-With': 'XMLHttpRequest'
        };
    }

    /**
     * Searches transactions by amount for a specific account
     * @param accountId Account ID to search transactions for
     * @param amount Amount to filter by
     * @returns Array of transactions matching the amount
     */
    async searchTransactionsByAmount(accountId: string, amount: string): Promise<Transaction[]> {
        const headers = await this.getDefaultHeaders();
        const baseURL = APP_CONFIG.API_BASE_URL;
        
        // Try amount-specific endpoint first
        let response = await this.apiContext.get(
            `${baseURL}/accounts/${accountId}/transactions/amount/${amount}`,
            { headers }
        );
        
        // If that fails, get all transactions and filter
        if (!response.ok()) {
            response = await this.apiContext.get(
                `${baseURL}/accounts/${accountId}/transactions/?timeout=30000`,
                { headers }
            );
        }
        
        if (!response.ok()) {
            const errorText = await response.text();
            throw new Error(`API Error: Status ${response.status()}, Response: ${errorText}`);
        }
        
        const transactionsData = await response.json();
        let transactions = Array.isArray(transactionsData) 
            ? transactionsData 
            : (transactionsData.transaction || []);
        
        // Filter by amount if needed
        const amountNum = parseFloat(amount);
        transactions = transactions.filter((t: Transaction) => {
            const txAmount = typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount;
            return Math.abs(txAmount - amountNum) < 0.01;
        });
        
        return transactions;
    }

    /**
     * Validates transaction JSON structure
     * @param transaction Transaction object to validate
     * @returns Validation result with errors if any
     */
    validateTransactionStructure(transaction: any): { isValid: boolean; errors: string[] } {
        const errors: string[] = [];
        
        // Check required properties
        const requiredProps = ['id', 'accountId', 'date', 'amount', 'type', 'description'];
        requiredProps.forEach(prop => {
            if (!(prop in transaction)) {
                errors.push(`Missing required property: ${prop}`);
            }
        });
        
        // Validate types
        if (typeof transaction.id !== 'number') errors.push('id must be a number');
        if (typeof transaction.accountId !== 'number') errors.push('accountId must be a number');
        if (typeof transaction.type !== 'string') errors.push('type must be a string');
        if (typeof transaction.date !== 'number') errors.push('date must be a number');
        if (typeof transaction.description !== 'string') errors.push('description must be a string');
        if (typeof transaction.amount !== 'string' && typeof transaction.amount !== 'number') {
            errors.push('amount must be a string or number');
        }
        
        // Validate values
        if (transaction.id <= 0) errors.push('id must be greater than 0');
        if (transaction.accountId <= 0) errors.push('accountId must be greater than 0');
        if (transaction.date <= 0) errors.push('date must be a valid timestamp');
        if (!['Credit', 'Debit'].includes(transaction.type)) {
            errors.push('type must be "Credit" or "Debit"');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }
}
