# **🚍 TransitBD User Story Mapping**

## **1. User Activities (Top Level Goals)**

- **Onboard & Register**
- **Plan a Trip**
- **Track Transit Live**
- **Pay & Top Up**
- **Ride & Complete Journey**
- **Manage Account**
- **Get Support**

---

## **2. User Stories by Activity**

**A. Onboard & Register**

- As a new user, I want to download and open the app so I can start using TransitBD.
- As a new user, I want to sign up with my phone number/email so I can create an account.
- As a user, I want to log in securely so my data is protected.
- As a user, I want to complete onboarding to understand the app’s features.
- As a user, I want to recover my password or reset my account if needed.

---

**B. Plan a Trip**

- As a user, I want to enter my origin and destination so I can see available routes.
- As a user, I want to view all available transport modes (bus, train, rideshare, rickshaw) for my trip.
- As a user, I want to compare estimated times, fares, and options.
- As a user, I want to select my preferred route and see step-by-step directions.
- As a user, I want to save favorite routes for quick access.
- As a user, I want to see service disruptions or delays.

---

**C. Track Transit Live**

- As a user, I want to see a live map of vehicles on my route so I know when to leave.
- As a user, I want to track my bus/train/rideshare in real time.
- As a user, I want to get notifications when my vehicle is near.
- As a user, I want to see ETA updates as I wait or ride.

---

**D. Pay & Top Up**

- As a user, I want to view my digital transit card with my current balance.
- As a user, I want to top up my card using bKash/Nagad.
- As a user, I want to see my top-up/payment history.
- As a user, I want to pay for rides using a QR code or NFC.
- As a user, I want to receive confirmation of successful payments.
- As a user, I want to get notified when my balance is low.

---

**E. Ride & Complete Journey**

- As a user, I want to activate “in-ride” mode when my trip starts.
- As a user, I want to see my route and stops during the ride.
- As a user, I want to end my ride and see a summary (fare, distance, time).
- As a user, I want to rate my journey or report issues.

---

**F. Manage Account**

- As a user, I want to view and edit my profile information.
- As a user, I want to set preferences (language, notifications).
- As a user, I want to view my rewards, achievements, or loyalty points.
- As a user, I want to manage saved routes and payment methods.

---

**G. Get Support**

- As a user, I want to access FAQs and help articles.
- As a user, I want to contact support via chat, email, or phone.
- As a user, I want to report lost items or incidents.

---

## **3. Future/Phase 2 Stories**

- As a driver/operator, I want to update my vehicle’s location in real time.
- As a user, I want to buy and store digital tickets in-app.
- As a user, I want to use the app offline for planning and ticketing.
- As an admin, I want to view analytics and manage operators/routes.
- As a city partner, I want to access anonymized transit data for planning.

---

## **4. Story Map Table Example**

| Activity | Epic/Feature | User Story Example | |--------------------|----------------------------|----------------------------------------------------------------| | Onboard/Register | Signup/Login | As a user, I want to sign up with my phone number | | | Onboarding | As a user, I want to see a welcome tour | | Plan a Trip | Search/Routes | As a user, I want to enter my destination and see options | | | Multi-modal Choices | As a user, I want to compare bus, train, rideshare, rickshaw | | Track Transit | Live Map | As a user, I want to see vehicles on a map | | | ETA/Notifications | As a user, I want to get notified when my vehicle is near | | Pay & Top Up | Digital Card | As a user, I want to see and top up my card | | | Payments | As a user, I want to pay using QR code or NFC | | Ride Journey | In-Ride Mode | As a user, I want to see my trip progress and end the ride | | Account | Profile/Rewards | As a user, I want to view/edit my profile and rewards | | Support | Help/Contact | As a user, I want to contact support for help |

---

## **5. How to Use This Map**

- **Prioritize MVP:** Focus on the leftmost stories for each activity—these are your must-haves for launch.
- **Sprint Planning:** Break each story into tasks (UI, backend, integration, testing).
- **Design & UX:** Map user flows for each activity to ensure a seamless experience.
- **Stakeholder Alignment:** Use this map to communicate progress and priorities with your team, investors, and partners.



# TransitBD App: Detailed Specification & Workflow

This document provides a comprehensive description of the **TransitBD** mobile application, covering all features, user roles, workflows, UI structure, external integrations, and technical architecture.

---

## 1. App Overview

**TransitBD** is a multimodal transit platform for Bangladesh that enables:

* **Riders** to plan, pay, and track trips across buses, trains, ferries, and ride‑shares in one app.
* **Operators** to monitor fleet operations, collect fares digitally, and analyze performance.
* **Administrators** (e.g., BRTA) to enforce compliance and access anonymized ridership data.

**Key Goals:**

* Replace cash-based fare collection with NFC cards & mobile wallets.
* Provide live GPS tracking and ETAs.
* Deliver data analytics for route & revenue optimization.
* Scale across cities and transport modes.

