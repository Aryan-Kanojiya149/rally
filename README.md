# Rally

[Play Rally](https://rally-duo-84jk.vaibhav-sriv-5068.chatgpt.site/?v=2)

Chat with a friend and play Tic Tac Toe, Four in a Row, or Rock Paper Scissors in a two-player room. Pick **Invite friend** and share the room link. The first guest to join takes the second seat. You can also practice against Pip.

## Run locally

Install Node.js 22 or later and run these commands from the project root.

```sh
npm install
npm run check
npm run db:local
npm run dev
```

Open the local URL printed by Wrangler. Use a separate browser profile to test the second seat. Tabs in one profile share a player identity.

## Hosting

The browser UI and room API live in `worker/index.js`. The Worker stores room state in Cloudflare D1 and checks for updates every 1.4 seconds. GitHub Pages alone cannot run the room API.

To host your own copy, sign in with `npx wrangler login`, run `npx wrangler d1 create rally-rooms`, and replace the placeholder database ID in `wrangler.toml` with the returned ID. Then run `npx wrangler d1 migrations apply DB --remote` and `npx wrangler deploy`.

## Privacy

Room membership depends on a browser key stored in local storage. Clearing site data can remove access to your seat. Share invite links privately. The server retains up to 80 chat entries per room, with no automatic room expiration. Messages are not end-to-end encrypted.
