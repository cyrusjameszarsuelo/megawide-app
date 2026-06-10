# My Profile Module - Component Showcase

This document provides a visual reference for all components implemented in the My Profile module.

---

## 🎨 Component Gallery

### 1. Profile Header
```
┌─────────────────────────────────────┐
│                                     │
│           ┌───────────┐             │
│           │    JD     │             │  ← Avatar (90px circle)
│           └───────────┘             │
│                                     │
│        Juan Dela Cruz               │  ← Name (24px bold)
│   Senior Software Engineer          │  ← Position (16px)
│   Information Technology            │  ← Department (14px)
│                                     │
│    [✏️ Edit]    [📥 PDF]           │  ← Action buttons
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- Circular avatar with initials
- Three lines of text (name, position, dept)
- Two action buttons with icons
- White background with shadow
- 20px padding

---

### 2. Team Section (Collapsible)

**Collapsed State:**
```
┌─────────────────────────────────────┐
│ Direct Reports (2)              ▼  │
└─────────────────────────────────────┘
```

**Expanded State:**
```
┌─────────────────────────────────────┐
│ Direct Reports (2)              ▲  │
│                                     │
│ ┌───┬──────────────────────────┐   │
│ │ AD │ Alice Developer         │   │
│ │    │ Software Engineer       │   │
│ └───┴──────────────────────────┘   │
│                                     │
│ ┌───┬──────────────────────────┐   │
│ │ BJ │ Bob Junior              │   │
│ │    │ Junior Developer        │   │
│ └───┴──────────────────────────┘   │
│                                     │
│ Indirect Reports (1)            ▼  │
└─────────────────────────────────────┘
```

**Features:**
- Collapsible sections for direct/indirect reports
- Team member cards with avatars
- Name and position display
- Gray background cards

---

### 3. Tab Navigation

```
┌─────────────────────────────────────────────────────────┐
│ About  Job Profile  Performance  Development  MCAT     │
│ ═══                                                     │  ← Red indicator
└─────────────────────────────────────────────────────────┘
```

**Features:**
- Material Top Tabs
- Scrollable (5 tabs)
- Red indicator for active tab
- Smooth transitions

---

### 4. Collapsible Card (Generic Component)

**Collapsed:**
```
┌─────────────────────────────────────┐
│ 👤 Personal Information         ▼  │  ← Gray header
└─────────────────────────────────────┘
```

**Expanded:**
```
┌─────────────────────────────────────┐
│ 👤 Personal Information         ▲  │  ← Gray header
├─────────────────────────────────────┤
│                                     │
│ Employee ID    │ Nickname           │  ← 2-column grid
│ EMP-12345      │ Juan               │
│                                     │
│ Birth Date     │ Age                │
│ 1990-05-15     │ 34                 │
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- Icon + Title in header
- Expand/collapse chevron
- White content area
- Border and shadow

---

### 5. Info Field (2-Column Grid)

```
┌──────────────────┬──────────────────┐
│ Employee ID      │ Nickname         │  ← Labels (12px gray)
│ EMP-12345        │ Juan             │  ← Values (14px black)
├──────────────────┼──────────────────┤
│ Birth Date       │ Age              │
│ 1990-05-15       │ 34               │
└──────────────────┴──────────────────┘
```

**Features:**
- 50% width columns
- Label above value
- Responsive grid layout

---

### 6. Tag Chips (Skills/Interests)

```
┌──────────────────────────────────────┐
│ ┌─────────┐ ┌──────────┐ ┌────────┐ │
│ │ Reading │ │  Coding  │ │ Travel │ │
│ └─────────┘ └──────────┘ └────────┘ │
│                                      │
│ ┌────────────┐ ┌──────────────────┐ │
│ │ Basketball │ │   Photography    │ │
│ └────────────┘ └──────────────────┘ │
└──────────────────────────────────────┘
```

**Features:**
- Rounded pill-shaped tags
- Light blue background
- Wraps to multiple rows
- 8px gap between tags