---

## 2. User Personas

1. **Rider** (18–45 years; students, office workers): Uses app daily to plan and pay for trips.
2. **Operator** (fleet manager): Oversees dozens to hundreds of buses, monitors status and handles incidents.
3. **Admin** (government/regulator): Views aggregated metrics, compliance dashboards, planning data.

---

## 3. Core Features & Functionalities

### A. Rider Features

| Feature                | Description                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------- |
| **User Onboarding**    | OTP-based registration; profile creation; saved payment methods.                       |
| **Trip Planner**       | Input origin/destination; view multi-modal routes with durations, costs, transfers.    |
| **Live Map**           | Interactive map showing nearby stops, vehicle locations, and live arrival estimations. |
| **Tap-to-Pay**         | NFC card or QR code scan integration; real-time balance deduction; digital receipts.   |
| **Wallet Management**  | View/update card balance; top‑up via bKash/Nagad SDK; transaction history.             |
| **My Trips**           | View past & upcoming trips; status badges; rebook trips; export receipts (PDF/CSV).    |
| **Push Notifications** | Arrival alerts, balance low reminders, service disruptions.                            |
| **Support & AI Agent** | In-app chat or ticket; AI-driven assistant provides route advice and answers FAQs.     |

### B. Operator Features

| Feature                    | Description                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------- |
| **Operator Login**         | Secure SSO or email/password login; role-based access control.                     |
| **Fleet Dashboard**        | Live map of all vehicles; color-coded status (on-time, delayed, inactive).         |
| **Incident Reporting**     | Select a vehicle; report delay, breakdown, or other events with timestamp & notes. |
| **Revenue Analytics**      | Viewing daily/monthly fare collection; leakage reduction metrics.                  |
| **Route Optimization**     | Heatmaps of passenger density; suggestions for schedule adjustments.               |
| **Export & Reports**       | Generate CSV/PDF reports for trips, incidents, and revenues.                       |
| **Settings & Permissions** | Manage sub‑accounts (drivers, supervisors); assign roles & routes.                 |

### C. Administrator Features

| Feature                  | Description                                                                 |
| ------------------------ | --------------------------------------------------------------------------- |
| **Regulatory Dashboard** | Aggregated city‑level metrics: total ridership, revenues, compliance rates. |
| **Policy Enforcement**   | Monitor transit card issuance & usage; flag non‑compliant operators.        |
| **Data Exports**         | Download anonymized data for urban planning, research grants.               |
| **Partner Management**   | Onboard new operators; manage license agreements; set fare caps.            |

---

## 4. User Workflow Diagrams

### 4.1 Rider Workflow

1. **Launch App** → Check for updates → Show splash & logo.
2. **OTP Login** → Enter mobile → Receive OTP → Verify.
3. **Home Screen** → Search bar with origin/destination → Tap "Search".
4. **Route Options** → List of multimodal routes from External Routing API → Select preferred route.
5. **Confirm Trip** → Show fare estimate → Tap "Confirm".
6. **Board & Tap** → NFC Reader triggers tap event → Validate via NFC SDK → "Tap Successful".
7. **Ride** → Live map shows vehicle location & ETA.
8. **Trip End** → Automatic end detection → Show ride summary & receipt.
9. **My Trips** → View history; rebook or export receipt.

### 4.2 Operator Workflow

1. **Login** → Navigate to Fleet Dashboard.
2. **Dashboard Overview** → Real-time map + summary cards (Total Buses, Active, Delayed).
3. **Filter & Drill-down** → Filter by route/status; click bus marker for details.
4. **Report Incident** → Fill form (type, description) → Submit.
5. **View Analytics** → Switch to Analytics tab → Inspect revenue charts & heatmaps.
6. **Export Reports** → Select date range → Download CSV/PDF.

### 4.3 Admin Workflow

1. **Login** → Access Regulatory Dashboard.
2. **Overview Metrics** → View city-wide compliance, ridership trends.
3. **Flag Operator** → Search operator → Review compliance logs → Flag if needed.
4. **Data Export** → Set parameters → Download anonymized datasets.

---

## 5. External Integrations

### 5.1 External Routing API

* **Provider:** OpenRouteService (ORS) or Mapbox Directions API.
* **Endpoints:** `/v2/directions/driving-car`, `/v2/directions/foot-walking`, `/v2/matrix` for transit times.
* **Auth:** API Key passed in header `Authorization: Bearer <KEY>`.
* **Response:** JSON with `routes[].geometry`, `routes[].legs[].duration`, and `routes[].legs[].steps[]` for multimodal legs.
* **Usage:** App requests combined route options, filters for cost and duration, then displays via MapView.

### 5.2 Mobile Wallet SDKs

* **bKash SDK:** for top-up, use REST API calls with OAuth2; endpoints `/payments/execute`, `/payments/status`.
* **Nagad API:** similar endpoint design; JSON Webhooks notify backend on successful transactions.
* **Integration Flow:** SDK in-app UI → create payment session → redirect to wallet app → callback via webhook → update Firestore balance.

