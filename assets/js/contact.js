const form = document.querySelector("#contact-form");
const submitButton = form.querySelector('button[type="submit"]');
const formStatus = document.querySelector("#form-status");
const requiredMessages = {
    name: "Enter your name.",
    tel: "Enter your contact number.",
    email: "Enter your email address.",
    message: "Enter a message.",
};
const fields = Object.keys(requiredMessages).map((name) => form.elements.namedItem(name));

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
    error.hidden = !message;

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
        formStatus.textContent = "Your entries passed validation. No message was sent.";
    } else if (firstInvalid === document.activeElement) {
        formStatus.textContent = getValidationMessage(firstInvalid);
    } else {
        formStatus.textContent = "Check the marked fields and try again.";
        firstInvalid.focus();
    }
});

form.addEventListener("input", (event) => {
    if (fields.includes(event.target)) {
        showFieldError(event.target, "");
        formStatus.textContent = "";
    }
});

form.noValidate = true;
submitButton.disabled = false;

const loadRepoButton = document.querySelector("#load-repo");
const repoStatus = document.querySelector("#repo-status");
const repoApiUrl = "https://api.github.com/repos/jbnuno/project_milestone_1";
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

loadRepoButton.addEventListener("click", async () => {
    loadRepoButton.disabled = true;
    repoStatus.removeAttribute("data-error");
    repoStatus.textContent = "Loading repository details…";

    try {
        const response = await fetch(repoApiUrl);
        if (!response.ok) {
            throw new Error(`GitHub API returned HTTP ${response.status}`);
        }

        const repo = await response.json();
        const lastPush = dateFormat.format(new Date(repo.pushed_at));
        repoStatus.textContent = `${repo.full_name}. Primary language: ${repo.language ?? "Unavailable"}. Last push: ${lastPush}.`;
    } catch {
        repoStatus.setAttribute("data-error", "");
        repoStatus.textContent = "Repository details are unavailable right now. Try again in a moment.";
    } finally {
        loadRepoButton.disabled = false;
    }
});

loadRepoButton.disabled = false;
