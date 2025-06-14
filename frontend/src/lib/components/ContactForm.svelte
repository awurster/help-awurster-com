<script lang="ts">
    import { createEventDispatcher, onMount } from "svelte";
    import { fade } from "svelte/transition";
    import { Home, Send } from "lucide-svelte";
    import { ChevronUp, ChevronDown, Check } from "lucide-svelte";
    import * as emailValidator from "email-validator";
    // @ts-ignore
    import config from "$lib/portal.config";
    const formConfig = config.apps[0].form;
    let name = "";
    let email = "";
    let message = "";
    export let currentStep = 1;
    const totalSteps = 3;
    let isSubmitting = false;
    let submitStatus: "idle" | "success" | "error" = "idle";
    let submittedEmail = "";
    let emailDomainValid = true;
    let emailDomainError = "";
    const dispatch = createEventDispatcher();

    // Security constants
    const MAX_NAME_LENGTH = 100;
    const MAX_EMAIL_LENGTH = 254; // RFC 5321
    const MAX_MESSAGE_LENGTH = 1000;
    const NAME_PATTERN = "^[a-zA-Z0-9\\s\\-\\'\\.,]+$"; // Only letters, numbers, spaces, and basic punctuation
    const EMAIL_PATTERN = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";

    // Sanitization functions
    function sanitizeName(input: string): string {
        return input
            .trim()
            .replace(/[<>]/g, "") // Remove potential HTML tags
            .replace(/[&]/g, "&amp;") // Escape ampersands
            .slice(0, MAX_NAME_LENGTH);
    }

    function sanitizeEmail(input: string): string {
        return input
            .trim()
            .toLowerCase()
            .replace(/[<>]/g, "") // Remove potential HTML tags
            .replace(/[&]/g, "&amp;") // Escape ampersands
            .slice(0, MAX_EMAIL_LENGTH);
    }

    function sanitizeMessage(input: string): string {
        return input
            .trim()
            .replace(/[<>]/g, "") // Remove potential HTML tags
            .replace(/[&]/g, "&amp;") // Escape ampersands
            .replace(/\n{3,}/g, "\n\n") // Limit consecutive newlines
            .slice(0, MAX_MESSAGE_LENGTH);
    }

    // Input handlers with sanitization
    function handleNameInput(e: Event) {
        const input = (e.target as HTMLInputElement).value;
        name = sanitizeName(input);
    }

    function handleEmailInput(e: Event) {
        const input = (e.target as HTMLInputElement).value;
        email = sanitizeEmail(input);
    }

    function handleMessageInput(e: Event) {
        const input = (e.target as HTMLTextAreaElement).value;
        message = sanitizeMessage(input);
    }

    onMount(() => {
        if (typeof window !== "undefined") {
            const stored = localStorage.getItem("submittedEmail");
            if (stored) submittedEmail = stored;
        }
    });

    function nextStep() {
        if (currentStep < totalSteps) {
            currentStep++;
            dispatch("step", { currentStep });
        }
    }
    function prevStep() {
        if (currentStep > 1) {
            currentStep--;
            dispatch("step", { currentStep });
        }
    }
    async function handleSubmit() {
        isSubmitting = true;
        submitStatus = "idle";
        try {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            submitStatus = "success";
            submittedEmail = email;
            if (typeof window !== "undefined") {
                localStorage.setItem("submittedEmail", submittedEmail);
            }
        } catch (error) {
            submitStatus = "error";
        } finally {
            isSubmitting = false;
        }
    }
    function isValidName(name: string): boolean {
        if (!name) return false;
        if (name.length < 2) return false;
        if (name.length > MAX_NAME_LENGTH) return false;
        return new RegExp(NAME_PATTERN).test(name);
    }
    function isValidEmail(email: string) {
        if (!email) return false;

        // Use email-validator for RFC-compliant validation
        if (!emailValidator.validate(email)) {
            emailDomainValid = false;
            emailDomainError = "Please enter a valid email address.";
            return false;
        }

        // Additional checks for common spam patterns
        const domain = email.split("@")[1];
        if (!domain) return false;

        // Check for disposable email domains
        const disposableDomains = [
            "tempmail.com",
            "throwawaymail.com",
            "mailinator.com",
            "guerrillamail.com",
            "10minutemail.com",
            "yopmail.com",
            "temp-mail.org",
            "sharklasers.com",
            "guerrillamail.info",
            "guerrillamail.biz",
            "guerrillamail.com",
            "guerrillamail.de",
            "guerrillamail.net",
            "guerrillamail.org",
            "guerrillamailblock.com",
            "spam4.me",
            "trashmail.com",
            "trashmail.me",
            "trashmail.net",
            "trashmail.org",
        ];

        if (disposableDomains.some((d) => domain.toLowerCase().includes(d))) {
            emailDomainValid = false;
            emailDomainError = "Disposable email addresses are not allowed.";
            return false;
        }

        // Check for valid TLD
        const tld = domain.split(".").pop();
        const validTlds = [
            "com",
            "org",
            "net",
            "io",
            "co",
            "ai",
            "edu",
            "gov",
            "us",
            "ca",
            "uk",
            "de",
            "fr",
            "jp",
            "au",
            "ch",
            "it",
            "nl",
            "se",
            "no",
            "es",
            "mil",
            "info",
            "biz",
            "xyz",
            "dev",
            "app",
            "me",
            "tv",
            "pro",
            "site",
            "online",
            "store",
            "tech",
            "cloud",
            "gg",
            "io",
        ];

        if (!tld || !validTlds.includes(tld.toLowerCase())) {
            emailDomainValid = false;
            emailDomainError = "Please use a valid email domain.";
            return false;
        }

        emailDomainValid = true;
        emailDomainError = "";
        return true;
    }
    function handleKeydownStep1(e: KeyboardEvent) {
        if ((e.key === "Tab" || e.key === "Enter") && isValidName(name)) {
            e.preventDefault();
            nextStep();
        } else if (e.key === "Tab" && e.shiftKey) {
            e.preventDefault();
        }
    }
    function handleKeydownStep2(e: KeyboardEvent) {
        if (e.key === "Tab" && e.shiftKey) {
            e.preventDefault();
            prevStep();
        } else if (
            (e.key === "Tab" || e.key === "Enter") &&
            isValidEmail(email)
        ) {
            e.preventDefault();
            nextStep();
        }
    }
    function handleKeydownStep3(e: KeyboardEvent) {
        if (e.key === "Tab" && e.shiftKey) {
            e.preventDefault();
            prevStep();
        } else if ((e.key === "Tab" || e.key === "Enter") && message) {
            e.preventDefault();
            if (!isSubmitting) handleSubmit();
        }
    }
    function goHome() {
        name = "";
        email = "";
        message = "";
        submittedEmail = "";
        submitStatus = "idle";
        currentStep = 1;
        if (typeof window !== "undefined") {
            localStorage.removeItem("submittedEmail");
        }
    }
