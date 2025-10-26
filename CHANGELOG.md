# Changelog

## Latest Updates - Futuristic UI Design (Just Now)

### 🎨 Major UI Overhaul

7. **Complete Futuristic Design System**
   - Dark mode with cyberpunk aesthetic
   - Neon cyan (#00e5ff) and red (#ff1744) accent colors
   - Glass morphism effects with backdrop blur
   - Animated hover effects and transitions
   - Glowing borders and shadows
   - Gradient text headings
   - Rounded corners and modern spacing

**Visual Updates:**
- **Theme**: Dark background (#0a0e27) with radial gradients
- **Cards**: Glass morphism with glowing cyan borders
- **Buttons**: Neon glow effects on hover
- **Tables**: Animated row hover with side accent
- **Charts**: Cyan grid lines and rounded bars
- **Code blocks**: Dark terminal style with green text
- **Typography**: Bold, uppercase headers with gradient fills

**Components Updated:**
- Dashboard: Hovering KPI cards, styled charts
- Test List: Glowing table rows, futuristic filters
- Test Form: Glass morphism panels, neon schedule preview
- Test Detail: Terminal-style SQL display
- Login: Centered card with gradient logo

---

## Previous Updates - Tags System

### ✅ New Feature

6. **Test Tagging System**
   - Add tags when creating or editing tests
   - Filter tests by tags in the Tests page
   - Visual tag display with colored chips
   - Tags shown in test list and detail views
   - Easy tag management (add/remove tags)

**What You Can Do:**
- Add multiple tags to organize tests (e.g., "critical", "daily", "reports")
- Filter tests by tag name
- Quick visual identification of test categories
- Tags are searchable and displayed as chips

**Where to Use:**
- Create/Edit Test: Add tags field below description
- Tests List: New "Filter by Tag" search box
- Tests List: Tags column shows all tags for each test
- Test Detail: Tags section shows all tags for the test

---

## Previous Updates - SQL Validation

### ✅ Major New Feature

5. **Real-Time SQL Validation**
   - Auto-validates SQL as you type (1.5 second delay)
   - Manual validation button
   - Visual indicators: ✓ valid, ✗ error, ⟳ loading
   - Detailed error messages
   - Warnings for dangerous operations (DROP, DELETE, UPDATE, etc.)
   - Syntax checking (parentheses, quotes, parsing)
   - Recommends SELECT queries for tests

**What It Checks:**
- Parentheses matching
- Quote matching (single and double)
- SQL parsing validity
- Query type (warns if not SELECT)
- Dangerous operations (with warnings)

**Visual Feedback:**
- Green checkmark: Valid SQL
- Red X: Syntax error
- Yellow warning: Valid but has warnings
- Spinner: Validating...

---

## Previous Updates - Improved Scheduling

### ✅ Major Improvements

4. **Enhanced Schedule Configuration**
   - ❌ Removed confusing "frequency" option
   - ✅ Added proper minutes selection (0-59 in 5-min intervals)
   - ✅ Quick select buttons for common patterns
   - ✅ Better organization with sections
   - ✅ Live preview shows example execution time

**New Quick Select Buttons:**
- Days: Weekdays | Weekend | All | Clear
- Hours: Business (9-17) | All | Clear
- Minutes: Every 15 min (0,15,30,45) | Clear

**What You Can Now Do:**
- Select specific days, hours, AND minutes
- Example: "Run Mon-Fri at 09:00, 12:00, 18:00"
- Example: "Run daily at 10:15, 14:30, 18:45"
- Visual preview shows: "Monday at 09:15"

---

## Previous Updates - Filtering & Sorting

### ✅ New Features

3. **Test List Filtering & Sorting**
   - Filter tests by status (All, Pending, Approved, Rejected, Archived)
   - Search tests by name, description, or ID
   - Sort by any column (ID, Name, Status, Scheduled, Created At)
   - Click column headers to toggle sort direction
   - Shows count: "Showing X of Y tests"

---

## Previous Updates

### ✅ Fixed Issues

1. **Schedule Configuration UI Added**
   - Added complete schedule configuration interface
   - Two options: Simple (frequency in minutes) or Advanced (specific days/hours)
   - Visual day/hour selection with clickable chips
   - Live preview of schedule configuration

2. **Test Detail View Page Created**
   - View button now works! Navigate to `/tests/:id`
   - Shows complete test information
   - Displays SQL query in formatted code block
   - Shows schedule configuration
   - Lists execution history with status
   - Execute button on detail page

### 🎨 New Features

#### Schedule Configuration
When creating a test and enabling scheduling, you now see:

**Option 1: Simple Frequency**
- Enter minutes (e.g., 15 for every 15 minutes)
- Perfect for regular intervals

**Option 2: Advanced Schedule**
- Click days of the week (Monday-Sunday)
- Click hours (0-23) when you want test to run
- Visual preview shows your selection
- Example: "Test will run on: Monday, Friday at hours: 9, 12, 18"

#### Test Detail Page
- Full test information display
- SQL query with syntax highlighting
- Schedule configuration details
- Execution history table
- Quick execute button
- Back to list navigation

### 🔧 Files Modified

1. `frontend/src/pages/TestForm.jsx` - Added schedule UI
2. `frontend/src/pages/TestDetail.jsx` - New detail page
3. `frontend/src/App.jsx` - Added detail route

### 📸 What It Looks Like Now

**Schedule Configuration:**
```
Enable Scheduling: [ON]

┌─────────────────────────────────────┐
│ Schedule Configuration              │
├─────────────────────────────────────┤
│ Option 1: Run every X minutes      │
│ [15] minutes                        │
│                                     │
│ Option 2: Select days and hours     │
│ Days: [Mon] [Tue] [Wed] [Thu] [Fri]│
│       [Sat] [Sun]                   │
│ Hours: [0][1][2]...[9][10]...[23]  │
│                                     │
│ Preview: Runs on Monday, Friday     │
│          at hours: 9, 12, 18        │
└─────────────────────────────────────┘
```

**Test Detail Page:**
```
[← Back to Tests]           [▶ Execute Test]

Test Name
Description...

ID: 123                     Status: [Approved]
Condition: ROW_COUNT_GT     Scheduled: [Yes]
Value: 10

SQL Query:
┌─────────────────────────────┐
│ SELECT * FROM users         │
│ WHERE created_at > NOW()    │
└─────────────────────────────┘

Execution History:
─────────────────────────────────────
Date       Status    Rows    Time
─────────────────────────────────────
10:30 AM   Success   42      150ms
10:15 AM   Failed    8       120ms
```

### 🚀 How to Use

**Create a Scheduled Test:**
1. Go to "Create Test"
2. Fill in test details
3. Toggle "Enable Scheduling"
4. Choose frequency OR select days/hours
5. Submit

**View Test Details:**
1. Go to "Tests" page
2. Click the 👁️ (eye) icon next to any test
3. See all details and execution history
4. Click "Execute Test" to run manually

### ⚡ Quick Test

To see the changes:

1. Stop the app if running (Ctrl+C)
2. Start it again:
   ```bash
   ./start.sh
   ```
3. Go to http://localhost:3000
4. Click "Create Test"
5. Toggle "Enable Scheduling" - you'll see the new UI!
6. Or go to "Tests" and click the eye icon on any test

---

## Previous Updates

### Initial Release
- Complete backend with FastAPI
- React frontend with Material-UI
- JWT authentication
- Test management
- Dashboard with KPIs
- Email notifications
- Trigger system

---

**All changes are ready to use!** Just restart the app with `./start.sh` 🚀
