# Test Focus 8 on iPhone and Android

## Current field-test build: install from GitHub Pages

The deployment target is **https://freemanf15.github.io/Focus8/**. Wait for the repository's **Check and publish Focus 8** workflow to pass before using the link. No paid domain is needed.

1. On the Moto, open that HTTPS address in Chrome while connected to the internet.
2. Wait for **Ready for offline use on this device** near the bottom of the app.
3. In Chrome, tap **More > Install and create shortcut > Install** (wording can also be **Add to Home screen**). Launch Focus 8 from the new icon.
4. Add a sample concern, save it, close and reopen the app, then enable airplane mode. Reopen it again and check that the concern and fabric texture load. Edit and save offline, then close/reopen once more.

On iPhone, open the HTTPS address in Safari and use **Share > Add to Home Screen**. Keep the first load online until offline readiness appears. An actual device installation and airplane-mode test is still required even though automated production-build offline checks pass.

Concerns stay in browser storage on this device and URL. The old Wi-Fi preview's entries do not automatically transfer to the published address. They are not uploaded to GitHub. Clearing browser/site data removes them. Save after editing. Updates are offered explicitly and do not automatically reload an open draft.

The current build supports Save/Suggest/choose, a paired concern/action overview, outcomes and notes, manual archiving, 30-day history, and duty-day rollover. Guided priority check-ins and optional AI remain future work. The full journey checklist later in this guide includes those future milestones.

Use **Storage and field-test details > Delete all my data** for a confirmed reset. A save failure appears visibly; unreadable saved data can be downloaded before resetting and is never silently overwritten.

[Chrome installation instructions](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en)

## Earlier local-preview instructions and planned full-journey checks

Once Focus 8 is built in VS Code, text or email yourself a link and open it in Safari on iPhone and Chrome on Android. For the first test, your Windows PC can serve the same build to both phones over your home Wi-Fi. The steps below assume the React and Vite setup in the [VS Code guide](vscode-setup.md).

## 1. Start the build on your Windows PC

1. Connect your PC and both phones to the same home Wi-Fi. Use the main network if your router has a separate guest network.
2. Open the `Focus8` folder in VS Code and choose **Terminal > New Terminal**. From the project root, run these commands one at a time. Wait for the build to finish successfully before starting the preview.

   ```powershell
   cd app
   npm.cmd run build
   npm.cmd run preview -- --host 0.0.0.0 --port 4173 --strictPort
   ```

3. Copy the **Network** URL from the terminal. It will look like `http://192.168.1.25:4173/`, with your PC’s address in place of `192.168.1.25`. If several network addresses appear, run `ipconfig` in a second terminal and use the **IPv4 Address** under the active Wi-Fi adapter. Open that URL once on your PC to check that it loads.
4. Keep your PC awake and the preview terminal running. To test revised code, stop the preview with **Ctrl+C**, then repeat the build and preview commands from `app/`.

