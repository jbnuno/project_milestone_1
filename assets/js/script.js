const form = document.querySelector("#contact-form");
const submitButton = form.querySelector('button[type="submit"]');
const formStatus = document.querySelector("#form-status");
const storageKey = "contact-form-draft";
const submittedDataKey = "contact-form-submissions";

const requiredMessages = {
    name: "Enter your name.",
    tel: "Enter your contact number.",
    email: "Enter your email address.",
    message: "Enter a message.",
};
const fields = Object.keys(requiredMessages).map((name) => form.elements.namedItem(name));

try {
    const savedDraft = JSON.parse(localStorage.getItem(storageKey));
    if (savedDraft) {
        for (const field of fields) {
            if (typeof savedDraft[field.name] === "string") {
                field.value = savedDraft[field.name];
            }
        }
    }
} catch {
    localStorage.removeItem(storageKey);
}

function getValidationMessage(field) {
    if (!field.value.trim()) {
        return requiredMessages[field.name];
    }

    if (field.type === "email" && field.validity.typeMismatch) {
        return "Enter an email address in the format name@example.com.";
    }

    if (field.type === "tel" && !/[0-9]/.test(field.value)) {
        return "Enter a phone number that includes digits.";
    }

    return "";
}

function showFieldError(field, message) {
    const error = document.getElementById(`${field.name}-error`);
    error.textContent = message;

    if (message) {
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", error.id);
    } else {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    let firstInvalid;
    for (const field of fields) {
        const message = getValidationMessage(field);
        showFieldError(field, message);
        if (message && !firstInvalid) {
            firstInvalid = field;
        }
    }

    if (!firstInvalid) {
        const submission = Object.fromEntries(
            fields.map((field) => [field.name, field.value])
        );
        submission.submittedAt = new Date().toISOString();

        try {
            const savedSubmissions = JSON.parse(
                localStorage.getItem(submittedDataKey)
            );
            const submissions = Array.isArray(savedSubmissions)
                ? savedSubmissions
                : [];
            submissions.push(submission);
            localStorage.setItem(
                submittedDataKey,
                JSON.stringify(submissions)
            );
        } catch {
            localStorage.setItem(
                submittedDataKey,
                JSON.stringify([submission])
            );
        }

        form.reset();
        localStorage.removeItem(storageKey);
        for (const field of fields) {
            showFieldError(field, "");
        }
        formStatus.textContent = "Thank you! Your information was validated and saved privately in this browser.";
        submitButton.focus();
    } else {
        formStatus.textContent = "Check the marked fields and try again.";
        firstInvalid.focus();
    }
});

form.addEventListener("input", (event) => {
    if (fields.includes(event.target)) {
        const message = getValidationMessage(event.target);
        showFieldError(event.target, message);
        formStatus.textContent = "";

        const draft = Object.fromEntries(
            fields.map((field) => [field.name, field.value])
        );
        localStorage.setItem(storageKey, JSON.stringify(draft));
    }
});

form.noValidate = true;
submitButton.disabled = false;
