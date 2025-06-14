<script lang="ts">
    import ResumeRequestForm from "$lib/components/ContactForm.svelte";
    import { FileText } from "lucide-svelte";
    import config from "$lib/portal.config";
    let showResumeRequest = false;
    let currentStep = 1;
</script>

<div class="root-container">
    <h1 class="root-title">{config.portalTitle}</h1>
    <p>{config.portalInfo}</p>
    <div class="request-row">
        <button
            class="request-block"
            on:click={() => {
                showResumeRequest = true;
            }}
        >
            <span class="block-icon"
                ><FileText size={38} stroke-width={2.2} /></span
            >
            <span class="block-label">Resume Request</span>
        </button>
    </div>
    {#if showResumeRequest}
        <div class="form-modal">
            <ResumeRequestForm bind:currentStep />
        </div>
    {/if}
</div>

<style>
    :root {
        --hover-bright: #f4f4f5;
        --hover-bg: rgba(244, 244, 245, 0.18);
        --hover-border: #f4f4f5;
    }
    .root-container {
        min-height: 100vh;
        width: 100vw;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        background: var(--background, #09090f);
        padding-top: 4rem;
    }
    .root-title {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--foreground, #f4f4f5);
        margin-bottom: 0.75rem;
        letter-spacing: -0.01em;
        text-align: center;
    }
    .request-row {
        display: flex;
        flex-direction: row;
        gap: 2rem;
        margin-bottom: 3.5rem;
        justify-content: center;
    }
    .request-block {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.07);
        border: 1.5px solid rgba(255, 255, 255, 0.13);
        border-radius: 2rem;
        padding: 2.2rem 2.8rem;
        min-width: 180px;
        min-height: 140px;
        font-size: 1.25rem;
        color: var(--foreground, #f4f4f5);
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
        transition:
            background 0.18s,
            border 0.18s,
            transform 0.18s,
            color 0.18s;
        outline: none;
    }
    .request-block:hover,
    .request-block:focus {
        background: var(--hover-bg);
        border-color: var(--hover-border);
        color: var(--hover-bright);
        transform: translateY(-4px) scale(1.03);
    }
    .block-icon {
        font-size: 2.5rem;
        margin-bottom: 1.1rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .block-label {
        font-size: 1.18rem;
        font-weight: 600;
        letter-spacing: 0.01em;
    }
    .form-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 100;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.32);
        animation: fadeIn 0.3s;
    }
    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
    .hover-bright {
        background: var(--hover-bg) !important;
        border-color: var(--hover-border) !important;
        color: var(--hover-bright) !important;
        filter: brightness(1.15);
        transition:
            background 0.18s,
            border 0.18s,
            color 0.18s,
            filter 0.18s;
    }
    p {
        font-size: 1.2rem;
        color: #a1a1aa;
        margin-bottom: 3.5rem;
    }
</style>
