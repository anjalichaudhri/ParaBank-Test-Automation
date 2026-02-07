/**
 * TypeScript Type Definitions
 * Centralized type definitions for the test framework
 */

export interface RegistrationData {
    firstName: string;
    lastName: string;
    address: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
    };
    phoneNumber: string;
    ssn: string;
    username: string;
    password: string;
    confirmPassword: string;
}

export interface Transaction {
    id: number;
    accountId: number;
    date: number;
    amount: string | number;
    type: string;
    description: string;
}

export interface Account {
    id: number;
    accountNumber?: string;
    type: string;
    balance: number;
}

export interface ApiResponse<T> {
    data: T;
    status: number;
    headers: Record<string, string>;
}