---

### 7. List Card (Educational Background, Licenses)

```
┌─────────────────────────────────────┐
│ Education Level                     │  ← Red left border
│ Bachelor's Degree                   │
│                                     │
│ School                              │
│ University of the Philippines      │
│                                     │
│ Period                              │
│ 2008 - 2012                         │
└─────────────────────────────────────┘
```

**Features:**
- Gray background
- Red 3px left border
- Stacked field display
- 12px padding

---

### 8. Proficiency Item (Technical/Language)

```
┌─────────────────────────────────────┐
│ React Native            [Expert]    │  ← Green badge
├─────────────────────────────────────┤
│ Node.js              [Advanced]     │  ← Blue badge
├─────────────────────────────────────┤
│ Python             [Intermediate]   │  ← Yellow badge
└─────────────────────────────────────┘
```

**Features:**
- Name on left, badge on right
- Color-coded proficiency levels
- Bottom border separator
- Rounded badge pills

---

### 9. Job Profile Header (Gradient)

```
┌─────────────────────────────────────┐
│                                     │  ← Red gradient bg
│  Senior Software Engineer           │  ← 22px white bold
│  Information Technology             │  ← 14px white
│  Senior Level                       │  ← 14px white
│  Reports To: John Manager           │  ← 14px white
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- Red primary color background
- White text
- Multiple lines of info
- Rounded corners

---

### 10. Job Purpose Section

```
┌─────────────────────────────────────┐
│ Job Purpose                         │
│                                     │  ← Red left border
│ Lead development of mobile          │
│ applications and mentor junior      │
│ developers to ensure high-quality   │
│ code delivery...                    │
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- 4px red left border accent
- Gray background
- Multi-line text
- 16px padding

---

### 11. KRA Card (Key Result Areas)

**Collapsed:**
```
┌─────────────────────────────────────┐
│ ┌─┐                              ▼ │
│ │1│ Mobile Application Development │
│ └─┘                                 │
└─────────────────────────────────────┘
```

**Expanded:**
```
┌─────────────────────────────────────┐
│ ┌─┐                              ▲ │
│ │1│ Mobile Application Development │
│ └─┘                                 │
├─────────────────────────────────────┤
│ Description:                        │
│ Develop and maintain mobile apps... │
│                                     │
│ Expected Outputs:                   │
│ • Working mobile app                │
│ • Code reviews                      │
│ • Technical documentation           │
│                                     │
│ Performance Indicators:             │
│ • App performance metrics           │
│ • Code quality score                │
└─────────────────────────────────────┘
```

**Features:**
- Numbered circle badge (red)
- Collapsible content
- Bullet lists for outputs/indicators
- Gray header, white content

---

### 12. Overall Rating Card (Performance)

```
┌─────────────────────────────────────┐
│ Overall Performance Rating          │
│                                     │
│  4.3    Exceeds Expectations        │  ← Large number (48px)
│         Performance Period: 2024    │
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- Large rating number with color
- Description text
- Performance period
- Card with shadow

---

### 13. Performance Area (Expandable)

**Header:**
```
┌─────────────────────────────────────┐
│ Individual Objectives & Deliverables│
│ Weight: 80%                         │
├─────────────────────────────────────┤
│  Actual   Calculated   Calibrated   │
│  [4.5]     [3.6]        [4.3]       │  ← Color badges
└─────────────────────────────────────┘
```

**Expanded (shows objectives):**
```
┌─────────────────────────────────────┐
│ ... (header as above) ...           │
├─────────────────────────────────────┤
│ Objectives                          │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ Complete Mobile App Project     │ │  ← Red left border
│ │ Weight: 40%                     │ │
│ │                                 │ │
│ │ Actual: 5.0  Calculated: 2.0   │ │
│ │ Calibrated: 4.5                 │ │
│ └─────────────────────────────────┘ │
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- Expandable sections
- Three rating types displayed
- Color-coded rating badges
- Nested objective cards

