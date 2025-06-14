<script lang="ts">
    import { onMount, createEventDispatcher } from "svelte";
    // @ts-ignore
    import config from "$lib/portal.config";
    import { ChevronUp, ChevronDown, Check, Home } from "lucide-svelte";
    import * as emailValidator from "email-validator";
    import disposableDomains from "disposable-email-domains";
    import tlds from "tlds";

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

    function isValidEmail(email: string) {
        if (!email) return false;
        if (!emailValidator.validate(email)) {
            emailDomainValid = false;
            emailDomainError = "Please enter a valid email address.";
            return false;
        }
        const domain = email.split("@")[1];
        if (!domain) return false;
        // Use the up-to-date disposable domains list
        if (disposableDomains.includes(domain.toLowerCase())) {
            emailDomainValid = false;
            emailDomainError = "Disposable email addresses are not allowed.";
            return false;
        }
        // Use the up-to-date TLDs list
        const tld = domain.split(".").pop();
        if (!tld || !tlds.includes(tld.toLowerCase())) {
            emailDomainValid = false;
            emailDomainError = "Please use a valid email domain.";
            return false;
        }
        emailDomainValid = true;
        emailDomainError = "";
        return true;
    }
</script>
