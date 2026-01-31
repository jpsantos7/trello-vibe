# Drag-and-Drop Improvements - Testing Guide

## Overview
The Kanban board's drag-and-drop functionality has been enhanced with:
1. **Full-height droppable columns** - entire column area is droppable
2. **Drop between cards** - insert cards at precise positions
3. **Within-column reordering** - reorder cards in the same column

## What Changed

### Before
- Limited droppable area (only where cards exist)
- Cards only dropped at end of columns
- No within-column reordering
- Empty columns hard to drop into

### After
- Entire column height is droppable (min 12rem)
- Drop cards between existing cards at any position
- Drag cards up/down within same column
- Empty columns have sufficient height and are always droppable
- Visual feedback shows when hovering over droppable areas

---

## Testing Checklist

### ✅ Test 1: Full-Height Droppable Area

#### Setup
- [ ] Navigate to http://localhost:5173
- [ ] Ensure you have columns with varying numbers of cards (some with 1-2 cards, some with many)

#### Test Steps
- [ ] Pick a column with only 1-2 cards
- [ ] Drag a card from another column
- [ ] Hover over the empty space **below** the existing cards
- [ ] **Verify**: Column shows visual feedback (slight blue tint)
- [ ] Drop the card in the empty space
- [ ] **Verify**: Card successfully moves to target column
- [ ] **Verify**: Card appears at the end of the column

**Expected Result**: The entire column height accepts drops, not just the area with cards.

---

### ✅ Test 2: Drop Between Cards

#### Test 2.1: Cross-Column Drop at Specific Position
- [ ] Select a card from one column
- [ ] Drag it to a different column with 3+ cards
- [ ] Hover between the 1st and 2nd card
- [ ] Drop the card
- [ ] **Verify**: Card inserts between those two cards (not at end)
- [ ] **Verify**: Order is preserved

#### Test 2.2: Drop at Beginning
- [ ] Drag a card to another column
- [ ] Hover above the first card
- [ ] Drop
- [ ] **Verify**: Card becomes the first card in that column

#### Test 2.3: Drop at End
- [ ] Drag a card to another column
- [ ] Hover below the last card
- [ ] Drop
- [ ] **Verify**: Card becomes the last card in that column

**Expected Result**: Cards insert at the exact position where you drop them.

---

### ✅ Test 3: Within-Column Reordering

#### Test 3.1: Move Card Down
- [ ] Find a column with 3+ cards
- [ ] Note the order (e.g., Card A, Card B, Card C)
- [ ] Drag Card A (top card)
- [ ] Drop it between Card B and Card C
- [ ] **Verify**: Order is now Card B, Card A, Card C
- [ ] Refresh the page (Cmd+R)
- [ ] **Verify**: Order persists after reload

#### Test 3.2: Move Card Up
- [ ] In same column
- [ ] Drag the bottom card
- [ ] Drop it at the top
- [ ] **Verify**: Card moves to first position
- [ ] **Verify**: Other cards shift down

#### Test 3.3: Swap Adjacent Cards
- [ ] Drag Card B
- [ ] Drop it above Card A (swap positions)
- [ ] **Verify**: Cards swap positions correctly

**Expected Result**: Cards can be freely reordered within their column.

---

### ✅ Test 4: Empty Columns

#### Test 4.1: Drop into Empty Column
- [ ] Find or create an empty column (delete all candidates if needed)
- [ ] **Verify**: Empty column displays "No candidates" text
- [ ] **Verify**: Empty area has sufficient height (at least 12rem)
- [ ] Drag a card from another column
- [ ] Hover over the empty column
- [ ] **Verify**: Visual feedback appears
- [ ] Drop the card
- [ ] **Verify**: Card successfully moves to empty column
- [ ] **Verify**: Card appears as the only card in that column

**Expected Result**: Empty columns are easy targets for drops.

---

### ✅ Test 5: Visual Feedback

#### Test 5.1: Hover State
- [ ] Drag any card
- [ ] Hover over different columns
- [ ] **Verify**: Hovered column shows visual feedback:
  - Slight blue tint on column background
  - Dashed border (if data-drag-over attribute works)
- [ ] Move mouse out of column
- [ ] **Verify**: Feedback disappears

#### Test 5.2: Light vs Dark Mode
- [ ] Set theme to Light mode
- [ ] Drag a card
- [ ] **Verify**: Visual feedback is visible
- [ ] Switch to Dark mode
- [ ] Drag a card
- [ ] **Verify**: Visual feedback is visible in dark mode too

**Expected Result**: Clear visual indication of where cards can be dropped.

---

### ✅ Test 6: Cross-Column Moving (Regression Test)

