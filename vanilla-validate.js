/**
 * Vanilla-Validator.js v2.1.0
 * A powerful, extensible, and dependency-free validation library inspired by jQuery-Validate.
 * Handles custom components like Flatpickr, Select2, and QuillJS.
 *
 * @author Yash Gupta
 * @version 2.1.0
 */
class VanillaValidator {
    constructor(formSelector, options = {}) {
        this.form = document.querySelector(formSelector);
        if (!this.form) {
            console.error(`Form with selector "${formSelector}" not found.`);
            return;
        }

        this.options = { errorClass: 'is-invalid', errorElement: 'div', errorElementClass: 'invalid-feedback', ...options };
        this.remoteCache = {};
        this.init();
    }

    // Default validation methods inspired by jQuery-Validate
    methods = {
        required: (value, el) => {
            if (el.type === 'checkbox') return el.checked;
            if (el.type === 'radio') return !!this.form.querySelector(`input[name="${el.name}"]:checked`);
            return value.trim() !== '';
        },
        email: value => !value || /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(value),
        url: value => !value || /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i.test(value),
        dateISO: value => !value || /^\d{4}[\/\-](0?[1-9]|1[012])[\/\-](0?[1-9]|[12][0-9]|3[01])$/.test(value),
        number: value => !value || /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/.test(value),
        digits: value => !value || /^\d+$/.test(value),
        minlength: (value, el, param) => !value || value.length >= param,
        maxlength: (value, el, param) => !value || value.length <= param,
        rangelength: (value, el, params) => !value || (value.length >= params[0] && value.length <= params[1]),
        min: (value, el, param) => !value || parseFloat(value) >= param,
        max: (value, el, param) => !value || parseFloat(value) <= param,
        range: (value, el, params) => !value || (parseFloat(value) >= params[0] && parseFloat(value) <= params[1]),
        step: (value, el, param) => {
            if (!value) return true;
            const decimals = (num) => (String(num).split('.')[1] || '').length;
            const valueDecimals = decimals(value);
            const stepDecimals = decimals(param);
            const precision = Math.pow(10, Math.max(valueDecimals, stepDecimals));
            return (Math.round(value * precision) % Math.round(param * precision)) === 0;
        },
        equalTo: (value, el, param) => {
            const target = document.querySelector(param);
            return !value || (target && value === target.value);
        },
        remote: async (value, el, param) => {
            if (!value) return true;
            const url = param;
            const cacheKey = `${url}-${value}`;
            if (this.remoteCache[cacheKey] !== undefined) return this.remoteCache[cacheKey];

            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ [el.name]: value })
                });
                const isValid = await response.json();
                this.remoteCache[cacheKey] = isValid;
                return isValid;
            } catch (error) {
                console.error('Remote validation failed:', error);
                return false;
            }
        }
    };

    // Default error messages
    messages = {
        required: "This field is required.",
        email: "Please enter a valid email address.",
        url: "Please enter a valid URL.",
        dateISO: "Please enter a valid date (YYYY-MM-DD).",
        number: "Please enter a valid number.",
        digits: "Please enter only digits.",
        minlength: len => `Please enter at least ${len} characters.`,
        maxlength: len => `Please enter no more than ${len} characters.`,
        rangelength: (params) => `Please enter a value between ${params[0]} and ${params[1]} characters long.`,
        min: val => `Please enter a value greater than or equal to ${val}.`,
        max: val => `Please enter a value less than or equal to ${val}.`,
        range: (params) => `Please enter a value between ${params[0]} and ${params[1]}.`,
        step: val => `Please enter a multiple of ${val}.`,
        equalTo: "Please enter the same value again.",
        remote: "Please fix this field."
    };

    init() {
        this.form.setAttribute('novalidate', true);
        this.form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const isValid = await this.validateForm();
            if (isValid) {
                alert('Form is valid and ready for submission!');
                console.log('Form Data:', Object.fromEntries(new FormData(this.form).entries()));
            } else {
                console.warn('Validation failed. Form submission prevented.');
            }
        });

        this.form.querySelectorAll('[data-validate]').forEach(field => {
            const eventType = ['checkbox', 'radio', 'select-one', 'select-multiple', 'file'].includes(field.type) ? 'change' : 'input';
            field.addEventListener(eventType, () => this.validateField(field));
            if (field._flatpickr) {
                field._flatpickr.config.onChange.push(() => this.validateField(field));
            }
        });
    }

    async validateForm() {
        const validationPromises = Array.from(this.form.querySelectorAll('[data-validate]')).map(field => this.validateField(field));
        const results = await Promise.all(validationPromises);
        const isFormValid = results.every(result => result);

        if (!isFormValid) {
            const firstError = this.form.querySelector(`.${this.options.errorClass}`);
            firstError?.focus();
            firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return isFormValid;
    }

    async validateField(field) {
        this.clearError(field);
        const rulesAttr = field.dataset.validate;
        if (!rulesAttr) return true;

        const rules = rulesAttr.split('|');
        const value = field.value;

        for (const rule of rules) {
            const { name: ruleName, param } = this._parseRule(rule);
            const method = this.methods[ruleName];

            if (typeof method !== 'function') {
                console.warn(`Unknown validation rule: ${ruleName}`);
                continue;
            }

            const isValid = await method(value, field, param);
            if (!isValid) {
                this.showError(field, ruleName, param);
                return false;
            }
        }
        return true;
    }

    _parseRule(ruleString) {
        let name, param;
        const parts = ruleString.split(':');
        name = parts[0];
        param = parts.slice(1).join(':');

        if (param) {
            if (param.startsWith('[') && param.endsWith(']')) {
                param = JSON.parse(param.replace(/'/g, '"'));
            }
        }
        return { name, param };
    }

    _getMessage(field, ruleName, param) {
        const customMsg = field.dataset[`msg-${ruleName}`] || field.dataset.msg;
        if (customMsg) return customMsg;

        const defaultMsg = this.messages[ruleName];
        return typeof defaultMsg === 'function' ? defaultMsg(param) : defaultMsg;
    }

    showError(field, ruleName, param) {
        const customErrorTargetSelector = field.dataset.errorsFor;
        let fieldToStyle = (field._flatpickr && field._flatpickr.altInput) ? field._flatpickr.altInput : field;

        if (customErrorTargetSelector) {
            const customTarget = this.form.querySelector(customErrorTargetSelector);
            if (customTarget) {
                const toolbar = customTarget.previousElementSibling;
                if (toolbar && toolbar.classList.contains('ql-toolbar')) {
                    toolbar.classList.add(this.options.errorClass);
                }
                fieldToStyle = customTarget;
            }
        }

        fieldToStyle.classList.add(this.options.errorClass);
        field.classList.add(this.options.errorClass);

        let placementTarget = fieldToStyle;

        if (field.classList.contains('select2-hidden-accessible')) {
            placementTarget = field.nextElementSibling;
        } else if (field.type === 'radio' || field.type === 'checkbox') {
            const group = this.form.querySelectorAll(`input[name="${field.name}"]`);
            placementTarget = group[group.length - 1].closest('.form-check') || group[group.length - 1];
        }

        const message = this._getMessage(field, ruleName, param);
        const errorEl = document.createElement(this.options.errorElement);
        errorEl.className = this.options.errorElementClass;
        errorEl.textContent = message;

        const parent = placementTarget.parentNode;
        if (parent.classList.contains('input-group')) {
            parent.parentNode.insertBefore(errorEl, parent.nextSibling);
        } else {
            parent.insertBefore(errorEl, placementTarget.nextSibling);
        }
    }

    clearError(field) {
        const customErrorTargetSelector = field.dataset.errorsFor;

        if (customErrorTargetSelector) {
            const customTarget = this.form.querySelector(customErrorTargetSelector);
            if (customTarget) {
                const toolbar = customTarget.previousElementSibling;
                if (toolbar && toolbar.classList.contains('ql-toolbar')) {
                    toolbar.classList.remove(this.options.errorClass);
                }
                customTarget.classList.remove(this.options.errorClass);
            }
        }

        if (field._flatpickr && field._flatpickr.altInput) {
            field._flatpickr.altInput.classList.remove(this.options.errorClass);
        }

        const groupName = field.name;
        if ((field.type === 'radio' || field.type === 'checkbox') && groupName) {
            const group = this.form.querySelectorAll(`input[name="${groupName}"]`);
            group.forEach(item => item.classList.remove(this.options.errorClass));
            const lastItem = group[group.length - 1].closest('.form-check') || group[group.length - 1];
            const errorEl = lastItem.parentNode.querySelector(`.${this.options.errorElementClass}`);
            if (errorEl) errorEl.remove();
        } else {
            field.classList.remove(this.options.errorClass);
            let placementTarget = (field._flatpickr && field._flatpickr.altInput) ? field._flatpickr.altInput : (customErrorTargetSelector ? this.form.querySelector(customErrorTargetSelector) : field);
            if (field.classList.contains('select2-hidden-accessible')) {
                placementTarget = field.nextElementSibling;
            }

            let container = placementTarget.parentNode.classList.contains('input-group') ? placementTarget.parentNode.parentNode : placementTarget.parentNode;
            const errorEl = container.querySelector(`.${this.options.errorElementClass}`);
            if (errorEl) errorEl.remove();
        }
    }

    reset() {
        this.form.querySelectorAll('[data-validate]').forEach(field => this.clearError(field));
    }
}