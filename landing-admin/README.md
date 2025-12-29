# Admin Landing Page Documentation

## 1. Architecture Overview

The project follows a **Modular Vanilla JS Architecture**.
- **Frontend**: Pure HTML5/CSS3. Separation of architectural concerns via managing separate CSS variables and utility classes.
- **Logic**: Modular JavaScript (ES Modules).
    - `firebase-config.js`: Centralized configuration.
    - `auth.js`: Handles login/logout state.
    - `productos.js`: Data Access Layer (DAL) for Firestore and Storage.
    - `catalogo.js`: View controller for the public page.
    - `dashboard.js`: View controller for the admin panel.
- **Backend**: Serverless architecture using Firebase (Client-side SDKs).

## 2. Firebase Connection

The application uses the Firebase V9 Modular SDK via CDN imports. This allows modern tree-shaking principles (conceptually) and keeps the app lightweight without a bundler.

**Connection File (`js/firebase-config.js`)**:
Initializes the app and exports `db`, `auth`, and `storage` instances for use in other modules.

## 3. Setup Instructions

### A. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a new project.
3. Register a "Web App" to get your configuration keys.

### B. Configure Services
1. **Authentication**: 
   - Enable "Email/Password" provider.
   - Create your first admin user manually in the console.
2. **Firestore Database**:
   - Create database (Start in production mode).
   - Create collection `productos`.
   - **Rules**:
     ```
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /productos/{document=**} {
           allow read: if true;
           allow write: if request.auth != null;
         }
       }
     }
     ```
3. **Storage**:
   - Enable Storage.
   - **Rules**:
     ```
     rules_version = '2';
     service firebase.storage {
       match /b/{bucket}/o {
         match /{allPaths=**} {
           allow read: if true;
           allow write: if request.auth != null;
         }
       }
     }
     ```

### C. Local Configuration
1. Open `js/firebase-config.js`.
2. Replace the `firebaseConfig` object with your actual keys from the Firebase Console.

### D. Run Locally
Since this project uses ES Modules (`type="module"`), you need a local web server (cannot just double-click index.html).
1. Serve the `landing-admin` folder.
   - VS Code: Use "Live Server" extension.
   - Python: `python -m http.server 8000`
   - Node: `npx serve`
2. Open `http://localhost:8000`.

## 4. Features
- **Public Catalog**: Dynamic rendering of products.
- **Admin Login**: Secure access control.
- **Dashboard**:
  - List products.
  - Add new products (with Image Upload).
  - Edit/Delete products.
  - Authenticated-only access.
