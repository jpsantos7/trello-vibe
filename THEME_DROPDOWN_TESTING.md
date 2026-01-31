# Theme Toggle Dropdown - Testing Guide

## Overview
The theme toggle has been converted from a cycling button to a dropdown menu. This provides better discoverability and allows users to directly select any theme option.

## What Changed

### Before
- Single button that cycled through themes: Light → Dark → System
- Required multiple clicks to reach desired theme
- Current theme shown as icon only

### After
- Button opens a dropdown menu showing all three options
- Single click to select any theme
- Current selection indicated with checkmark (✓)
- Better discoverability and standard UX pattern

---

## Testing Checklist

### ✅ Functionality Tests

#### Test 1: Open/Close Dropdown
- [ ] **Open**: Click the theme button in the header
- [ ] Verify dropdown appears below the button
- [ ] Verify all three options are visible: Light, Dark, System
- [ ] **Close**: Click outside the dropdown
- [ ] Verify dropdown closes
- [ ] **ESC Key**: Open dropdown, press Escape
- [ ] Verify dropdown closes

#### Test 2: Theme Selection
- [ ] Click theme button to open dropdown
- [ ] Click "Light" option
- [ ] Verify light theme is applied
- [ ] Verify dropdown closes automatically
- [ ] Verify checkmark (✓) appears next to "Light" when reopened

- [ ] Open dropdown again
- [ ] Click "Dark" option
- [ ] Verify dark theme is applied
- [ ] Verify dropdown closes
- [ ] Verify checkmark moves to "Dark"

- [ ] Open dropdown again
- [ ] Click "System" option
- [ ] Verify system theme is applied
- [ ] Verify checkmark moves to "System"

#### Test 3: Theme Persistence
- [ ] Select "Dark" theme
- [ ] Refresh the page (Cmd+R or F5)
- [ ] Verify dark theme persists
- [ ] Open dropdown
- [ ] Verify checkmark is still on "Dark"

