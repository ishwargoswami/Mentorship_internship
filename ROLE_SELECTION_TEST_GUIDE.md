# 🧪 **Role Selection Test Guide**

## ✅ **Testing the Fixed Role Selection Flow**

### **🔍 What Was Fixed:**
1. **Role Selection First**: When clicking "Get Started", users now see role selection **before** signup form
2. **Visual Feedback**: Selected roles now have better visual indicators (shadow, colors)
3. **Error Handling**: Users get clear feedback if they try to continue without selecting a role
4. **Form Reset**: Modal resets properly when opened/closed
5. **Button States**: Continue button shows current selection state

### **🎯 How to Test:**

#### **Step 1: Access the Platform**
- Visit: `http://localhost:5174/` (or your frontend URL)
- Make sure both backend (`http://localhost:5000`) and frontend are running

#### **Step 2: Test Role Selection**
1. **Click "Get Started"** button in the top navigation
2. **Verify Role Selection Screen Appears:**
   - Should see "Choose Your Role" title
   - Two cards: "Become a Mentor" and "Find a Mentor"
   - No signup form visible yet

#### **Step 3: Test Role Selection Interactions**
1. **Click on "Become a Mentor"** card:
   - Card should highlight with blue border and shadow
   - Button at bottom should change to "Continue as Mentor"
   
2. **Click on "Find a Mentor"** card:
   - Card should highlight with green border and shadow
   - Button at bottom should change to "Continue as Mentee"

3. **Try clicking Continue without selection:**
   - Should show red error message: "Please select your role to continue"

#### **Step 4: Test Complete Signup Flow**

**For Mentor Signup:**
1. Select "Become a Mentor"
2. Click "Continue as Mentor"
3. **Verify mentor-specific fields appear:**
   - Job Title
   - Company
   - Hourly Rate (USD)
   - Expertise selection (multiple skills)
4. Fill out the form and submit
5. Should redirect to `/mentor-dashboard`

**For Mentee Signup:**
1. Select "Find a Mentor"
2. Click "Continue as Mentee"
3. **Verify mentee-specific fields appear:**
   - Current Level dropdown (Beginner/Intermediate/Advanced)
   - No hourly rate or company fields
4. Fill out the form and submit
5. Should redirect to `/mentee-dashboard`

#### **Step 5: Test Login Flow**
1. **Click "Sign In"** instead of "Get Started"
2. Should go directly to login form (no role selection)
3. Use demo credentials:
   - **Mentee**: `john@example.com` / `password` → `/mentee-dashboard`
   - **Mentor**: `sarah@example.com` / `password` → `/mentor-dashboard`

### **🎨 Visual Indicators to Look For:**

#### **✅ Role Selection:**
- **Unselected**: Gray border, no shadow
- **Selected**: 
  - Mentor: Blue border, blue background, shadow
  - Mentee: Green border, green background, shadow

#### **✅ Continue Button:**
- **No selection**: Gray button, "Continue as User"
- **Mentor selected**: Blue button, "Continue as Mentor"
- **Mentee selected**: Blue button, "Continue as Mentee"

#### **✅ Form Fields:**
- **Mentor Form**: Job Title, Company, Hourly Rate, Expertise tags
- **Mentee Form**: Current Level dropdown, no business fields

### **🚨 Common Issues & Solutions:**

#### **Issue: Role selection not showing**
- **Check**: Make sure you're clicking "Get Started", not "Sign In"
- **Fix**: The role selection only appears for new user registration

#### **Issue: Form not showing mentor/mentee fields**
- **Check**: Ensure you selected a role and clicked "Continue"
- **Fix**: Go back to role selection and try again

#### **Issue: Redirect not working after signup**
- **Check**: Make sure backend is running on port 5000
- **Fix**: Check browser network tab for API errors

### **🎉 Success Criteria:**
- ✅ Role selection appears when clicking "Get Started"
- ✅ Visual feedback when selecting roles
- ✅ Error message when trying to continue without selection
- ✅ Role-specific form fields appear
- ✅ Successful signup redirects to correct dashboard
- ✅ Login bypasses role selection (goes straight to form)

### **📱 Mobile Testing:**
- Test on mobile/tablet sizes
- Role cards should stack vertically
- All interactions should work on touch devices

---

## 🎯 **Expected User Experience:**

1. **New User Journey:**
   - Lands on homepage
   - Clicks "Get Started"
   - **Sees role selection** (Mentor vs Mentee)
   - Selects preferred role
   - Fills role-specific signup form
   - Gets redirected to appropriate dashboard

2. **Returning User Journey:**
   - Lands on homepage
   - Clicks "Sign In"
   - **Skips role selection** (goes to login)
   - Logs in with credentials
   - Gets redirected to role-appropriate dashboard

**The role selection should now work perfectly! 🚀**
