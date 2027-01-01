# My Own Auth Server: user guide

Use this service to create an account and register your apps for sign-in.

Website: https://YOUR-DOMAIN

## Create an account

1. Open the website and choose **Start**.
2. Enter your details:
   - First name: 4 to 30 characters
   - Last name: 2 to 30 characters
   - Password: 8 to 20 characters, with an uppercase letter, a lowercase letter, a number and a symbol
3. Choose **Create Account**, then sign in.

## Register your app

1. Open the **Dashboard**.
2. Open **New organization**, enter a name (at least 4 characters) and a slug, then create it.
3. Select the organization and open **New project**.
4. Enter the project name, your app's domain and its redirect URL (the page users return to after signing in).
5. Choose **Create project**.

Names and redirect URLs are saved in lowercase, so use a lowercase redirect URL.

## Keep your client secret safe

Your **client ID** is always visible on the project card. Your **client secret** is shown only until you reload or leave the page.

- Copy it immediately and store it somewhere safe, such as a password manager.
- Never share it or put it in code that runs in a browser or mobile app.
- A lost secret can't be recovered. Create a new project and update your app.

## Signing in to other apps

An app that uses this service sends you here to sign in, then asks for permission. Choose **Continue** only if you trust the app, or **Cancel** to refuse.

## Problems

| What you see | What to do |
|---|---|
| "Invalid email or password" | Check both and try again |
| "Too many requests" | Wait. Sign-in allows another try within 15 minutes, sign-up within an hour |
| Sent back to sign in | Your session expired. Sign in again |
| Forgot your password | Password reset isn't available yet. Contact support |

Support: YOUR-SUPPORT-EMAIL