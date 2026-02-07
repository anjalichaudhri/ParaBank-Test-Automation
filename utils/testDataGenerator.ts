/**
 * Test Data Generator Utilities
 * Reusable functions for generating test data
 */

export class TestDataGenerator {
    /**
     * Generates a random number within a specified range
     * @param min Minimum value (inclusive)
     * @param max Maximum value (inclusive)
     * @returns Random number
     */
    static generateRandomNumber(min: number = 0, max: number = 99999): number {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * Generates a unique username by appending random digits
     * @param baseUsername Base username string
     * @returns Unique username with random suffix
     */
    static generateUniqueUsername(baseUsername: string): string {
        return `${baseUsername}${this.generateRandomNumber()}`;
    }

    /**
     * Generates a unique first name by appending random digits
     * @param baseFirstName Base first name string
     * @returns Unique first name with random suffix
     */
    static generateUniqueFirstName(baseFirstName: string): string {
        return `${baseFirstName}${this.generateRandomNumber()}`;
    }

    /**
     * Generates a random email address
     * @param domain Optional domain (default: 'test.com')
     * @returns Random email address
     */
    static generateRandomEmail(domain: string = 'test.com'): string {
        return `testuser${this.generateRandomNumber()}@${domain}`;
    }

    /**
     * Generates a random phone number in US format
     * @returns Random phone number (XXX-XXX-XXXX)
     */
    static generateRandomPhoneNumber(): string {
        const areaCode = this.generateRandomNumber(100, 999);
        const exchange = this.generateRandomNumber(100, 999);
        const number = this.generateRandomNumber(1000, 9999);
        return `${areaCode}-${exchange}-${number}`;
    }

    /**
     * Generates a random SSN in US format
     * @returns Random SSN (XXX-XX-XXXX)
     */
    static generateRandomSSN(): string {
        const part1 = this.generateRandomNumber(100, 999);
        const part2 = this.generateRandomNumber(10, 99);
        const part3 = this.generateRandomNumber(1000, 9999);
        return `${part1}-${part2}-${part3}`;
    }
}