### 5.3 NFC Hardware & SDK

* **Hardware:** ACS ACR1255U-J1 Bluetooth NFC reader, supports ISO/IEC 14443.
* **Mobile SDK:** Use `react-native-nfc-manager` package.
* **Flow:** When user taps card, SDK reads `UID` and data blocks → app sends `UID` + `bus_id` + `timestamp` to `/tap` endpoint → backend decrypts and deducts fare.

### 5.4 AI Agent

* **Purpose:** Provide dynamic FAQs and route advice via chat interface.
* **Model:** GPT-4-turbo via OpenAI API, fine-tuned on TransitBD knowledge base.
* **Architecture:** Frontend chat component sends user query → Cloud Function proxies to OpenAI with context → returns answer → logs query/response in Firestore for analytics.

---

## 6. Technical Architecture & Code Structure

... (unchanged)

---

*End of updated specification with external API, NFC, and AI Agent details.*




For Navigation:
I want to use React Router. Set up routes in App.jsx for the Home, Wallet, Trips, and Profile pages. The navigation should match the bottom tab bar design shown in the mockups with icons for each section. The routes should be:
- /home - For the main map screen showing nearby transit options
- /wallet - For the TransitBD card and payment options
- /trips - For viewing upcoming and past trips
- /profile - For user account settings
Additionally, create nested routes for:
- /auth/login - Login screen
- /auth/signup - Signup screen
- /auth/setup - Account setup flow (3 screens)
- /nearby-transit - For the detailed nearby routes view
For State Management:
Use the React Context API to manage the user's wallet balance and trip history. Create the following context providers:
1. AuthContext - to manage user authentication state, login, signup, and logout
2. WalletContext - to track the user's TransitBD card balance, payment methods, and transaction history
3. TripsContext - to handle upcoming and past trips, including booking new trips
4. LocationContext - to manage the user's current location and nearby transit options
Each context should include appropriate state values and update functions.
For Data Fetching:
Fetch the wallet data from a mock API endpoint at /api/wallet and trip data from /api/trips. Use the following data structure:

For wallet data (/api/wallet):
{
  "balance": 500,
  "cardNumber": "7123 4567 8901 2345",
  "paymentMethods": ["bKash", "Nagad"],
  "transactions": [
    {"id": 1, "amount": 100, "type": "deposit", "date": "2025-05-10"},
    {"id": 2, "amount": 45, "type": "fare", "date": "2025-05-12"}
  ]
}

For trip data (/api/trips):
{
  "upcoming": [
    {"id": 1, "from": "Badda", "to": "Farmgate", "time": "10:30AM", "date": "2025-04-24", "fare": 45},
    {"id": 2, "from": "Uttara", "to": "Shamoli", "time": "08:50AM", "date": "2025-04-25", "fare": 60}
  ],
  "past": [
    {"id": 3, "from": "Airport", "to": "Gulshan", "time": "11:20AM", "date": "2025-04-20", "fare": 50},
    {"id": 4, "from": "Dhanmondi", "to": "Motijheel", "time": "09:15AM", "date": "2025-04-18", "fare": 40}
  ]
}

For nearby routes (/api/routes):
{
  "routes": [
    {"id": 1, "name": "Airport Express", "destination": "Motijheel", "time": "4 min"},
    {"id": 2, "name": "Azimpur Line", "destination": "Gulistan", "time": "6 min"},
    {"id": 3, "name": "Baridhara", "destination": "Airport Road", "time": "9 min"}
  ]
}

Use React's useEffect and fetch API or axios to retrieve this data when the corresponding pages load.
For Authentication:
Add a simple login component and use a token-based authentication system. The authentication flow should:
1. Allow users to sign in with email/password or social logins (Facebook, Google, Twitter) as shown in the mockups
2. Store JWT tokens in localStorage for persistent sessions
3. Include a registration form that collects: username, full name, date of birth, email, phone number, and gender
4. Implement PIN creation for added security as shown in the account setup screens
5. Handle authentication errors with appropriate user feedback
6. Add a protected route wrapper that redirects unauthenticated users to the login page
7. Include logout functionality in the profile screen
For Project-Specific Logic:
When a user books a trip, deduct the cost from their wallet balance. Implement the following business logic:
1. Check if user has sufficient balance before booking a trip
2. Deduct the fare amount from wallet balance when booking is confirmed
3. Add the new trip to the upcoming trips list
4. Show a confirmation notification with trip details
5. Update transaction history with the fare deduction
6. When viewing nearby routes, calculate and display ETA based on current location
7. Allow users to add money to wallet from bKash or Nagad payment methods
8. Implement route planning by allowing users to select start and end locations on the map
9. After trip completion, move trip from upcoming to past trips list automatically
10. If balance falls below ৳100, show a low balance warning