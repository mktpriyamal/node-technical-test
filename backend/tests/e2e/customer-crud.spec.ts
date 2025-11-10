import { test, expect } from '@playwright/test';
import { setupTestDatabase, teardownTestDatabase, seedTestData } from './setup';

test.describe('Customer CRUD Operations', () => {
  test.beforeEach(async () => {
    await setupTestDatabase();
    await seedTestData();
  });

  test.afterAll(async () => {
    await teardownTestDatabase();
  });

  test('should create a new customer with valid data', async ({ page }) => {
    await page.goto('/');

    // Click "Add New Customer" button
    await page.click('button:has-text("Add New Customer")');

    // Wait for modal to appear
    await expect(page.locator('text=Create New Customer')).toBeVisible();

    // Fill in the form
    await page.fill('input[name="firstName"]', 'Alice');
    await page.fill('input[name="lastName"]', 'Johnson');
    await page.fill('input[name="email"]', 'alice.johnson@example.com');
    await page.fill('input[name="phoneNumber"]', '555-0102');
    await page.fill('input[name="address"]', '123 Main St');
    await page.fill('input[name="city"]', 'Boston');
    await page.fill('input[name="state"]', 'MA');
    await page.fill('input[name="country"]', 'USA');

    // Submit the form
    await page.click('button[type="submit"]:has-text("Create Customer")');

    // Wait for modal to close and customer to appear in table
    await expect(page.locator('text=Create New Customer')).not.toBeVisible();
    await expect(page.locator('text=Alice Johnson')).toBeVisible();
    await expect(page.locator('text=alice.johnson@example.com')).toBeVisible();
  });

  test('should show error when creating customer with duplicate email', async ({ page }) => {
    await page.goto('/');

    // Click "Add New Customer" button
    await page.click('button:has-text("Add New Customer")');

    // Fill in form with existing email
    await page.fill('input[name="firstName"]', 'Duplicate');
    await page.fill('input[name="lastName"]', 'User');
    await page.fill('input[name="email"]', 'john.doe@example.com'); // Existing email

    // Submit the form
    await page.click('button[type="submit"]:has-text("Create Customer")');

    // Should show error message
    await expect(page.locator('text=/email.*already exists/i')).toBeVisible();
  });

  test('should display all customers in the list', async ({ page }) => {
    await page.goto('/');

    // Wait for customers to load
    await page.waitForSelector('table', { timeout: 5000 });

    // Verify seeded customers are displayed
    await expect(page.locator('text=John Doe')).toBeVisible();
    await expect(page.locator('text=john.doe@example.com')).toBeVisible();
    await expect(page.locator('text=Jane Smith')).toBeVisible();
    await expect(page.locator('text=jane.smith@example.com')).toBeVisible();
  });

  test('should edit existing customer and update data', async ({ page }) => {
    await page.goto('/');

    // Wait for customers to load
    await page.waitForSelector('table');

    // Find and click Edit button for John Doe
    const johnRow = page.locator('tr:has-text("John Doe")');
    await johnRow.locator('button:has-text("Edit")').click();

    // Wait for modal to appear
    await expect(page.locator('text=Edit Customer')).toBeVisible();

    // Update the first name
    await page.fill('input[name="firstName"]', 'Jonathan');
    await page.fill('input[name="city"]', 'Chicago');

    // Submit the form
    await page.click('button[type="submit"]:has-text("Update Customer")');

    // Wait for modal to close and verify updated data
    await expect(page.locator('text=Edit Customer')).not.toBeVisible();
    await expect(page.locator('text=Jonathan Doe')).toBeVisible();
    await expect(page.locator('text=John Doe')).not.toBeVisible();
  });

  test('should delete customer with confirmation', async ({ page }) => {
    await page.goto('/');

    // Wait for customers to load
    await page.waitForSelector('table');

    // Find and click Delete button for Jane Smith
    const janeRow = page.locator('tr:has-text("Jane Smith")');
    await janeRow.locator('button:has-text("Delete")').click();

    // Wait for confirmation modal
    await expect(page.locator('text=/are you sure.*delete/i')).toBeVisible();

    // Confirm deletion - use the full button text
    await page.click('button:has-text("Delete Customer")');

    // Wait for modal to close and verify customer is removed
    await expect(page.locator('text=/are you sure.*delete/i')).not.toBeVisible();
    await expect(page.locator('text=Jane Smith')).not.toBeVisible();
    await expect(page.locator('text=jane.smith@example.com')).not.toBeVisible();

    // Verify John Doe is still there
    await expect(page.locator('text=John Doe')).toBeVisible();
  });

  test('should show validation errors for empty required fields', async ({ page }) => {
    await page.goto('/');

    // Click "Add New Customer" button
    await page.click('button:has-text("Add New Customer")');

    // Wait for modal to appear
    await expect(page.locator('text=Create New Customer')).toBeVisible();

    // Try to submit without filling required fields
    await page.click('button[type="submit"]:has-text("Create Customer")');

    // Wait for validation errors to appear
    await page.waitForSelector('text=/required/i', { timeout: 2000 });

    // Should show validation errors
    await expect(page.locator('text=/first name.*required/i')).toBeVisible();
    await expect(page.locator('text=/last name.*required/i')).toBeVisible();
    await expect(page.locator('text=/email.*required/i')).toBeVisible();
  });

  test('should cancel create operation without saving', async ({ page }) => {
    await page.goto('/');

    // Wait for customers to load
    await page.waitForSelector('table');

    // Get initial customer count
    const initialRows = await page.locator('tbody tr').count();

    // Click "Add New Customer" button
    await page.click('button:has-text("Add New Customer")');

    // Fill in some data
    await page.fill('input[name="firstName"]', 'Cancelled');
    await page.fill('input[name="lastName"]', 'User');
    await page.fill('input[name="email"]', 'cancelled@example.com');

    // Click Cancel button
    await page.click('button:has-text("Cancel")');

    // Modal should close
    await expect(page.locator('text=Create New Customer')).not.toBeVisible();

    // Customer count should remain the same
    const finalRows = await page.locator('tbody tr').count();
    expect(finalRows).toBe(initialRows);

    // Cancelled customer should not appear
    await expect(page.locator('text=cancelled@example.com')).not.toBeVisible();
  });

  test('should cancel edit operation without saving changes', async ({ page }) => {
    await page.goto('/');

    // Wait for customers to load
    await page.waitForSelector('table');

    // Find and click Edit button for John Doe
    const johnRow = page.locator('tr:has-text("John Doe")');
    await johnRow.locator('button:has-text("Edit")').click();

    // Wait for modal to appear
    await expect(page.locator('text=Edit Customer')).toBeVisible();

    // Change the first name
    await page.fill('input[name="firstName"]', 'ChangedName');

    // Click Cancel button
    await page.click('button:has-text("Cancel")');

    // Modal should close
    await expect(page.locator('text=Edit Customer')).not.toBeVisible();

    // Original name should still be displayed
    await expect(page.locator('text=John Doe')).toBeVisible();
    await expect(page.locator('text=ChangedName')).not.toBeVisible();
  });
});
