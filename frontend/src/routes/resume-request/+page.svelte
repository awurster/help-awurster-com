<script lang="ts">
    import ResumeRequestForm from "$lib/components/ContactForm.svelte";
</script>

<div class="contact-page">
    <div class="content">
        <h1>Resume Request</h1>
        <p class="intro">
            Would you like a copy of my resume? Please fill out the form below
            and I'll send it to you.
        </p>
        <ResumeRequestForm />
    </div>
</div>

<style>
    .contact-page {
        min-height: 100vh;
        width: 100vw;
        background: var(--background, #09090f);
        color: var(--foreground, #f4f4f5);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
    }

    .content {
        max-width: 800px;
        width: 100%;
        margin: 0 auto;
        text-align: center;
    }

    h1 {
        font-size: 3.5rem;
        margin-bottom: 1.5rem;
        font-weight: 600;
        background: linear-gradient(to right, #f4f4f5, #a1a1aa);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        letter-spacing: -0.02em;
    }

    .intro {
        font-size: 1.25rem;
        color: #a1a1aa;
        margin-bottom: 3rem;
        line-height: 1.6;
    }

    @media (max-width: 640px) {
        h1 {
            font-size: 2.5rem;
        }

        .intro {
            font-size: 1.1rem;
        }
    }
</style>
