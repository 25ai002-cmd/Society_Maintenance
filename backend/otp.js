// OTP delivery with free/cheap provider options, tried in order:
// 1. MSG91 OTP API (MSG91_AUTHKEY + MSG91_TEMPLATE_ID) - default template
//    works without your own DLT registration, ~Rs 0.25/OTP, no monthly fee.
// 2. Fast2SMS Smart OTP (FAST2SMS_API_KEY + FAST2SMS_OTP_ID) - Rs 50 free
//    signup credit, then pay-as-you-go.
// 3. Brevo email (BREVO_API_KEY + OTP_FROM_EMAIL) - free 300 emails/day,
//    used only when the user's email is known.
// 4. Twilio SMS (TWILIO_* env vars) - original provider.
// The OTP itself is generated and verified by this app; providers only deliver it.

async function sendViaMsg91(phone10, otp) {
    const authkey = process.env.MSG91_AUTHKEY;
    const templateId = process.env.MSG91_TEMPLATE_ID;
    if (!authkey || !templateId) return false;
    const params = new URLSearchParams({
        template_id: templateId,
        mobile: `91${phone10}`,
        otp,
        otp_expiry: "5"
    });
    const res = await fetch(`https://control.msg91.com/api/v5/otp?${params}`, {
        method: "POST",
        headers: { authkey, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10000)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.type === "error") {
        throw new Error(`MSG91: ${data.message || res.status}`);
    }
    return true;
}

async function sendViaFast2Sms(phone10, otp) {
    const apiKey = process.env.FAST2SMS_API_KEY;
    const otpId = process.env.FAST2SMS_OTP_ID;
    if (!apiKey || !otpId) return false;
    const res = await fetch("https://www.fast2sms.com/dev/otp/send", {
        method: "POST",
        headers: { authorization: apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: phone10, otp_id: otpId, otp, otp_expiry: 5, otp_length: 6 }),
        signal: AbortSignal.timeout(10000)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.return === false) {
        throw new Error(`Fast2SMS: ${data.message || res.status}`);
    }
    return true;
}

async function sendViaBrevoEmail(email, otp) {
    const apiKey = process.env.BREVO_API_KEY;
    const from = process.env.OTP_FROM_EMAIL;
    if (!apiKey || !from || !email) return false;
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
            sender: { email: from, name: "Society Maintenance Portal" },
            to: [{ email }],
            subject: "Your password reset code",
            textContent: `Your maintenance portal password reset code is: ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`
        }),
        signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(`Brevo: ${data.message || res.status}`);
    }
    return true;
}

async function sendViaTwilio(config, phone10, otp, label) {
    if (!config.twilio.accountSid || !config.twilio.authToken) return false;
    const client = config.getTwilioClient();
    await client.messages.create({
        body: `Your ${label} password reset code is: ${otp}. Do not share this 6-digit code with anyone.`,
        messagingServiceSid: config.twilio.messagingServiceSid,
        to: `+91${phone10}`
    });
    return true;
}

// Returns the provider name used. Throws if no provider is configured/working.
async function sendOtp(config, { phone, otp, email, label = "maintenance portal" }) {
    const phone10 = String(phone || "").replace(/\D/g, "").slice(-10);
    const providers = [
        ["msg91", () => sendViaMsg91(phone10, otp)],
        ["fast2sms", () => sendViaFast2Sms(phone10, otp)],
        ["brevo-email", () => sendViaBrevoEmail(email, otp)],
        ["twilio", () => sendViaTwilio(config, phone10, otp, label)]
    ];
    let lastError = null;
    for (const [name, send] of providers) {
        try {
            if (await send()) return name;
        } catch (err) {
            console.log(`OTP provider ${name} failed:`, err.message);
            lastError = err;
        }
    }
    throw lastError || new Error("No OTP provider configured");
}

module.exports = { sendOtp };
