/**
 * Logger Utility
 * Centralized logging for test execution
 */

export class Logger {
    private static logLevel: 'info' | 'debug' | 'error' = 'info';

    static setLogLevel(level: 'info' | 'debug' | 'error') {
        this.logLevel = level;
    }

    static info(message: string, data?: any) {
        if (this.logLevel === 'info' || this.logLevel === 'debug') {
            console.log(`[INFO] ${message}`, data || '');
        }
    }

    static debug(message: string, data?: any) {
        if (this.logLevel === 'debug') {
            console.log(`[DEBUG] ${message}`, data || '');
        }
    }

    static error(message: string, error?: any) {
        console.error(`[ERROR] ${message}`, error || '');
    }

    static logJsonResponse(title: string, data: any) {
        console.log(`\n=== ${title} ===`);
        console.log(JSON.stringify(data, null, 2));
    }

    static logTransaction(transaction: any, index?: number) {
        const prefix = index !== undefined ? `Transaction ${index + 1}` : 'Transaction';
        console.log(`\n--- ${prefix} ---`);
        console.log('ID:', transaction.id, '(type:', typeof transaction.id + ')');
        console.log('Account ID:', transaction.accountId, '(type:', typeof transaction.accountId + ')');
        console.log('Amount:', transaction.amount, '(type:', typeof transaction.amount + ')');
        console.log('Type:', transaction.type, '(type:', typeof transaction.type + ')');
        console.log('Description:', transaction.description, '(type:', typeof transaction.description + ')');
        console.log('Date:', transaction.date, '(type:', typeof transaction.date + ', formatted:', new Date(transaction.date).toISOString() + ')');
    }
}
