const config = {
    portalTitle: "Support Portal",
    portalInfo: "Welcome to the awurster.com Help Desk, your one-stop hub for requests.",
    baseUrl: "https://awurster.com",
    portalSubdomain: "help",
    apps: [
        {
            name: "Resume Request",
            path: "/resume-request",
            enabled: true,
            form: {
                title: "REQUEST RESUME",
                intro: "Complete the form below to safely receive a copy of my resume.",
                fields: [
                    { name: "name", label: "Your Name", title: "What's your name?", type: "text", required: true },
                    { name: "email", label: "Your Email", title: "What's your email?", type: "email", required: true },
                    { name: "message", label: "Your thoughtful message here ...", title: "Anything else to include?", type: "textarea", required: false }
                ]
            }
        }
    ],
    cloudflare: {
        apiKey: import.meta.env.VITE_CLOUDFLARE_API_KEY,
        zoneId: import.meta.env.VITE_CLOUDFLARE_ZONE_ID,
        accountId: import.meta.env.VITE_CLOUDFLARE_ACCOUNT_ID,
        projectName: "help-awurster-com"
    }
};

export default config; 