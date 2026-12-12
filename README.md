# 📒 Shop Credit Book

A cross-platform mobile app that replaces the paper "credit book" used by small village shops in Sri Lanka.
Shop owners can record what customers buy on credit, record payments, see who owes money, and send WhatsApp payment reminders.

> Built with **React Native (Expo)**, **TypeScript**, **Firebase** and **Zustand** 

---

## 📱 Download the APK

✏️ **[Download Android APK](https://expo.dev/accounts/sahamath/projects/shop-credit-book/builds/165f8e46-2abc-483d-8c17-78af95b4d5df)**

---

## 🧩 The problem

In many small shops, customers buy goods on credit and pay later. Shop owners write this in a paper book, where:
- pages get lost or damaged
- totals are calculated by hand and often wrong
- it is hard to see who owes the most
- customers forget to pay and owners forget to remind them

**Shop Credit Book** keeps all of this on the phone, calculates balances automatically and makes reminders easy.

---

## ✨ Features

- 🔐 **Authentication**: register and log in with email and password (Firebase Auth). The user stays logged in after closing the app.
- 👥 **Customer management (CRUD)**: add, view, edit and delete customers.
- 💰 **Credit and payment entries (CRUD)**: record goods taken on credit and payments received; edit or delete any entry.
- 🧮 **Automatic balance**: credit increases and payment decreases the balance, updated on every add, edit and delete. Advance payments are shown clearly.
- 🏠 **Dashboard**: total money to collect, number of customers, customers with dues, and the top 5 highest dues.
- 🔍 **Search**: find customers by name or phone number.
- 🔄 **Pull to refresh** on lists.
- 💬 **WhatsApp reminder**: opens WhatsApp with a ready-made payment reminder for the customer (native device integration).
- 🔒 **Secure data**: Firestore security rules make sure each shop owner can only access their own data.

---

## 📸 Screenshots

| Login | Home | Customers |
|---|---|---|
| ![Login](screenshots/login.png) | ![Home](screenshots/home.png) | ![Customers](screenshots/customers.png) |

| Customer Detail | Add Entry | Profile |
|---|---|---|
| ![Customer Detail](screenshots/customer-detail.png) | ![Add Entry](screenshots/entry-form.png) | ![Profile](screenshots/profile.png) |

---

## 🛠️ Tech stack

| Area | Technology |
|---|---|
| Framework | React Native with Expo (SDK 58) |
| Language | TypeScript |
| Navigation | Expo Router (stack + bottom tabs, protected routes) |
| State management | Zustand |
| Authentication | Firebase Authentication (email/password) |
| Database | Cloud Firestore |
| Local storage | AsyncStorage (keeps the user logged in) |
| Build | EAS Build (Android APK) |

---

## 🏗️ Architecture

The app is split into layers, so each part has one job:

```
Screens (src/app)  →  Zustand stores (src/store)  →  Services (src/services)  →  Firebase
```

- **Screens** show the UI and handle user input.
- **Stores** hold global state (user, customers, entries) plus `loading` and `error` states.
- **Services** contain all Firebase calls, so screens never talk to Firebase directly.

### Folder structure

```
src/
├── app/                    # Screens (Expo Router: file = route)
│   ├── _layout.tsx         # Root stack + auth protection
│   ├── (auth)/             # Login, Register
│   ├── (tabs)/             # Home, Customers, Profile
│   ├── customer/[id].tsx   # Customer detail + history
│   ├── customer-form.tsx   # Add / edit customer
│   └── entry-form.tsx      # Add / edit / delete credit or payment
├── components/             # Reusable UI (Button, Input, CustomerCard...)
├── constants/theme.ts      # Colors and spacing
├── lib/firebase.ts         # Firebase setup
├── services/               # Firebase CRUD (auth, customers, entries)
├── store/                  # Zustand stores
├── types/                  # TypeScript types
└── utils/                  # Formatting and confirm dialog helpers
```

### Firestore data structure

```
users/{userId}                        → shopName, email, createdAt
users/{userId}/customers/{customerId} → name, phone, note, balance, createdAt
  └── entries/{entryId}               → type (credit | payment), amount, note, createdAt
```

---

## 🚀 Getting started

### Prerequisites
- Node.js 20 or higher
- The **Expo Go** app on your phone (or a web browser)
- A Firebase project with **Email/Password Authentication** and **Cloud Firestore** enabled

### 1. Clone and install
```bash
git clone https://github.com/MohamedSahamath/shop-credit-book
cd shop-credit-book
npm install
```

### 2. Add environment variables
Copy `.env.example` to `.env` and fill in your Firebase web app config:
```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### 3. Add the Firestore security rules
In the Firebase console → Firestore → **Rules**, paste the contents of [`firestore.rules`](firestore.rules) and click **Publish**.

### 4. Run the app
```bash
npx expo start
```
Open it in **Expo Go** on your phone, or press `w` to open it in the browser.

---

## 📦 Building the APK

The APK is built in the cloud with **EAS Build**:
```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```
The Firebase variables are stored as **EAS environment variables** (preview environment), so they are not committed to GitHub.

---

## 🔮 Future improvements

- Multiple roles (e.g. a cashier account with limited access)
- Monthly reports and export to PDF
- Offline mode with automatic sync
- Automatic scheduled reminders

---

## 👤 Author

✏️ **Mohamed Sahamath**
Higher Diploma in Software Engineering