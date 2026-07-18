## 🧑‍💻 Full-Stack Contributors Setup

If you're working on **backend logic, database schema, AI-assignment logic, or auth flow** (not just UI), follow this complete setup in addition to the basic steps above.

### Prerequisites
- Node.js **v20 or higher**
- A free [Clerk](https://clerk.com) account
- A free [Convex](https://convex.dev) account

---

### 1. Clone & Install

```bash
git clone <your-repository-url>
cd crisisflow
npm install
```

### 2. Create Your Own Clerk Project

1. Go to the [Clerk Dashboard](https://dashboard.clerk.com) and create a new application.
2. Copy your **Publishable Key** and **Secret Key**.
3. **Important:** Go to **JWT Templates** in your Clerk dashboard → create a new template named exactly **`convex`**.
   - This step is required — without it, Convex cannot verify authenticated users, and you'll get silent auth failures.

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```
# Clerk Authentication Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

### 4. Initialize Your Isolated Convex Sandbox

```bash
npx convex dev
```

- This opens a browser window to log in to Convex.
- It creates a **fresh, isolated database** just for you and applies the schema from `convex/schema.ts`.
- It automatically injects `NEXT_PUBLIC_CONVEX_URL` into your `.env.local`.
- **Keep this terminal tab running** while you develop.

### 5. Link Convex to Your Clerk Project

Open `convex/auth.config.ts` and make sure the issuer domain matches **your own Clerk project's domain** (found in Clerk Dashboard → API Keys → Frontend API URL):

```ts
export default {
  providers: [
    {
      domain: "https://your-clerk-domain.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
};
```

### 6. Understand the Convex Function Structure

Backend logic lives in the `convex/` folder, split into:

| Type        | Purpose                                      |
|-------------|-----------------------------------------------|
| `queries`   | Read data (e.g. fetch incidents, engineers)   |
| `mutations` | Write/update data (e.g. change incident status)|
| `actions`   | External/async calls (e.g. AI-assignment logic)|

Review `convex/schema.ts` before adding new fields, tables, or status types to the workflow.

### 7. Run the App

In one terminal (Convex must stay running):
```bash
npx convex dev
```

In a second terminal:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should be able to sign up/sign in via your own Clerk project and see data from your own Convex sandbox.

---

### ✅ Full-Stack Checklist

- [ ] Node.js v20+ installed
- [ ] Own Clerk project created
- [ ] Clerk JWT template named `convex` created
- [ ] `.env.local` filled with Clerk keys
- [ ] `npx convex dev` run successfully (Convex URL auto-injected)
- [ ] `convex/auth.config.ts` domain matches your Clerk project
- [ ] `npm run dev` running with no auth errors