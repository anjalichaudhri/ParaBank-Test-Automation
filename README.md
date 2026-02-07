# ParaBank Test Automation Framework

A comprehensive test automation framework for ParaBank application using Playwright, TypeScript, and Page Object Model (POM) pattern.

## Project Structure

```
FabricGroup/
├── data/                          # Test data files
│   └── registrationData.json     # User registration test data
├── pages/                         # Page Object Models
│   ├── BasePage.ts               # Base page with common functionality
│   └── ParaBankLoginPage.ts      # ParaBank login/registration page object
├── tests/                         # Test files
│   └── parabank.e2e.spec.ts      # End-to-end test suite (includes API validation)
├── types/                         # TypeScript type definitions
│   └── index.ts                  # Shared type definitions
├── utils/                         # Utility modules
│   ├── apiHelper.ts              # API testing utilities
│   ├── constants.ts              # Application constants
│   ├── logger.ts                 # Logging utilities
│   └── testDataGenerator.ts      # Test data generation utilities
├── playwright.config.ts           # Playwright configuration
└── package.json                   # Project dependencies
```

## Framework Features

### 1. **Naming Conventions**
- **Files**: kebab-case for test files (e.g., `parabank.e2e.spec.ts`), PascalCase for classes
- **Classes**: PascalCase (e.g., `ParaBankLoginPage`, `ApiHelper`)
- **Methods**: camelCase with descriptive names (e.g., `fillRegistrationForm`, `verifyAccountsOverview`)
- **Variables**: camelCase (e.g., `savingsAccountNumber`, `defaultAccountId`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `BASE_URL`, `BILL_PAYMENT_AMOUNT`)

### 2. **Modularization**
- **Page Object Model**: Each page has its own class with encapsulated locators and methods
- **Base Page**: Common functionality extracted to `BasePage` class for reusability
- **Utility Classes**: Separated concerns (API helpers, data generators, logging)
- **Type Definitions**: Centralized TypeScript types for better type safety

### 3. **Reusability**
- **BasePage**: Common page interactions (navigate, fill, click, verify) reusable across all pages
- **TestDataGenerator**: Reusable functions for generating unique test data
- **ApiHelper**: Reusable API testing methods
- **Constants**: Centralized configuration and selectors

### 4. **Readability**
- **JSDoc Comments**: All public methods have descriptive documentation
- **Descriptive Method Names**: Clear, action-oriented method names
- **Organized Code**: Logical grouping of related functionality
- **Logger Utility**: Structured logging for better test debugging

## Key Components

### BasePage
Base class providing common page interaction methods:
- `navigateTo()` - Navigate to URLs
- `waitForElement()` - Wait for elements to be visible
- `fillField()` - Fill input fields
- `clickElement()` - Click elements
- `verifyElementVisible()` - Verify element visibility

### ParaBankLoginPage
Main page object for ParaBank application:
- User registration
- User login/logout
- Account management
- Fund transfers
- Bill payments
- Navigation verification

### ApiHelper
Utility class for API testing:
- `searchTransactionsByAmount()` - Search transactions by amount
- `validateTransactionStructure()` - Validate JSON response structure

### TestDataGenerator
Utility for generating test data:
- `generateUniqueUsername()` - Generate unique usernames
- `generateUniqueFirstName()` - Generate unique first names
- `generateRandomNumber()` - Generate random numbers

### Constants
Centralized configuration:
- `APP_CONFIG` - Application URLs and timeouts
- `TEST_DATA` - Test data constants
- `SELECTORS` - CSS selectors organized by page section
- `MESSAGES` - Expected success/error messages

## Running Tests

```bash
# Run all tests
npx playwright test

# Run specific test file
npx playwright test tests/parabank.e2e.spec.ts

# Run tests in headed mode
npx playwright test --headed

# Run tests with UI mode
npx playwright test --ui

# Generate test report
npx playwright show-report
```

## Test Coverage

### UI Test Scenarios
1. Navigate to ParaBank application
2. Create a new user from registration page
3. Login to the application
4. Verify Global navigation menu
5. Create Savings account and capture account number
6. Validate Accounts overview page displays balance details
7. Transfer funds from account to another account
8. Pay the bill with account

### API Test Scenarios
1. Search transactions using Find transactions API call by amount
2. Validate the details displayed in JSON response

## Best Practices

1. **Page Object Model**: All page interactions are encapsulated in page objects
2. **Separation of Concerns**: Test logic, page objects, and utilities are separated
3. **Type Safety**: TypeScript types ensure compile-time error checking
4. **Reusable Components**: Common functionality extracted to base classes and utilities
5. **Maintainable Code**: Clear naming, documentation, and organization
6. **Error Handling**: Proper error handling and logging throughout

## CI/CD Integration

### Jenkins Integration

This framework includes Jenkins CI/CD integration via `Jenkinsfile` for automated test execution.

## Dependencies

- `@playwright/test` - Playwright testing framework
- `typescript` - TypeScript compiler
- `@types/node` - Node.js type definitions
