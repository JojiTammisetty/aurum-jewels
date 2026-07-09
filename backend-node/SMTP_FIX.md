In addition to the SMTP fix, to make this work you'll need to properly activate the app password:

## Step 1: Enable 2FA on your Google account
Go to https://myaccount.google.com/security → **2-Step Verification** → Turn it on

## Step 2: Generate a fresh app password
Go to https://myaccount.google.com/apppasswords → select **Mail** + **Windows Computer** → generate

Copy the 16-character code (shown in groups of 4). It will look like `xxxx xxxx xxxx xxxx`

## Step 3: Update the .env file
Replace the current `SMTP_PASS` value with the new one **with spaces included**:

```
SMTP_PASS=xxxx xxxx xxxx xxxx
```

## Testing
1. Start the backend: `npm run dev:backend`
2. Watch the terminal — on registration, the OTP will print there
3. Try signing up on `localhost:5173` — check both your email inbox and the terminal

If email still doesn't arrive, the OTP in the terminal can be used to complete verification.
