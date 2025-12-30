document.addEventListener('DOMContentLoaded', () => {
    const countryData = {
        "USA": {
            code: "+1",
            states: ["California", "New York", "Texas"],
            cities: {
                "California": ["Los Angeles", "San Francisco", "San Diego"],
                "New York": ["New York City", "Buffalo", "Albany"],
                "Texas": ["Houston", "Austin", "Dallas"]
            }
        },
        "India": {
            code: "+91",
            states: ["Maharashtra", "Karnataka", "Delhi"],
            cities: {
                "Maharashtra": ["Mumbai", "Pune", "Nagpur"],
                "Karnataka": ["Bangalore", "Mysore", "Hubli"],
                "Delhi": ["New Delhi", "North Delhi"]
            }
        },
        "UK": {
            code: "+44",
            states: ["England", "Scotland", "Wales"],
            cities: {
                "England": ["London", "Manchester", "Liverpool"],
                "Scotland": ["Edinburgh", "Glasgow"],
                "Wales": ["Cardiff", "Swansea"]
            }
        }
    };

    const form = document.getElementById('registrationForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    const submitBtn = document.getElementById('submitBtn');
    const countrySelect = document.getElementById('country');
    const stateSelect = document.getElementById('state');
    const citySelect = document.getElementById('city');
    const countryCodeDisplay = document.getElementById('countryCodeDisplay');
    const passwordInput = document.getElementById('password');
    const genderCheckboxes = document.querySelectorAll('input[name="gender"]');
    const globalErrorContainer = document.getElementById('globalErrorContainer');

    const updateGlobalErrors = () => {
        globalErrorContainer.innerHTML = '';
        const errors = [];

        inputs.forEach(input => {
            if (input.classList.contains('invalid')) {
                const label = input.closest('.form-group').querySelector('label').innerText.replace(' *', '');
                const msg = input.closest('.form-group').querySelector('.error-msg').textContent;
                if (!errors.some(e => e.includes(label))) {
                    errors.push(`<strong>${label}:</strong> ${msg}`);
                }
            }
        });

        if (document.getElementById('genderError').textContent) {
            errors.push(`<strong>Gender:</strong> ${document.getElementById('genderError').textContent}`);
        }

        if (document.getElementById('termsError').textContent) {
            errors.push(`<strong>Terms:</strong> ${document.getElementById('termsError').textContent}`);
        }

        if (errors.length > 0) {
            globalErrorContainer.classList.remove('hidden');
            errors.forEach(err => {
                const div = document.createElement('div');
                div.className = 'global-error-item';
                div.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${err}`;
                globalErrorContainer.appendChild(div);
            });
        } else {
            globalErrorContainer.classList.add('hidden');
        }
    };

    const showError = (input, message) => {
        const formGroup = input.closest('.form-group');
        const errorDisplay = formGroup.querySelector('.error-msg');
        input.classList.add('invalid');
        input.classList.remove('valid');
        errorDisplay.textContent = message;
        updateGlobalErrors();
        return false;
    };

    const showSuccess = (input) => {
        const formGroup = input.closest('.form-group');
        const errorDisplay = formGroup.querySelector('.error-msg');
        input.classList.remove('invalid');
        input.classList.add('valid');
        errorDisplay.textContent = '';
        updateGlobalErrors();
        return true;
    };

    const isValidEmail = (email) => {
        const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        const disposableDomains = ['tempmail.com', '10minutemail.com', 'mailinator.com', 'throwawaymail.com'];
        if (!re.test(String(email).toLowerCase())) return false;

        const domain = email.split('@')[1];
        if (disposableDomains.includes(domain)) return false;

        return true;
    };

    Object.keys(countryData).forEach(country => {
        let option = document.createElement('option');
        option.value = country;
        option.textContent = country;
        countrySelect.appendChild(option);
    });

    countrySelect.addEventListener('change', function () {
        const selectedCountry = this.value;

        stateSelect.innerHTML = '<option value="">Select State</option>';
        citySelect.innerHTML = '<option value="">Select City</option>';
        stateSelect.disabled = true;
        citySelect.disabled = true;

        if (selectedCountry) {
            const data = countryData[selectedCountry];

            countryCodeDisplay.textContent = data.code;

            data.states.forEach(state => {
                let option = document.createElement('option');
                option.value = state;
                option.textContent = state;
                stateSelect.appendChild(option);
            });
            stateSelect.disabled = false;
        } else {
            countryCodeDisplay.textContent = "+00";
        }
        validateField(this);
    });

    stateSelect.addEventListener('change', function () {
        const selectedCountry = countrySelect.value;
        const selectedState = this.value;

        citySelect.innerHTML = '<option value="">Select City</option>';
        citySelect.disabled = true;

        if (selectedCountry && selectedState) {
            const cities = countryData[selectedCountry].cities[selectedState];
            cities.forEach(city => {
                let option = document.createElement('option');
                option.value = city;
                option.textContent = city;
                citySelect.appendChild(option);
            });
            citySelect.disabled = false;
        }
        validateField(this);
    });

    const validateField = (input) => {
        const name = input.name;
        const value = input.value.trim();

        if (input.type === 'checkbox' && name !== 'gender') {
            if (!input.checked) return showError(input, 'You must agree to the terms.');
            return showSuccess(input);
        }

        if (name === 'gender') {
            const isChecked = Array.from(genderCheckboxes).some(cb => cb.checked);
            const errorDisplay = document.getElementById('genderError');
            if (!isChecked) {
                errorDisplay.textContent = 'Please select a gender.';
                updateGlobalErrors();
                return false;
            } else {
                errorDisplay.textContent = '';
                updateGlobalErrors();
                return true;
            }
        }

        if (input.hasAttribute('required') && value === '') {
            return showError(input, 'This field is required.');
        }

        if (name === 'email') {
            if (!isValidEmail(value)) return showError(input, 'Enter a valid email (no disposable domains).');
        }

        if (name === 'phoneNumber') {
            const phoneRe = /^\d{10}$/;
            if (!phoneRe.test(value.replace(/\D/g, ''))) return showError(input, 'Enter a valid 10-digit phone number.');
        }

        if (name === 'age') {
            if (value < 18 || value > 120) return showError(input, 'Age must be between 18 and 120.');
        }

        if (name === 'password') {
            const strength = checkPasswordStrength(value);
            if (strength === 'Weak') return showError(input, 'Password is too weak.');
        }

        if (name === 'confirmPassword') {
            const pass = document.getElementById('password').value;
            if (value !== pass) return showError(input, 'Passwords do not match.');
        }

        return showSuccess(input);
    };

    const checkPasswordStrength = (password) => {
        const strengthBar = document.querySelector('.strength-bar');
        const strengthText = document.querySelector('.strength-text');
        const container = document.querySelector('.password-strength');

        if (!password) {
            container.classList.remove('active');
            return;
        }
        container.classList.add('active');

        let score = 0;
        if (password.length > 5) score++;
        if (password.length > 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        let width = '0%';
        let color = 'var(--error-color)';
        let label = 'Weak';

        if (score < 3) {
            width = '33%';
            color = 'var(--error-color)';
            label = 'Weak';
        } else if (score < 5) {
            width = '66%';
            color = 'var(--warning-color)';
            label = 'Medium';
        } else {
            width = '100%';
            color = 'var(--success-color)';
            label = 'Strong';
        }

        strengthBar.style.setProperty('--strength-width', width);
        strengthBar.style.setProperty('--strength-color', color);
        strengthText.textContent = label;

        return label;
    };

    passwordInput.addEventListener('input', function () {
        checkPasswordStrength(this.value);
        if (document.getElementById('confirmPassword').value) {
            validateField(document.getElementById('confirmPassword'));
        }
    });

    inputs.forEach(input => {
        input.addEventListener('input', () => {
            if (input.classList.contains('invalid') || input.classList.contains('valid')) {
                validateField(input);
                checkFormValidity();
            }
        });
        input.addEventListener('blur', () => {
            validateField(input);
            checkFormValidity();
        });
    });

    genderCheckboxes.forEach(cb => {
        cb.addEventListener('change', () => {
            if (cb.checked) {
                genderCheckboxes.forEach(other => {
                    if (other !== cb) other.checked = false;
                });
            }
            validateField(cb);
            checkFormValidity();
        });
    });

    const checkFormValidity = () => {
        let isValid = true;
        const requiredInputs = form.querySelectorAll('[required]');
        requiredInputs.forEach(input => {
            if (input.type === 'checkbox') {
                if (!input.checked) isValid = false;
            } else if (!input.value.trim()) {
                isValid = false;
            } else if (input.classList.contains('invalid')) {
                isValid = false;
            }
        });

        const genderChecked = Array.from(genderCheckboxes).some(cb => cb.checked);
        if (!genderChecked) isValid = false;

        if (form.querySelectorAll('.invalid').length > 0) isValid = false;

        return isValid;
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let isFormValid = true;

        inputs.forEach(input => {
            if (input.hasAttribute('required') || input.value.trim() !== '') {
                validateField(input);
            }
        });

        const genderChecked = Array.from(genderCheckboxes).some(cb => cb.checked);
        const genderError = document.getElementById('genderError');
        if (!genderChecked) {
            genderError.textContent = 'Please select a gender.';
            isFormValid = false;
        }

        const terms = document.getElementById('terms');
        if (!terms.checked) {
            showError(terms, 'You must agree to the terms.');
            isFormValid = false;
        }

        if (!checkFormValidity() || !isFormValid) {
            updateGlobalErrors();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (submitBtn.disabled) return;

        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;
        globalErrorContainer.classList.add('hidden');

        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            form.reset();
            document.querySelector('.password-strength').classList.remove('active');
            countryCodeDisplay.textContent = "+00";
            stateSelect.disabled = true;
            citySelect.disabled = true;

            const successMsg = document.getElementById('successMessage');
            successMsg.classList.remove('hidden');

            setTimeout(() => {
                successMsg.classList.add('hidden');
            }, 5000);
        }, 1500);
    });
});
