# Intelligent Registration System

## Project Description
A modern, responsive Registration System featuring a user-friendly form with advanced client-side validations, password strength estimation, and dynamic country-state-city dropdowns. The application is built using semantic HTML5, glassmorphism-style CSS3, and vanilla JavaScript.

## Automation Script Explanation (Step-by-Step)
The automation suite uses **Selenium with Python** to verify that the registration system works correctly under various scenarios.

### 1. Setup Phase
- **Driver Initialization**: The script initializes a Chrome WebDriver instance using `webdriver-manager` to ensure the correct driver version is available.
- **Maximized Window**: The browser window is maximized to ensure all elements are visible and responsive layouts behave as expected on desktop.
- **Loading the Page**: The script dynamically finds the absolute path of `index.html` and loads it into the browser.

### 2. Flow A: Negative Scenario
**Goal**: Verify that the system prevents submission when required information is missing.
1.  **Launch & Log**: Prints the page title and URL to the console.
2.  **Partial Fill**: Fills in First Name, Email, Age, Address, and Password.
3.  **Deliberate Omission**: Deliberately skips the **Last Name** field.
4.  **Submission Attempt**: Clicks the "Create Account" button (which is always enabled).
5.  **Validation Check**:
    -   Asserts that the **Success Message is NOT displayed**.
    -   Checks that the Last Name field shows a specific "required" error message.
6.  **Evidence**: Captures a screenshot named `error-state.png` showing the highlighted errors.

### 3. Flow B: Positive Scenario
**Goal**: Verify that a completely valid form submits successfully.
1.  **Complete Fill**: Inputs valid data into ALL fields:
    -   Personal Info (First/Last name, Age, Gender).
    -   Contact Info (Email, Country/State/City dropdowns, Phone, Address).
    -   Security (Matching Passwords).
    -   Terms & Conditions (Checked).
2.  **Submission**: Clicks the "Create Account" button.
3.  **Success Verification**: Waits for the "Registration Successful!" message to appear using an explicit wait (`WebDriverWait`).
4.  **Evidence**: Captures a screenshot named `success-state.png` showing the success message.

### 4. Flow C: Logic Validation
**Goal**: Verify dynamic behaviors and specific field logic.
1.  **Dynamic Dropdowns**:
    -   Selects "USA" -> Checks if "California" appears in the State dropdown.
    -   Selects "California" -> Checks if "Los Angeles" appears in the City dropdown.
2.  **Password Strength**:
    -   Types "weak" -> Asserts strength is NOT "Strong".
    -   Types "StrongP@ss1" -> Asserts strength IS "Strong".
3.  **Password Mismatch**:
    -   Enters different passwords in Password and Confirm Password fields.
    -   Validates that the "Passwords do not match" error appears.
4.  **Click Validation**: Confirms the submit button remains clickable but blocks submission if errors exist.