---

### 14. Rating Badges (Color System)

```
Exceptional (4.5-5.0):  [4.8] Green  #10b981
Exceeds (3.5-4.4):      [3.9] Blue   #3b82f6
Meets (2.5-3.4):        [3.0] Yellow #f59e0b
Needs Improv (1.5-2.4): [2.0] Orange #f97316
Unsatisfactory (0-1.4): [1.0] Red    #ef4444
```

**Features:**
- Color-coded based on rating value
- Rounded pill shape
- White text on colored background
- Consistent sizing (12px padding)

---

### 15. Placeholder Tabs (Development Plan, MCAT)

```
┌─────────────────────────────────────┐
│                                     │
│            📈                       │  ← Large icon (64px)
│                                     │
│  Megawide Competency                │  ← Title (20px)
│  Assessment Tool                    │
│                                     │
│  Coming soon...                     │  ← Subtitle (16px gray)
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- Centered content
- Large icon
- Title and subtitle
- Empty state styling

---

## 🎨 Color Legend

### Text Colors
```
Primary Text:    #1f2937 (Dark Gray)
Secondary Text:  #6b7280 (Medium Gray)
Label Text:      #6b7280 (Medium Gray)
Link Text:       #ee3124 (Primary Red)
```

### Background Colors
```
Screen Bg:       #f9fafb (Light Gray)
Card Bg:         #ffffff (White)
Header Bg:       #f9fafb (Light Gray)
Highlight Bg:    #e0f2fe (Light Blue)
```

### Border Colors
```
Default Border:  #e5e7eb (Light Gray)
Accent Border:   #ee3124 (Primary Red)
```

### Status Colors
```
Success:         #10b981 (Green)
Info:            #3b82f6 (Blue)
Warning:         #f59e0b (Yellow)
Error:           #ef4444 (Red)
```

---

## 📏 Spacing Guide

### Padding
```
Card:           16px
Section:        20px
Compact:        12px
Button:         12px horizontal, 8px vertical
```

### Margins
```
Between Cards:  12px
Section Gap:    16px
Inline Gap:     8px
```

### Border Radius
```
Cards:          8px
Buttons:        8px
Badges:         12px (pill shape)
Avatar:         50% (circular)
```

---

## 🔤 Typography Scale

```
Hero:           24px, Bold     (Profile Name)
Title:          20-22px, Bold  (Job Title)
Heading:        18px, Bold     (Section Titles)
Subheading:     16px, Semibold (Card Titles)
Body:           14px, Regular  (Content)
Caption:        12px, Regular  (Labels)
```

---

## 📱 Responsive Breakpoints

### 2-Column Grid
- **Mobile (<600px):** 1 column
- **Tablet (≥600px):** 2 columns
- **Full width items:** Always 1 column

### Tab Bar
- **Mobile:** Scrollable tabs
- **Tablet:** All tabs visible (if space)

---

## 🎭 Animation Timings

```
Collapse/Expand:  250ms ease
Tab Transition:   300ms ease
Touch Feedback:   100ms
```

---

## ✅ Accessibility Features

- **Touch Targets:** Minimum 44px height
- **Color Contrast:** WCAG AA compliant
- **Font Sizes:** Readable at default size
- **Interactive Elements:** Clear tap states

---

## 🖼️ Icon Usage

### Material Icons Used
- `person` - Personal info
- `favorite` - Interests
- `build` - Skills
- `school` - Education
- `card-membership` - Certifications
- `work` - Work experience
- `business-center` - Previous work
- `code` - Technical skills
- `language` - Languages
- `edit` - Edit button
- `download` - Download button
- `expand-more` / `expand-less` - Collapsible
- `trending-up` - Development plan
- `assessment` - MCAT

---

This component showcase provides a visual reference for all UI elements in the My Profile module. Use it for design consistency and implementation reference.

**Last Updated:** December 15, 2024
