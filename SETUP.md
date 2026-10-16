# Setup

1. `npm install`
2. `npm run dev`  ->  http://localhost:3000
3. On first run, you'll see the **"Connect Firebase"** screen:
   - Create a project at Firebase Console
   - **Build -> Firestore Database -> Create database**, then on the Rules tab paste the contents of `firestore.rules` -> Publish
   - **Build -> Authentication -> Get started -> Sign-in method -> Email/Password -> Enable**
   - Project settings -> General -> Your apps -> register a `</>` Web app
   - Copy the `const firebaseConfig = {...}` block and paste it into the screen -> **Connect & Start**
4. You'll land on the **login page**:
   - First time: click "First time here? Create admin account" -> enter email + password -> this person becomes **SUPER ADMIN**.
   - Later: Team & Employees -> **Add Employee** (email + password + role). The employee logs in with that same email/password.
5. A **Logout** button is in the header.

## Notes
- Only an email that's registered as an employee under Team can log in. Anyone else sees "Access denied".
- The static product/service catalog is always present; everything else starts empty.
- Data is stored in the `dcodesCrm/appData` Firestore document.
- To switch Firebase projects, use "Change Firebase Project" in the sidebar.