[Vite preview documentation](https://vite.dev/guide/static-deploy.html#testing-the-app-locally) · [Windows ipconfig documentation](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)

## 2. Open the link on both phones

Send the **Network** URL by text or email. Copy it into the address bar of a regular browser tab on each device so you can check saved data after closing and reopening the tab.

| Device | Open the test build | Optional Home Screen icon |
| --- | --- | --- |
| iPhone | Open **Safari** and paste the full `http://` URL. | Tap **Share > Add to Home Screen > Add**. **Share** may be inside Safari’s page menu. Test from a regular tab first, then try **Open as Web App** if that option appears and you want to test the app-style launch. |
| Android | Open **Chrome** and paste the same URL. | Tap **⋮ > Install and create shortcut > Create shortcut > Add**. On some versions the menu may say **Add to Home screen**. |

Use the same browser and URL for repeat tests. Each phone keeps its own Focus 8 board. Switching from the Wi-Fi URL to a hosted HTTPS URL starts a separate set of saved test data. If you add an icon for the Wi-Fi URL, it still depends on your PC’s preview server and current network address.

[Apple Safari Home Screen instructions](https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios) · [Google Chrome shortcut instructions](https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid)

## 3. Run this checklist on each phone

Use sample concerns and record the phone, browser, and any failed step.

| Check | Expected result |
| --- | --- |
| Open the board in portrait and tap into a concern. | The board, list, and editor fit the screen without sideways scrolling. |
| Create eight concerns, then try adding a ninth. | The board holds eight. You can explicitly archive one to make room and still find the archived entry in history. |
| Enter “I’m having a problem with my subordinate,” give it a 7, and pick an action. | Two relevant built-in suggestions appear without an AI provider. The action and offered suggestions survive reload and reopening at the same URL. |
| Open **Review my board** and mark a sample concern **Unresolved**. | The outcome and urgency are labeled separately. You can edit urgency and record a note. |
| Before a duty-day cutoff, save an unfinished concern scored 6, one scored 5, and a solved concern scored 7. Reopen after the cutoff and refresh twice. | Only the unfinished 6 carries forward, exactly once. The previous board and notes are still readable in the archive. |

For the full release check, use the [prototype acceptance scenarios](prototype-spec.md#acceptance-scenarios).

## If the link will not open

- **`localhost` appears in the URL.** Use the PC’s **Network** URL. A phone’s `localhost` points to the phone itself.
- **The phone times out.** Check the Wi-Fi network, the PC’s current IPv4 address, and the terminal. Guest networks can isolate connected devices. If Windows prompts to allow Node.js on your trusted home network, allow it for **Private networks** only and leave the firewall enabled.
- **Port 4173 is already in use.** Stop the previous preview, or change `--port 4173` to `--port 4174` and use the new URL on both phones. Changing the port also changes where the browser keeps saved app data.

[Microsoft Windows Firewall instructions](https://support.microsoft.com/en-us/windows/security/windows-security/firewall-and-network-protection-in-the-windows-security-app)

## Send a link that works away from home

If the prototype is a static Vite build, you can host it on an HTTPS service such as Netlify. The hosted link works with your PC off. Treat a default deployment as public and use sample concerns during testing.

1. Run `npm.cmd run build` from `app/`.
2. Open [Netlify Drop](https://app.netlify.com/drop), sign in, and drag the generated `app/dist` folder onto the drop area.
3. Copy the resulting `https://…netlify.app` URL and text or email it to the testers. Open it in Safari and Chrome and repeat the phone checklist.

If the built app also uses a separate server for live AI, deploy that server separately for end-to-end AI testing. The static build is enough to test the core board and built-in suggestions.

[Netlify manual deployment instructions](https://docs.netlify.com/manage/projects/add-new-project/#use-drag-and-drop-to-publish) · [Vite static deployment guide](https://vite.dev/guide/static-deploy.html)

## December 13 update: Save, Suggest, and history

1. Tap any numbered block, enter a concern and urgency, then tap **Save**.
2. Tap **Suggest** to get two relevant built-in options. Tap the option you choose, or write your own action and select **Use my action**.
3. Use **Next empty block** to continue. Once all eight actions are chosen, the overview opens with each action indented beneath its numbered concern. You can review that overview at any time.
4. Use **Archive / 30-day history** at the very bottom for saved daily entries. To make room on a full board, open a concern and use **Archive this concern**. Its chosen action and actual outcome stay in history.

Existing phone concerns migrate without losing their text, urgency, or identity. The older test build did not record daily snapshots, so historical dates cannot be reconstructed. History starts with this update. Do not delete site data to update the app; that would remove your concerns and history.

When the installed app offers **Update app** near **On this device**, save current edits before updating. If no update appears, connect to the internet, close Focus 8, and reopen it. Look for **SAVE � SUGGEST � CHOOSE** at the top of the updated version.

At the configured local cutoff, the old board is archived and unfinished concerns scored 6-10 continue on the current day. Current-day entries start unanswered and retain the chosen action; prior outcomes and notes stay in history. Change the cutoff under **Storage and field-test details**. The current boundary is shown and stays unchanged when editing the setting.
