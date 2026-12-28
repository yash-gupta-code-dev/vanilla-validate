# VanillaValidator.js

A powerful, extensible, and dependency-free JavaScript form validation library inspired by jQuery Validate.

VanillaValidator supports declarative validation through HTML `data-validate` attributes and integrates with Bootstrap 5 styling. It also includes support for custom components such as Flatpickr, Select2, and QuillJS.

- **Version:** 2.1.0
- **Dependencies:** None
- **Author:** Yash Gupta

---

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Bootstrap Starter Template](#bootstrap-starter-template)
- [Basic Usage](#basic-usage)
- [Validation Rules](#validation-rules)
- [Custom Error Messages](#custom-error-messages)
- [Advanced Examples](#advanced-examples)
- [Custom Options](#custom-options)
- [Resetting Validation](#resetting-validation)
- [Remote Validation](#remote-validation)
- [Supported Integrations](#supported-integrations)
- [How It Works](#how-it-works)
- [Notes and Limitations](#notes-and-limitations)
- [License](#license)

---

## Features

- No jQuery or third-party JavaScript dependency.
- HTML attribute-based validation using `data-validate`.
- Validates fields while users type or change their values.
- Validates the complete form on submission.
- Bootstrap-compatible error classes and messages.
- Custom error messages per field or per validation rule.
- Supports asynchronous remote validation.
- Supports common validation rules such as `required`, `email`, `minlength`, `maxlength`, `min`, and `max`.
- Integrates with Flatpickr, Select2, and QuillJS through supported field handling.
- Supports custom validation rules and messages through the validator instance.

## Installation

Include the library JavaScript file in your project.

```html
<script src="path/to/vanilla-validator.js"></script>
```

No package installation or jQuery dependency is required.

## Bootstrap Starter Template

The following is a basic Bootstrap 5 HTML template with Bootstrap CSS, the Bootstrap JavaScript bundle, and VanillaValidator.

You can use this as a starting point for a new project.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Bootstrap Project</title>

    <!-- Bootstrap CSS -->
    <link
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
        rel="stylesheet"
    >
</head>
<body>

    <div class="container py-5">

        <h1 class="mb-4">Hello Bootstrap!</h1>

        <form id="myForm">

            <div class="mb-3">
                <label for="username" class="form-label">
                    Username
                </label>

                <input
                    type="text"
                    class="form-control"
                    id="username"
                    name="username"
                    data-validate="required|minlength:3|maxlength:20"
                >
            </div>

            <div class="mb-3">
                <label for="email" class="form-label">
                    Email
                </label>

                <input
                    type="email"
                    class="form-control"
                    id="email"
                    name="email"
                    data-validate="required|email"
                >
            </div>

            <button type="submit" class="btn btn-primary">
                Submit
            </button>

        </form>

    </div>

    <!-- Bootstrap JavaScript Bundle (includes Popper) -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

    <!-- VanillaValidator -->
    <script src="path/to/vanilla-validator.js"></script>

    <script>
        const validator = new VanillaValidator('#myForm');
    </script>

</body>
</html>
```

## Basic Usage

### 1. Add validation attributes

Add `data-validate` to the input fields that need validation.

```html
<form id="registerForm">

    <input
        type="text"
        name="username"
        data-validate="required|minlength:3"
    >

    <input
        type="email"
        name="email"
        data-validate="required|email"
    >

    <input
        type="password"
        name="password"
        data-validate="required|minlength:8"
    >

    <button type="submit">Register</button>

</form>
```

### 2. Initialize the validator

```javascript
const validator = new VanillaValidator('#registerForm');
```

The validator automatically:

1. Finds fields inside the selected form that have a `data-validate` attribute.
2. Attaches input or change event listeners.
3. Validates fields as users interact with them.
4. Validates all configured fields when the form is submitted.
5. Prevents the normal form submission when validation fails.

> **Important:** In version 2.1.0, initialize VanillaValidator with a form selector. Fields must be inside that form to be discovered automatically.

## Validation Rules

Multiple rules can be combined using the pipe (`|`) separator.

| Rule | Description | Example |
|---|---|---|
| `required` | Field must not be empty. | `required` |
| `email` | Must be a valid email address. | `email` |
| `url` | Must be a valid HTTP, HTTPS, or FTP URL. | `url` |
| `dateISO` | Must match the supported ISO-style date format. | `dateISO` |
| `number` | Must contain a valid number. | `number` |
| `digits` | Must contain digits only. | `digits` |
| `minlength` | Minimum character length. | `minlength:3` |
| `maxlength` | Maximum character length. | `maxlength:20` |
| `rangelength` | Character length must be within a range. | `rangelength:[3,20]` |
| `min` | Minimum numeric value. | `min:18` |
| `max` | Maximum numeric value. | `max:100` |
| `range` | Numeric value must be within a range. | `range:[18,100]` |
| `step` | Value must be a multiple of the specified step. | `step:5` |
| `equalTo` | Value must match another field. | `equalTo:#password` |
| `remote` | Validate a value using a remote endpoint. | `remote:/api/check/` |

### Combining rules

```html
<input
    type="text"
    name="username"
    data-validate="required|minlength:3|maxlength:20"
>
```

Rules are checked in the order in which they are written. The first failing rule displays its error message.

### Range parameters

Use square brackets for rules that require multiple parameters.

```html
<input
    type="text"
    name="age"
    data-validate="required|range:[18,60]"
>

<input
    type="text"
    name="code"
    data-validate="required|rangelength:[4,8]"
>
```

## Custom Error Messages

You can customize messages using `data-msg` or rule-specific attributes.

### One custom message for the field

```html
<input
    type="email"
    name="email"
    data-validate="required|email"
    data-msg="Please enter a valid email address."
>
```

### Different messages for individual rules

```html
<input
    type="email"
    name="email"
    data-validate="required|email"
    data-msg-required="Email is mandatory."
    data-msg-email="Please provide a valid email address."
>
```

Rule-specific messages (`data-msg-required`, `data-msg-email`, etc.) take priority over the general `data-msg` value.

## Advanced Examples

### Password confirmation

```html
<input
    type="password"
    id="password"
    name="password"
    data-validate="required|minlength:8"
>

<input
    type="password"
    id="confirmPassword"
    name="confirmPassword"
    data-validate="required|equalTo:#password"
    data-msg-equalTo="Passwords do not match."
>
```

### Checkbox

```html
<input
    type="checkbox"
    id="terms"
    name="terms"
    data-validate="required"
>

<label for="terms">I accept the terms and conditions.</label>
```

### Radio group

```html
<label>
    <input
        type="radio"
        name="gender"
        value="male"
        data-validate="required"
    >
    Male
</label>

<label>
    <input
        type="radio"
        name="gender"
        value="female"
        data-validate="required"
    >
    Female
</label>
```

### Custom error placement

Use `data-errors-for` to direct the error styling and message placement to another element inside the form.

```html
<div id="editor"></div>

<input
    type="hidden"
    name="description"
    data-validate="required"
    data-errors-for="#editor"
>
```

This is useful for custom UI components such as rich-text editors.

## Custom Options

You can pass configuration options during initialization.

```javascript
const validator = new VanillaValidator('#myForm', {
    errorClass: 'is-invalid',
    errorElement: 'div',
    errorElementClass: 'invalid-feedback'
});
```

| Option | Default | Description |
|---|---|---|
| `errorClass` | `is-invalid` | CSS class added to invalid fields. |
| `errorElement` | `div` | HTML element used for error messages. |
| `errorElementClass` | `invalid-feedback` | CSS class applied to error message elements. |

## Resetting Validation

Use the `reset()` method to clear validation errors from all configured fields.

```javascript
const validator = new VanillaValidator('#myForm');

// Clear validation errors
validator.reset();
```

## Remote Validation

The `remote` rule sends a POST request to the configured endpoint.

```html
<input
    type="text"
    name="username"
    data-validate="required|remote:/api/check-username/"
    data-msg-remote="This username is already taken."
>
```

The endpoint receives JSON containing the field name and value.

Example request body:

```json
{
    "username": "yash123"
}
```

The endpoint should return a JSON boolean:

```json
true
```

or

```json
false
```

The result is cached for each URL and value combination during the validator instance's lifetime.

> Remote validation is client-side assistance, not a replacement for server-side validation. Always validate sensitive or important data on your backend.

## Supported Integrations

VanillaValidator includes special handling for:

### Flatpickr

If Flatpickr is initialized on a validated field, the validator attaches a validation callback to its `onChange` event.

### Select2

The validator recognizes Select2's hidden accessible select element and places the error styling and message near its visible selection control.

### QuillJS

Use `data-errors-for` to point validation at the Quill editor container. The validator can also apply the error class to the Quill toolbar.

These integrations assume the relevant component is initialized and its expected DOM structure is present.

## How It Works

The library uses the following process:

1. Select a form using `new VanillaValidator('#formId')`.
2. Find all elements inside the form containing `data-validate`.
3. Parse validation rules separated by `|`.
4. Run the corresponding validation method for each rule.
5. Display the first failing rule's message.
6. Clear the error when the field is validated again.
7. On form submission, validate all configured fields and prevent submission if any field is invalid.

## Notes and Limitations

- Version 2.1.0 initializes through a form selector. Standalone field initialization is not currently supported.
- Only fields inside the selected form with `data-validate` are automatically discovered.
- The library sets `novalidate` on the selected form to use its own validation flow instead of native browser validation.
- The current submit handler prevents the default submission and logs form data when validation succeeds. Replace or extend this behavior to connect your own submission logic.
- For remote validation, the endpoint must return a JSON boolean in the format expected by the library.
- Always perform server-side validation as well. Browser-side validation can be bypassed.

---

## License

Add your preferred license information here before publishing or distributing the library.
