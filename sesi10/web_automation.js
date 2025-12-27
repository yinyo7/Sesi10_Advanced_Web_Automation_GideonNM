const { Builder, By, until } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');
const assert = require('assert');
const fs = require('fs');

describe('SauceDemo Inventory Tests', function () {
  this.timeout(30000);

  let driver;

  /* ---------- HOOKS ---------- */

  // Run once before all tests
  before(async function () {
    driver = await new Builder()
      .forBrowser('firefox')
      .setFirefoxOptions(new firefox.Options())
      .build();
  });

  // Run before each test
  beforeEach(async function () {
    await driver.get('https://www.saucedemo.com/');
  });

  // Run after each test
  afterEach(async function () {
    if (this.currentTest.state === 'failed') {
      const screenshot = await driver.takeScreenshot();
      fs.writeFileSync(
        `./screenshots/${this.currentTest.title}.png`,
        screenshot,
        'base64'
      );
    }
  });

  // Run once after all tests
  after(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  /* ---------- HELPER ---------- */

  async function login(username, password) {
    await driver.wait(until.elementLocated(By.id('user-name')), 5000);
    await driver.findElement(By.id('user-name')).sendKeys(username);
    await driver.findElement(By.id('password')).sendKeys(password);
    await driver.findElement(By.id('login-button')).click();
    await driver.wait(until.urlContains('inventory.html'), 5000);
  }

  /* ---------- TESTS ---------- */

  it('Verify users login successfully with valid credentials', async function () {
    await login('standard_user', 'secret_sauce');

    const currentUrl = await driver.getCurrentUrl();
    assert.strictEqual(
      currentUrl,
      'https://www.saucedemo.com/inventory.html'
    );

    const titleText = await driver.findElement(By.className('title')).getText();
    assert.strictEqual(titleText, 'Products');
  });

  it('Verify products are sorted alphabetically (A to Z)', async function () {
    await login('standard_user', 'secret_sauce');

    const sortDropdown = await driver.findElement(
      By.className('product_sort_container')
    );
    await sortDropdown.findElement(By.css('option[value="az"]')).click();

    const nameElements = await driver.findElements(
      By.className('inventory_item_name')
    );

    const uiNames = [];
    for (let element of nameElements) {
      uiNames.push(await element.getText());
    }

    const expectedSortedNames = [...uiNames].sort();

    assert.deepStrictEqual(
      uiNames,
      expectedSortedNames,
      'The products are not correctly sorted A to Z'
    );
  });

});
