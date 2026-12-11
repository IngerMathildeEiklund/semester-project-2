# BidBot <img width="207" height="61" alt="image" src="https://github.com/user-attachments/assets/73f5407e-62a1-4cae-9061-e30af9a15afd" />

Bidbot is an auction application for creating your own listings, placing bids and browse a broad array of listings. Bidbot is fully accessible, responsive and provides dark mode / light mode.

[Bidbot Live demo](https://ingermathildeeiklund.github.io/semester-project-2/pages/login.html)

| Light mode                                                                                                                                                 | Dark mode                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img width="437" height="953" alt="Skjermbilde 2026-12-11 133524" src="https://github.com/user-attachments/assets/6676a7fd-ce17-416f-8f9d-e0c28b9c2d89" /> | <img width="438" height="955" alt="Skjermbilde 2026-12-11 133537" src="https://github.com/user-attachments/assets/bbe0a625-86d9-4d6e-b991-b84b404c4a03" /> |
| <img width="438" height="955" alt="Skjermbilde 2026-12-11 133607" src="https://github.com/user-attachments/assets/9d9bfaef-5cd8-4f1a-8da8-ffc5ed0dbd0e" /> | <img width="437" height="956" alt="Skjermbilde 2026-12-11 133552" src="https://github.com/user-attachments/assets/5a837353-9c94-4b18-8ca2-32b88d507ca7" /> |
| <img width="440" height="954" alt="Skjermbilde 2026-12-11 133710" src="https://github.com/user-attachments/assets/28d2f158-2240-4a2d-a85d-a31ba2b08171" /> | <img width="437" height="956" alt="Skjermbilde 2026-12-11 133658" src="https://github.com/user-attachments/assets/7c246672-5dd0-405d-830d-5419d82ab86d" /> |
| <img width="438" height="953" alt="Skjermbilde 2026-12-11 133734" src="https://github.com/user-attachments/assets/d31557e4-2da5-49cd-b72d-41a0da2cacb6" /> | <img width="435" height="953" alt="Skjermbilde 2026-12-11 133748" src="https://github.com/user-attachments/assets/189d4499-a9e9-408a-9832-3f63a8a5f7be" /> |
| <img width="439" height="954" alt="Skjermbilde 2026-12-11 133816" src="https://github.com/user-attachments/assets/73d7de2d-348f-482d-9b60-cb8f7662cfd7" /> | <img width="439" height="955" alt="Skjermbilde 2026-12-11 133804" src="https://github.com/user-attachments/assets/0bfc7f03-46bc-42f5-ab46-4bacab2ce038" /> |

## Features

- Authentication with logging in and registering a new account
- Browse, filter and search through listings
- Place bids on active listings
- View a personalized profile page where you can view and update your user info, view listings created, bid on listings and listings won.
- Browse, search and filter through listings as a guest user.
- A sidebar to view your user image, name and current funds and navigate to your personalized homepage or logging out of your account
- A guest user in the sidebar can view their guest status and choose to end their session when finished

## Tech Stack

- Node.js
- HTML
- Tailwind
- TypeScript
- Vite
- Prettier
- Eslint

## Prerequisites

- Node.js(v.18 or newer)
- npm
- Git
- VS Code or equivalent
- Noroff API key

## Getting started

1. Clone the repository

```bash
git clone https://github.com/IngerMathildeEiklund/semester-project-2.git
cd semester-project-2
```

2. Install dependencies

```bash
npm install
```

3. Configure env. examples

```bash
cp .env.example .env
```

Example env

```bash
VITE_API_KEY="api key"
BASE_URL="repo name"
```

## Running the server

```bash
npm run dev
```

## Linting and formatting

```bash
npm run lint
```

```bash
npm run format
```