#### Test 6.1: Basic Cross-Column Move
- [ ] Drag card from Column A to Column B
- [ ] Drop anywhere in Column B
- [ ] **Verify**: Card moves to Column B
- [ ] **Verify**: Card disappears from Column A
- [ ] **Verify**: Candidate count badges update

#### Test 6.2: Move to "Hired" Column
- [ ] Drag any candidate to the "Hired" column
- [ ] Drop it
- [ ] **Verify**: Card moves to Hired
- [ ] **Verify**: Confetti animation plays 🎉
- [ ] **Verify**: If reduced motion is enabled, no confetti plays

**Expected Result**: Cross-column moves still work perfectly, including confetti.

---

### ✅ Test 7: Edge Cases

#### Test 7.1: Drag to Same Position
- [ ] Drag a card
- [ ] Drop it in the exact same position it started
- [ ] **Verify**: No API call is made (check Network tab)
- [ ] **Verify**: No visible change
- [ ] **Verify**: No errors in console

#### Test 7.2: Rapid Drag Operations
- [ ] Quickly drag multiple cards in succession
- [ ] Drop them in various positions
- [ ] **Verify**: All moves complete successfully
- [ ] **Verify**: No race conditions or visual glitches
- [ ] **Verify**: Final state matches what you see

#### Test 7.3: Drag During Scroll
- [ ] Scroll the board horizontally
- [ ] While scrolling, drag a card
- [ ] Drop it in a different column
- [ ] **Verify**: Drop still works correctly

#### Test 7.4: Collapsed Column
- [ ] Collapse a column (click the ▼ button)
- [ ] Try to drag a card to the collapsed column
- [ ] **Verify**: Appropriate behavior (may not accept drops when collapsed)

**Expected Result**: Edge cases are handled gracefully without errors.

---

### ✅ Test 8: Multi-Card Column Scenarios

#### Test 8.1: Column with Many Cards
- [ ] Find or create a column with 5+ cards
- [ ] Scroll within the column
- [ ] Drag a card from another column
- [ ] Drop it in the middle of this long list
- [ ] **Verify**: Card inserts at correct position
- [ ] **Verify**: Scrolling doesn't interfere with drop

#### Test 8.2: Reorder in Long Column
- [ ] In same column with many cards
- [ ] Drag bottom card to top
- [ ] **Verify**: Scroll behavior is smooth
- [ ] **Verify**: Card moves to correct position

**Expected Result**: Works well even with many cards.

---

### ✅ Test 9: Persistence & Data Integrity

#### Test 9.1: Order Persistence
- [ ] Reorder several cards within a column
- [ ] Note the final order
- [ ] Refresh the page (Cmd+R)
- [ ] **Verify**: Order persists after reload
- [ ] Open in new browser tab
- [ ] **Verify**: Same order appears

#### Test 9.2: Cross-Browser State
- [ ] Move cards around in Chrome
- [ ] Open same URL in Safari or Firefox
- [ ] **Verify**: Changes are reflected

**Expected Result**: All changes persist correctly.

---

### ✅ Test 10: Accessibility

#### Test 10.1: Keyboard Navigation
- [ ] Tab to focus on a card
- [ ] Try to activate drag with keyboard (may not be implemented)
- [ ] **Note**: Full keyboard drag may require additional implementation
- [ ] **Verify**: At minimum, cards are focusable

#### Test 10.2: Screen Reader Announcements
- [ ] Enable VoiceOver (Mac: Cmd+F5)
- [ ] Drag and drop a card
- [ ] **Verify**: Screen reader announces "moved to [phase name]"

**Expected Result**: Accessibility features remain functional.

---

### ✅ Test 11: Performance

#### Test 11.1: Smooth Animations
- [ ] Drag multiple cards in quick succession
- [ ] **Verify**: Smooth 60fps animation
- [ ] **Verify**: No lag or stuttering
- [ ] **Verify**: No browser freezing

#### Test 11.2: Large Dataset
- [ ] If possible, create 20+ candidates across columns
- [ ] Test drag-and-drop with many cards
- [ ] **Verify**: Performance remains acceptable

**Expected Result**: App remains responsive even with many cards.

---

### ✅ Test 12: Error Handling

#### Test 12.1: Network Error During Drop
- [ ] Open Chrome DevTools (F12)
- [ ] Go to Network tab → Throttling → Offline
- [ ] Try to drag and drop a card
- [ ] **Verify**: Error message appears
- [ ] **Verify**: Card reverts to original position
- [ ] Go back online
- [ ] Try again
- [ ] **Verify**: Works normally

