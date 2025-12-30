import os
import time
import unittest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

class RegistrationSystemTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
        cls.driver.maximize_window()
        
        if not os.path.exists('screenshots'):
            os.makedirs('screenshots')

        file_path = os.path.abspath("index.html")
        cls.driver.get(f"file:///{file_path}")
        time.sleep(1)

    def setUp(self):
        self.driver.refresh()
        time.sleep(0.5)

    def test_flow_a_negative_scenario(self):
        driver = self.driver
        print("\n--- Flow A: Negative Scenario ---")
        
        driver.find_element(By.ID, "firstName").send_keys("Alice")
        driver.find_element(By.ID, "email").send_keys("alice@example.com")
        driver.find_element(By.ID, "age").send_keys("25")
        
        # Gender
        driver.find_element(By.CSS_SELECTOR, "input[value='female']").find_element(By.XPATH, "..").click()
        
        select = Select(driver.find_element(By.ID, "country"))
        select.select_by_visible_text("USA")
        driver.find_element(By.ID, "phoneNumber").send_keys("1234567890")
        driver.find_element(By.ID, "address").send_keys("123 Wonderland Ave")
        driver.find_element(By.ID, "password").send_keys("StrongP@ss1")
        driver.find_element(By.ID, "confirmPassword").send_keys("StrongP@ss1")
        driver.find_element(By.ID, "terms").find_element(By.XPATH, "..").click()

        # SKIP Last Name

        # Attempt Submit - Button is now ALWAYS ENABLED
        submit_btn = driver.find_element(By.ID, "submitBtn")
        self.assertTrue(submit_btn.is_enabled())
        submit_btn.click()
        
        # Validation: Should NOT see success message, Should see Global Errors
        time.sleep(0.5)
        success_msg = driver.find_element(By.ID, "successMessage")
        self.assertFalse(success_msg.is_displayed(), "Success message appeared on invalid form")

        # Check for Last Name error
        last_name_error = driver.find_element(By.CSS_SELECTOR, ".form-group:has(#lastName) .error-msg").text
        print(f"Last Name Error: {last_name_error}")
        self.assertIn("required", last_name_error.lower())
        
        driver.save_screenshot("screenshots/error-state.png")
        print("Screenshot saved: screenshots/error-state.png")

    def test_flow_b_positive_scenario(self):
        driver = self.driver
        print("\n--- Flow B: Positive Scenario ---")
        
        driver.find_element(By.ID, "firstName").send_keys("Bob")
        driver.find_element(By.ID, "lastName").send_keys("Builder")
        driver.find_element(By.ID, "age").send_keys("30")
        
        driver.find_element(By.CSS_SELECTOR, "input[value='male']").find_element(By.XPATH, "..").click()
        
        driver.find_element(By.ID, "email").send_keys("bob@example.com")
        
        Select(driver.find_element(By.ID, "country")).select_by_visible_text("UK")
        driver.find_element(By.ID, "phoneNumber").send_keys("7894561230")
        
        Select(driver.find_element(By.ID, "state")).select_by_visible_text("England")
        Select(driver.find_element(By.ID, "city")).select_by_visible_text("London")
        
        driver.find_element(By.ID, "address").send_keys("10 Downing St")

        driver.find_element(By.ID, "password").send_keys("SuperSecret1!")
        driver.find_element(By.ID, "confirmPassword").send_keys("SuperSecret1!")
        
        driver.find_element(By.ID, "terms").find_element(By.XPATH, "..").click()

        submit_btn = driver.find_element(By.ID, "submitBtn")
        submit_btn.click()

        success_msg = WebDriverWait(driver, 5).until(
            EC.visibility_of_element_located((By.ID, "successMessage"))
        )
        self.assertTrue(success_msg.is_displayed())
        print("Success Message Displayed.")
        
        time.sleep(1)
        driver.save_screenshot("screenshots/success-state.png")
        print("Screenshot saved: screenshots/success-state.png")

    def test_flow_c_logic_validation(self):
        driver = self.driver
        print("\n--- Flow C: Logic Validation ---")

        country = Select(driver.find_element(By.ID, "country"))
        state = Select(driver.find_element(By.ID, "state"))
        city = Select(driver.find_element(By.ID, "city"))

        country.select_by_visible_text("USA")
        time.sleep(0.2)
        state_options = [o.text for o in state.options]
        self.assertIn("California", state_options)

        state.select_by_visible_text("California")
        time.sleep(0.2)
        city_options = [o.text for o in city.options]
        self.assertIn("Los Angeles", city_options)

        pwd = driver.find_element(By.ID, "password")
        pwd.send_keys("weak")
        strength_text = driver.find_element(By.CLASS_NAME, "strength-text").text
        self.assertNotEqual(strength_text, "Strong")

        pwd.clear()
        pwd.send_keys("StrongP@ss1") 
        strength_text = driver.find_element(By.CLASS_NAME, "strength-text").text
        self.assertEqual(strength_text, "Strong")

        confirm = driver.find_element(By.ID, "confirmPassword")
        confirm.send_keys("Mismatch")
        confirm.send_keys(webdriver.Keys.TAB) 
        
        error_msg = driver.find_element(By.CSS_SELECTOR, ".form-group:has(#confirmPassword) .error-msg").text
        self.assertEqual(error_msg, "Passwords do not match.")

        submit_btn = driver.find_element(By.ID, "submitBtn")
        self.assertTrue(submit_btn.is_enabled())  # Check enabled now!

    @classmethod
    def tearDownClass(cls):
        time.sleep(2)
        cls.driver.quit()

if __name__ == "__main__":
    unittest.main()
