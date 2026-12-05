import { test, expect } from '../../src/fixtures/pages';

test.describe('Inventory sorting', () => {
  test('sorts by price, low to high @smoke', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('lohi');

    const prices = await loggedInInventory.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorts by name, Z to A @regression', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('za');

    const names = await loggedInInventory.names();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });
});