#### Test 12.2: Backend Returns Error
- [ ] Stop the backend server
- [ ] Try to drag and drop
- [ ] **Verify**: Graceful error handling
- [ ] **Verify**: User-friendly error message

**Expected Result**: Errors are handled gracefully with rollback.

---

## Visual Reference

### Drop Position Scenarios

```
Column A          Column B          Column C
┌────────┐       ┌────────┐       ┌────────┐
│ Card 1 │       │ Card A │       │        │
│ Card 2 │       │ Card B │       │  Empty │
│ Card 3 │ ───>  │ Card C │       │  Column│
└────────┘       │ [DROP] │       │        │
                 │  HERE  │       │        │
                 └────────┘       └────────┘
                    ↑                 ↑
              Drop between     Drop in empty
               existing          column
```

### Within-Column Reordering

```
Before:           After:
┌────────┐       ┌────────┐
│ Card A │       │ Card B │
│ Card B │  →    │ Card C │
│ Card C │       │ Card A │ ← Moved down
└────────┘       └────────┘
```

---

## Browser Console Checks

### Check for Errors
```javascript
// Open Console (Cmd+Opt+J in Chrome)
// Drag and drop several cards
// Should see NO errors or warnings
```

### Check Network Requests
```javascript
// Open Network tab (Cmd+Opt+J → Network)
// Drag and drop a card
// Look for: PATCH /candidates/{id}
// Should return: 200 OK
```

### Verify State Updates
```javascript
// After drag-drop, check React DevTools
// Find Board component
// Check candidates array
// Verify orders are sequential (0, 1, 2, ...)
```

---

## Known Behaviors

### Expected Behaviors
1. **Board reload after drop**: After successful API call, board reloads to sync with server
2. **Sequential orders**: Backend should maintain sequential order (0, 1, 2, ...) per phase
3. **Confetti on "Hired"**: Still triggers when moving to Hired phase
4. **Visual feedback**: Columns show hover state when dragged over

### Not Bugs
- Brief flash when board reloads after drop (this syncs with server)
- Order numbers may reset after drop (this is normal resequencing)
- Can't drop on collapsed columns (this is intentional)

---

## Troubleshooting

### Issue: Cards don't drop in correct position
**Solution**: Check browser console for errors. Verify backend is running. Try hard refresh.

### Issue: No visual feedback when dragging
**Solution**: Check that CSS is loaded. Verify `data-drag-over` attribute appears on column when hovering.

### Issue: Within-column reordering doesn't work
**Solution**: Verify SortableContext has `id={phase.id}` prop. Check console for dnd-kit errors.

### Issue: Order doesn't persist
**Solution**: Check backend logs. Verify PATCH request completes successfully. Check database.

---

## Implementation Summary

### Files Modified

1. **frontend/src/components/Board.tsx**
   - Enhanced `handleDragEnd` to support within-column reordering
   - Calculates insertion index from sortable data
   - Optimistically updates UI before API call
   - Reloads board after successful update

2. **frontend/src/components/Column.tsx**
   - Added `id={phase.id}` to SortableContext
   - Enables containerId detection for dnd-kit

3. **frontend/src/styles/blocks/column.css**
   - Added `min-height: 12rem` to `.column__cards`
   - Made empty state full-height with `flex: 1`
   - Enhanced drag-over visual feedback

### Key Improvements

✅ **Full-height droppable columns**
- Columns now have minimum 12rem height
- Empty space below cards accepts drops
- Empty columns are easy targets

✅ **Drop between cards**
- dnd-kit's sortable determines insertion position
- Cards can be dropped at any position in target column
- Visual feedback during drag

✅ **Within-column reordering**
- Drag cards up or down within same column
- Order persists to database
- Smooth visual transitions

✅ **Better visual feedback**
- Columns highlight when hovered during drag
- Works in both light and dark modes
- Respects reduced motion preferences

---

## API Usage

### Endpoint Called
```
PATCH /candidates/{candidate_id}
```

### Request Body
```json
{
  "phase_id": "target-phase-id",
  "order": 2
}
```

### Expected Response
```json
{
  "id": "candidate-id",
  "name": "Candidate Name",
  "description": "...",
  "phase_id": "target-phase-id",
  "order": 2
}
```

---

## Testing Complete! ✅

Once you've verified all the checkboxes above, the drag-and-drop improvements are working perfectly!

The enhanced functionality provides:
- **Better UX**: Entire column is droppable
- **Precision**: Drop cards exactly where you want them
- **Flexibility**: Reorder within columns seamlessly
- **Visual clarity**: Clear feedback during drag operations
- **Robustness**: Error handling with optimistic UI updates
