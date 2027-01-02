# Turning on the family sign-in

For the owner. About an hour of clicking, plus waiting for step 4. Nothing changes for players until the very end.
Do the steps in this order. Menu names can differ a little. If something looks different, stop and ask.

## 1. A mail sender

1. Buy a web address of your own, for example at Cloudflare or Namecheap. It usually costs 10 to 15 dollars a year.
2. Make a free account at [resend.com](https://resend.com). It sends up to 100 emails a day for free.
3. In Resend, click **Domains**, then **Add domain**, and type your web address.
4. Resend shows a few lines. Copy each into the **DNS** page where you bought the address, then click **Verify** in Resend. This can take some hours.
5. In Resend, leave **click tracking** and **open tracking** off.
6. In Resend, click **API Keys**, **Create API key**, and choose **Sending access**. Copy the key. Never paste it into a chat.

## 2. Settings in Supabase

Open [supabase.com/dashboard](https://supabase.com/dashboard), choose the project **domt**, and click **Authentication** on the left.

7. **Email** > **SMTP settings**: turn on custom SMTP and fill in:
   sender email `no-reply@your-address`, sender name `Dept. of Matching Things`, host `smtp.resend.com`, port `465`, username `resend`, password: the key from step 6. Save.
8. **Sign In / Providers**: allow new users to sign up. Turn **anonymous sign-ins** off and **manual linking** off.
9. **Sign In / Providers** > **Email**: turn on **Email**, **Confirm email** and **Secure email change**. Set the code's expiry to `600` seconds and its length to `8`. Turn **Secure password change** off (it asks for a recent sign-in before a password is changed). Save.
10. **Sign In / Providers**: every other way to sign in (phone, Google, Apple and so on) stays off.
11. **Multi-Factor**: turn **everything** off, the authenticator app (TOTP) too. It is on when you start.
12. **Attack Protection**: **CAPTCHA** stays off. The game cannot answer one yet.
13. **URL Configuration**: set the Site URL to `https://nullableninja.github.io/DOMT/`.
14. **Rate Limits**: set emails per hour to `100`.
15. **Emails** > **Templates** > **Confirm sign up**: subject `Your sign-in code`. Delete the whole text and paste:
    ```html
    <h2>Your code: {{ .Token }}</h2><p>Type it into the game to sign in. If you did not ask for it, ignore this email.</p>
    ```
16. **Templates** > **Magic link or OTP**: exactly the same subject and text.
17. **Templates** > **Change email address**: subject `Somebody tried to change your sign-in`. Delete the whole text and paste:
    ```html
    <p>Somebody tried to move your family account to another email address. That is not possible, and nothing has changed. If it was not you, open the game, go to Family account and choose "Sign out on every device".</p>
    ```
    **Templates** > **Reset password**: the game never sends it, but it must not hold a link either. Subject `Nothing to do`, and paste:
    ```html
    <p>Somebody asked for a new password. The game has no passwords, so nothing has changed and there is nothing to do.</p>
    ```
18. Look at all four texts once more. There must be **no link** in any of them.

## 3. The database

19. Click **SQL Editor** on the far left, then **New query**.
20. Open [0004-accounts.sql](https://github.com/NullableNinja/DOMT/blob/claude/profiles/cloud/0004-accounts.sql), click the **Copy raw file** button (two small squares, top right of the text), paste it into the query, and click **Run**.
21. Supabase may warn that the query is "destructive", because the word `delete` is in it. That is expected, so confirm. Then it should say **Success**. If it shows a red message, nothing was changed. Send us the message.

## 4. Before it goes live

22. Tell us that you are done. We turn the sign-in on in a test copy, never in the live game first.
23. Try it with your own email: sign in on two devices, sign out on every device, then delete the account.
24. Have somebody who knows the rules for children's privacy say yes to the privacy page and to a code by email as a parent's consent.
25. Only then does the sign-in go into the live game.

**Steps 11, 17 and 18 look small and matter most.** Without them, somebody who gets hold of a sign-in could take over the account or lock you out. We tried it.
