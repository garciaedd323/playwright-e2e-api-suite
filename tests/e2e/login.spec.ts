import { test, expect } from '../../src/fixtures/pages';
import { PASSWORD, users } from '../../test-data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user lands on the inventory @smoke', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(users.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('wrong password shows an error @regression', async ({ page, loginPage }) => {
    await loginPage.login(users.standard, 'wrong_password');

    await expect(loginPage.error).toContainText('Username and password do not match');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('locked out user cannot log in @regression', async ({ loginPage }) => {
    await loginPage.login(users.lockedOut, PASSWORD);

    await expect(loginPage.error).toContainText('this user has been locked out');
  });

  test('empty fields ask for the username @regression', async ({ loginPage }) => {
    await loginPage.loginButton.click();

    await expect(loginPage.error).toContainText('Username is required');
  });
});