</script>

<div class="typeform-outer">
    <div class="typeform-progress" aria-hidden={submitStatus === "success"}>
        <div
            class="typeform-progress-bar"
            style="width: {(100 * (currentStep - 1)) / (totalSteps - 1)}%"
        ></div>
    </div>
    <form on:submit|preventDefault={handleSubmit} class="typeform-form">
        {#if submitStatus === "success"}
            <div class="typeform-success" in:fade={{ duration: 300 }}>
                <div class="typeform-success-icon">
                    <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
                        <circle
                            cx="36"
                            cy="36"
                            r="32"
                            stroke="#a1a1aa"
                            stroke-width="4"
                            fill="none"
                        />
                        <polyline
                            points="24 38 34 48 50 28"
                            stroke="#10b981"
                            stroke-width="5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            fill="none"
                        />
                    </svg>
                </div>
                <div class="typeform-success-message">
                    <h2>One time download link successfully sent to</h2>
                    <div class="typeform-success-email">{submittedEmail}</div>
                    <div class="typeform-success-desc">
                        Please check your inbox to retrieve the document.
                    </div>
                </div>
                <button
                    type="button"
                    class="typeform-home-btn"
                    aria-label="Go home"
                    on:click={goHome}
                >
                    <Home size={28} stroke-width={2.2} />
                </button>
            </div>
        {:else if currentStep === 1}
            <div class="typeform-step" in:fade out:fade>
                <div class="chevron-row">
                    <div class="chevron-placeholder"></div>
                </div>
                <h2>{formConfig.title}</h2>
                <p class="intro">{formConfig.intro}</p>
                <h3>{formConfig.fields[0].title}</h3>
                <input
                    type="text"
                    id="name"
                    bind:value={name}
                    on:input={handleNameInput}
                    required
                    placeholder={formConfig.fields[0].label}
                    autofocus
                    on:keydown={handleKeydownStep1}
                    maxlength={MAX_NAME_LENGTH}
                    pattern={NAME_PATTERN}
                    title="Please enter a valid name (letters, numbers, spaces, and basic punctuation only)"
                    class:is-invalid={name && !isValidName(name)}
                />
                {#if name && !isValidName(name)}
                    <div class="field-error">
                        Please enter a valid name (2-100 characters, letters,
                        numbers, spaces, and basic punctuation only)
                    </div>
                {/if}
                <div class="chevron-row">
                    {#if name}
                        <button
                            type="button"
                            class="chevron chevron-down"
                            aria-label="Continue"
                            on:click={nextStep}
                        >
                            <svg
                                width="44"
                                height="44"
                                viewBox="0 0 48 48"
                                fill="none"
                            >
                                <circle
                                    cx="24"
                                    cy="24"
                                    r="22"
                                    stroke="currentColor"
                                    stroke-width="2.5"
                                    fill="rgba(255,255,255,0.07)"
                                />
                                <polyline
                                    points="16 20 24 28 32 20"
                                    stroke="currentColor"
                                    stroke-width="3"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    fill="none"
                                />
                            </svg>
                        </button>
                    {/if}
                </div>
            </div>
        {:else if currentStep === 2}
            <div class="typeform-step" in:fade out:fade>
                <div class="chevron-row">
                    <button
                        type="button"
                        class="chevron chevron-up"
                        aria-label="Back"
                        on:click={prevStep}
                    >
                        <svg
                            width="36"
                            height="36"
                            viewBox="0 0 48 48"
                            fill="none"
                        >
                            <circle
                                cx="24"
                                cy="24"
                                r="22"
                                stroke="currentColor"
                                stroke-width="2.5"
                                fill="rgba(255,255,255,0.07)"
                            />
                            <polyline
                                points="16 28 24 20 32 28"
                                stroke="currentColor"
                                stroke-width="3"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                fill="none"
                            />
                        </svg>
                    </button>
                </div>
                <h3>{formConfig.fields[1].title}</h3>
                <input
                    type="email"
                    id="email"
                    bind:value={email}
                    on:input={handleEmailInput}
                    required
                    placeholder={formConfig.fields[1].label}
                    autofocus
                    on:keydown={handleKeydownStep2}
                    maxlength={MAX_EMAIL_LENGTH}
                    pattern={EMAIL_PATTERN}
                    title="Please enter a valid email address"
                    class:is-invalid={email && !isValidEmail(email)}
                />
                {#if email && !emailDomainValid}
                    <div class="email-domain-error">{emailDomainError}</div>
                {/if}
                <div class="chevron-row">
                    {#if isValidEmail(email)}
                        <button
                            type="button"
                            class="chevron chevron-down"
                            aria-label="Continue"
                            on:click={nextStep}
                        >
                            <svg
                                width="44"
                                height="44"
                                viewBox="0 0 48 48"
                                fill="none"
                            >
                                <circle
                                    cx="24"
                                    cy="24"
                                    r="22"
                                    stroke="currentColor"
                                    stroke-width="2.5"
                                    fill="rgba(255,255,255,0.07)"
                                />
                                <polyline
                                    points="16 20 24 28 32 20"
                                    stroke="currentColor"
                                    stroke-width="3"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    fill="none"
                                />
                            </svg>
                        </button>
                    {/if}
                </div>
            </div>
        {:else if currentStep === 3}
            <div class="typeform-step" in:fade out:fade>
                <div class="chevron-row">
                    <button
                        type="button"
                        class="chevron chevron-up"
                        aria-label="Back"
                        on:click={prevStep}
                    >
                        <svg
                            width="36"
                            height="36"
                            viewBox="0 0 48 48"
                            fill="none"
                        >
                            <circle
                                cx="24"
                                cy="24"
                                r="22"
                                stroke="currentColor"
                                stroke-width="2.5"
                                fill="rgba(255,255,255,0.07)"
                            />
                            <polyline
                                points="16 28 24 20 32 28"
                                stroke="currentColor"
                                stroke-width="3"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                fill="none"
                            />
                        </svg>
                    </button>
                </div>
                <h3>{formConfig.fields[2].title}</h3>
                <textarea
                    id="message"
                    bind:value={message}
                    on:input={handleMessageInput}
                    required={false}
                    placeholder={formConfig.fields[2].label}
                    rows="5"
                    autofocus
                    on:keydown={handleKeydownStep3}
                    maxlength={MAX_MESSAGE_LENGTH}
                ></textarea>
                {#if message.length > MAX_MESSAGE_LENGTH * 0.9}
                    <div class="char-count">
                        {message.length}/{MAX_MESSAGE_LENGTH} characters
                    </div>
                {/if}
                <div class="chevron-row">
                    <button
                        type="submit"
                        class="submit-btn"
                        aria-label="Send"
                        disabled={isSubmitting}
                    >
                        <Send
                            size={22}
                            style="vertical-align: middle; margin-right: 0.5rem;"
                        />
                        Send
                    </button>
                </div>
            </div>
        {/if}
    </form>
</div>

<style>
    :root {
        --hover-bright: #f4f4f5;
        --hover-bg: rgba(244, 244, 245, 0.18);
        --hover-border: #f4f4f5;
    }
    .typeform-outer {
        min-height: 100vh;
        width: 100vw;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--background, #09090f);
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 0;
    }
    .typeform-form {
        background: rgba(30, 30, 35, 0.98);
        border-radius: 24px;
        box-shadow: 0 8px 48px 0 rgba(0, 0, 0, 0.18);
        padding: 3.5rem 2.5rem 2.5rem 2.5rem;
        min-width: 350px;
        max-width: 420px;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
        min-height: 420px;
    }
    .typeform-progress {
        position: absolute;
        top: 0;
        left: 0;
        width: 100vw;
        height: 6px;
        background: rgba(255, 255, 255, 0.04);
        z-index: 10;
    }
    .typeform-progress[aria-hidden="true"] {
        display: none;
    }
    .typeform-progress-bar {
        height: 100%;
        background: linear-gradient(90deg, #a1a1aa, #f4f4f5);
        border-radius: 6px;
        transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .typeform-step,
    .typeform-success {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 340px;
        animation: fadeInUp 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        min-width: 320px;
        max-width: 420px;
        margin: 0 auto;
        background: none;
        box-shadow: none;
        border-radius: 0;
        padding: 0;
    }
    .typeform-success-icon {
        margin-bottom: 2.2rem;
        margin-top: 0.5rem;
    }
    .typeform-success-message {
        text-align: center;
        margin-bottom: 2.2rem;
    }
    .typeform-success-message h2 {
        font-size: 2.1rem;
        font-weight: 700;
        color: var(--foreground, #f4f4f5);
        margin-bottom: 1.2rem;
        letter-spacing: -0.01em;
    }
    .typeform-success-email {
        font-size: 1.35rem;
        font-weight: 600;
        color: #10b981;
        margin-bottom: 1.2rem;
        word-break: break-all;
    }
    .typeform-success-desc {
        color: #a1a1aa;
        font-size: 1.15rem;
        margin-bottom: 2.2rem;
    }
    .typeform-home-btn {
        background: #23232a;
        border: none;
        border-radius: 50%;
        width: 56px;
        height: 56px;
        padding: 0;
        color: #a1a1aa;
        font-size: 1.1rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        transition:
            background 0.18s,
            color 0.18s,
            filter 0.18s;
        margin: 0 auto;
        box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.04);
        justify-content: center;
    }
    .typeform-home-btn:hover,
    .typeform-home-btn:focus {
        background: var(--hover-bg);
        color: var(--hover-bright);
        filter: brightness(1.15);
    }
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(32px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    h2 {
        font-size: 2.3rem;
        font-weight: 700;
        color: var(--foreground, #f4f4f5);
        margin-bottom: 2.2rem;
        text-align: center;
        letter-spacing: -0.01em;
    }
    h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--foreground, #f4f4f5);
        margin-top: 1.5rem;
        margin-bottom: 2.5rem;
        text-align: center;
        letter-spacing: -0.01em;
    }
    input,
    textarea {
        width: 100%;
        padding: 1.2rem 1.1rem;
        background: rgba(255, 255, 255, 0.07);
        border: 1.5px solid rgba(255, 255, 255, 0.13);
        border-radius: 12px;
        color: var(--foreground, #f4f4f5);
        font-size: 1.18rem;
        margin-bottom: 2.2rem;
        transition:
            border-color 0.2s,
            background 0.2s;
        box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.04);
    }
    input:focus,
    textarea:focus {
        outline: none;
        border-color: #a1a1aa;
        background: rgba(255, 255, 255, 0.13);
    }
    input:disabled,
    textarea:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
    input.is-invalid {
        border-color: #ef4444;
        background: rgba(239, 68, 68, 0.08);
    }
    input::placeholder,
    textarea::placeholder {
        color: rgba(255, 255, 255, 0.38);
    }
    .chevron-row {
        width: 100%;
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        min-height: 56px;
        margin-bottom: 0.5rem;
    }
    .chevron-placeholder {
        width: 44px;
        height: 44px;
        display: inline-block;
    }
    .chevron {
        background: none;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto;
        transition:
            background 0.18s,
            border 0.18s,
            color 0.18s,
            filter 0.18s,
            transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        animation: bounce 1.2s infinite alternate;
        outline: none;
        color: var(--foreground, #f4f4f5);
        padding: 0.25rem;
        border-radius: 50%;
    }
    .chevron:active {
        transform: scale(0.95);
    }
    .chevron:hover,
    .chevron:focus {
        background: var(--hover-bg);
        color: var(--hover-bright);
        filter: brightness(1.15);
    }
    .chevron-up {
        /* always in the same place */
    }
    .chevron-down {
        /* always in the same place */
    }
    .submit-message {
        color: #a1a1aa;
        margin-top: 1.2rem;
        font-size: 1.1rem;
        text-align: center;
    }
    .email-domain-error {
        color: #ef4444;
        font-size: 1rem;
        margin-top: -1.5rem;
        margin-bottom: 1.5rem;
        text-align: left;
        width: 100%;
    }
    .field-error {
        color: #ef4444;
        font-size: 0.9rem;
        margin-top: -1.5rem;
        margin-bottom: 1.5rem;
        text-align: left;
        width: 100%;
    }
    .char-count {
        color: #a1a1aa;
        font-size: 0.9rem;
        margin-top: -1.5rem;
        margin-bottom: 1.5rem;
        text-align: right;
        width: 100%;
    }
    .intro {
        color: #f4f4f5;
        font-size: 1.15rem;
        margin-bottom: 2.5rem;
        text-align: center;
        letter-spacing: -0.01em;
    }
    .submit-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        background: linear-gradient(90deg, #6366f1 0%, #0ea5e9 100%);
        color: #fff;
        font-size: 1.15rem;
        font-weight: 600;
        border: none;
        border-radius: 0.75rem;
        padding: 0.85rem 2.2rem;
        margin: 2.2rem auto 0 auto;
        box-shadow: 0 2px 16px 0 rgba(0, 0, 0, 0.1);
        cursor: pointer;
        transition:
            background 0.18s,
            box-shadow 0.18s,
            transform 0.12s;
    }
    .submit-btn:hover,
    .submit-btn:focus {
        background: linear-gradient(90deg, #818cf8 0%, #38bdf8 100%);
        box-shadow: 0 4px 24px 0 rgba(0, 0, 0, 0.16);
        transform: translateY(-2px) scale(1.03);
    }
</style>