#### Test 4: Multiple Locations
- [ ] Test dropdown on Board page (http://localhost:5173)
- [ ] Verify dropdown works correctly
- [ ] Navigate to Admin page (/admin)
- [ ] Verify dropdown works on Admin page too
- [ ] Verify theme persists across pages

---

### ♿ Accessibility Tests

#### Test 5: Keyboard Navigation
- [ ] **Tab**: Press Tab until theme button is focused
- [ ] Verify visible focus ring appears
- [ ] **Enter**: Press Enter to open dropdown
- [ ] Verify dropdown opens
- [ ] **Tab**: Press Tab to navigate through options
- [ ] Verify each option shows focus indicator
- [ ] **Enter**: Press Enter on an option
- [ ] Verify theme changes and dropdown closes
- [ ] **Escape**: Open dropdown and press Escape
- [ ] Verify dropdown closes and focus returns to button

#### Test 6: ARIA Attributes
Open browser DevTools (F12) and inspect the theme button:
- [ ] Verify button has `aria-haspopup="true"`
- [ ] Open dropdown
- [ ] Verify button has `aria-expanded="true"`
- [ ] Close dropdown
- [ ] Verify button has `aria-expanded="false"`
- [ ] Inspect dropdown container
- [ ] Verify it has `role="menu"`
- [ ] Inspect option buttons
- [ ] Verify they have `role="menuitem"`
- [ ] Verify selected option has `aria-current="true"`

#### Test 7: Screen Reader (Optional)
- [ ] Enable VoiceOver (Mac: Cmd+F5)
- [ ] Navigate to theme button
- [ ] Verify it announces "Theme menu button"
- [ ] Activate button
- [ ] Verify it announces "expanded"
- [ ] Navigate through options
- [ ] Verify each option is announced with label
- [ ] Verify selected option is indicated

---

### 🎨 Visual/UI Tests

#### Test 8: Light Mode Appearance
- [ ] Set theme to Light
- [ ] Open dropdown
- [ ] Verify dropdown has white/light background
- [ ] Verify text is readable
- [ ] Verify borders are visible
- [ ] Hover over each option
- [ ] Verify hover state changes background color
- [ ] Verify checkmark (✓) is blue (primary color)

#### Test 9: Dark Mode Appearance
- [ ] Set theme to Dark
- [ ] Open dropdown
- [ ] Verify dropdown has dark background
- [ ] Verify text is light colored and readable
- [ ] Verify borders are visible
- [ ] Hover over each option
- [ ] Verify hover state works in dark mode
- [ ] Verify checkmark is visible

#### Test 10: Animations
- [ ] Open dropdown
- [ ] Verify smooth slide-down + fade-in animation
- [ ] Close and reopen multiple times
- [ ] Verify animation is smooth and not jarring
- [ ] Enable "Reduce motion" in system preferences
- [ ] Open dropdown
- [ ] Verify no animation (instant appearance)

#### Test 11: Positioning
- [ ] Open dropdown on Board page
- [ ] Verify dropdown appears directly below button
- [ ] Verify dropdown is right-aligned with button
- [ ] Verify dropdown doesn't overflow off screen
- [ ] Open dropdown on Admin page
- [ ] Verify same positioning behavior

---

### 📱 Responsive/Mobile Tests

#### Test 12: Mobile View
- [ ] Open Chrome DevTools (F12)
- [ ] Toggle device toolbar (Cmd+Shift+M)
- [ ] Select iPhone or Android device
- [ ] Tap theme button
- [ ] Verify dropdown opens
- [ ] Verify dropdown fits on screen
- [ ] Tap an option
- [ ] Verify theme changes
- [ ] Tap outside dropdown
- [ ] Verify dropdown closes

#### Test 13: Tablet View
- [ ] Select iPad in DevTools
- [ ] Test dropdown functionality
- [ ] Verify it works correctly

---

### 🔄 Edge Cases

#### Test 14: Rapid Interactions
- [ ] Rapidly click theme button multiple times
- [ ] Verify dropdown opens/closes correctly
- [ ] Verify no broken state
- [ ] Open dropdown
- [ ] Quickly click an option multiple times
- [ ] Verify theme changes only once
- [ ] Verify no errors in console

#### Test 15: Click During Animation
- [ ] Open dropdown
- [ ] Immediately click outside (during animation)
- [ ] Verify dropdown closes properly
- [ ] Verify no visual glitches

#### Test 16: Browser Compatibility
**Chrome** (primary):
- [ ] All features work

**Safari**:
- [ ] Dropdown opens and closes
- [ ] Theme selection works
- [ ] Animations work (or gracefully degrade)

**Firefox**:
- [ ] Basic functionality works

---

## Quick Visual Reference

### Dropdown Structure
```
┌─────────────────────────────────┐
│  Recruitment Board              │
│                        [☀️]     │  ← Button (closed state)
└─────────────────────────────────┘

                           ↓ Click button

┌─────────────────────────────────┐
│  Recruitment Board              │
│                        [☀️]     │  ← Button (open state)
│                     ┌──────────┐│
│                     │ ☀️ Light✓││  ← Current selection
│                     │ 🌙 Dark  ││
│                     │ 💻 System││
│                     └──────────┘│
└─────────────────────────────────┘
```

### Checkmark Indication
- **Light theme selected**: ☀️ Light ✓
- **Dark theme selected**: 🌙 Dark ✓
- **System theme selected**: 💻 System ✓

---

## Browser Console Testing

Open browser console (F12 → Console tab) and verify:

### Check Current Theme
```javascript
localStorage.getItem('theme-preference')
// Should return: "light", "dark", or "system"
```

### Check Applied Theme
```javascript
document.documentElement.getAttribute('data-theme')
// Returns: "dark" (if dark mode) or null (if light mode)
```

### No Console Errors
- [ ] Open dropdown
- [ ] Select different themes
- [ ] Verify no errors or warnings in console

---

## Known Behavior

### Expected Behavior
1. **Dropdown closes automatically** when selecting a theme
2. **Dropdown closes** when clicking outside
3. **Dropdown closes** when pressing Escape
4. **Theme persists** after page refresh
5. **System theme** follows OS preference
6. **Animations** respect `prefers-reduced-motion`

### Not a Bug
- Dropdown appears below button (this is intentional)
- Dropdown is right-aligned with button (matches header layout)
- Current theme shows checkmark (visual indicator)

---

## Troubleshooting

### Dropdown doesn't appear
- Check browser console for errors
- Verify CSS file is loaded (check Network tab)
- Try hard refresh (Cmd+Shift+R)

### Theme doesn't persist
- Check if localStorage is enabled
- Verify no browser extensions blocking storage
- Check Application → Local Storage in DevTools

### Animations not smooth
- Check browser performance
- Verify hardware acceleration is enabled
- Test in private/incognito window

---

## Implementation Details

### Files Modified
- `frontend/src/components/ThemeToggle.tsx` - Dropdown implementation
- `frontend/src/main.tsx` - Import CSS file

### Files Created
- `frontend/src/styles/blocks/theme-toggle.css` - Dropdown styles

### Key Features
- **Click-outside detection** using refs and event listeners
- **Escape key handling** for accessibility
- **ARIA attributes** for screen readers
- **Keyboard navigation** support
- **Smooth animations** with respect for motion preferences
- **Theme persistence** using existing useTheme hook

---

## Testing Complete! ✅

Once you've verified all the checkboxes above, the theme dropdown is working perfectly!

The dropdown provides a better user experience by:
- Showing all options at once (discoverability)
- Allowing direct selection (efficiency)
- Indicating current selection clearly (clarity)
- Following standard UI patterns (familiarity)
