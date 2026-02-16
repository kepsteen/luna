# Product Requirements Document: Dog Noise Desensitization PWA

## 1. Product Overview

### 1.1 Product Name
**PawsCalm** (working title)

### 1.2 Purpose
A Progressive Web Application designed to help dog owners systematically desensitize their dogs to triggering sounds through evidence-based counter-conditioning and desensitization (CC/DS) techniques.

### 1.3 Target Users
- Dog owners whose pets have noise anxiety or sensitivity
- Primary use case: Personal training tool for individual dog owners
- Future: Multi-user support for trainers and multiple dogs

### 1.4 Platform Support
- Primary: Mobile devices (iOS and Android via PWA)
- Secondary: Tablet devices
- Responsive design for both phone and tablet form factors

### 1.5 Visual Design Direction
**Aesthetic**: Cute, playful, and encouraging - inspired by modern pet care apps with personality
- Soft pastel color palette (lavender, warm orange, sunny yellow)
- Generous use of emojis and friendly illustrations
- Rounded, pill-shaped buttons and cards
- Celebratory animations and micro-interactions
- Encouraging, supportive copy throughout
- Balance between professional pet care and delightful user experience

---

## 2. Core Problem Statement

Dog owners struggle to implement consistent, science-based noise desensitization training because:
- They lack structured training plans that progress at appropriate rates
- Manual volume adjustment and timing is difficult during active training
- Progress tracking requires separate documentation
- Counter-conditioning timing (sound → treat) is hard to execute precisely
- No easy way to identify when to progress or regress in training intensity

---

## 3. MVP Feature Set

### 3.1 Feature 1: Sound Library Management

#### Requirements
- **Pre-loaded sounds**: App ships with empty library structure; user adds their own sounds
- **Custom sound recording**: In-app audio recording capability
- **Sound metadata**:
  - Name (required, user-defined)
  - Category (required, user-selectable from predefined list or custom)
  - Emoji icon (optional, user-selectable from preset list or defaults based on category)
  - Date added (auto-generated)
  - Audio file reference
- **Sound organization**:
  - List view of all sounds with emoji icons
  - Filter/sort by category
  - Search by name

#### Sound Emoji Defaults by Category
- Fireworks: 🎆
- Thunder/Storms: ⛈️
- Household: 🏠 (vacuum: 🧹, doorbell: 🔔)
- Traffic: 🚗
- Animals: 🐕
- People/Crowds: 👥
- Construction: 🏗️
- Custom: 🔊

#### User Stories
- As a user, I want to record trigger sounds directly in the app so I can train my dog on the specific noises that scare them
- As a user, I want to categorize sounds so I can organize my training library
- As a user, I want to see all my sounds in a list so I can quickly select one for training

#### Technical Specifications
- Use Web Audio API for recording
- Store audio files in IndexedDB for offline access
- Support audio formats: WebM, WAV (browser-dependent)
- Maximum file size: 10MB per sound
- Recording UI: Simple start/stop with live waveform visualization

#### Categories (Predefined)
- Fireworks
- Thunder/Storms
- Household (vacuum, doorbell, etc.)
- Traffic (cars, trucks, motorcycles)
- Animals (other dogs, etc.)
- People/Crowds
- Construction
- Custom (user-defined)

---

### 3.2 Feature 2: Automated Training Sessions

#### 3.2.1 Training Plan Generation

**Default Conservative Plan**
Based on research showing most effective progression for noise-sensitive dogs:

| Session # | Volume Range | Duration | Frequency | Notes |
|-----------|--------------|----------|-----------|-------|
| 1-3 | 0-10% | 10 min | 3-4x/week | Initial threshold finding |
| 4-6 | 10-20% | 10 min | 3-4x/week | First progression tier |
| 7-9 | 20-30% | 10 min | 3-4x/week | Second progression tier |
| ... | +10% per tier | 10 min | 3-4x/week | Continue pattern |

**Progression Logic**:
- Default: Stay at each volume level for 3 successful sessions before progressing
- A "successful session" = completed without early termination
- After 6 consecutive successful sessions at the same volume, prompt user: "Your dog seems comfortable at this level. Would you like to progress faster?"
  - Options: "Keep current pace" or "Progress after 2 sessions instead of 3"

**Volume Increment Strategy**:
- Small jumps: 10% increments
- Start: 0-10% volume range
- Progress: 10-20%, 20-30%, 30-40%, etc.
- Each tier represents a volume range, not a fixed point

**Session Parameters (Auto-generated)**:
- Duration: 10 minutes (fixed for MVP)
- Sound playback: Single sound file plays once when triggered
- Treat cue timing: Appears 0.5 seconds after sound starts
- Sound replay interval: User manually triggers each play during session

#### 3.2.2 Session Controller Interface

**Pre-Session Screen**:
```
[Sound Name]
Session #[X]

Suggested Settings:
Volume: [Y]%
Duration: 10 minutes

[Edit] [Start Session]
```

**Edit Mode**:
- Adjust volume (0-100% slider)
- Note: Duration fixed at 10 minutes for MVP
- Changes only affect current session

**Active Session Screen**:
```
┌─────────────────────────────┐
│   [Sound Name]              │
│   Session #X                │
│                             │
│   Volume: [--●---------] Y% │
│                             │
│   ⏱️ 8:42 remaining          │
│                             │
│   [🔊 PLAY SOUND]           │
│   (Large, centered button)  │
│                             │
│   [END SESSION EARLY]       │
│   (Small, bottom button)    │
└─────────────────────────────┘
```

**During Sound Playback**:
- Sound plays for its full duration (no manual cut-off)
- 0.5 seconds after sound starts: Full-screen "TREAT!" flash overlay appears
- Overlay specifications:
  - Full-screen semi-transparent background
  - Large "TREAT!" text (high contrast)
  - Duration: 2 seconds or until sound ends (whichever is shorter)
  - Auto-dismiss
- Play button disabled until current sound finishes

**Volume Control**:
- Real-time adjustment allowed during session
- Slider always visible and accessible
- Changes apply to next sound play

**Session Timer**:
- Counts down from 10:00
- Always visible during session
- Auto-ends session at 00:00

#### 3.2.3 Session Completion

**Normal Completion** (timer reaches 00:00):
```
┌─────────────────────────────┐
│         🎉  ✨  🎊         │
│                             │
│    Session Complete!        │
│    Amazing work! ⭐         │
│                             │
│  [Sound Emoji] [Sound Name] │
│  Session #X                 │
│  Duration: 10 minutes       │
│  Final Volume: Y%           │
│                             │
│  Session Notes (optional):  │
│  [Text area with light      │
│   purple border]            │
│                             │
│  ┌───────────────────────┐ │
│  │   LOG SESSION ✓       │ │
│  └───────────────────────┘ │
│                         🐾  │
└─────────────────────────────┘
```

**Celebration Animation**: 
- Confetti or sparkles fall from top of screen
- Success message fades in with bounce
- Gentle haptic feedback (on supported devices)

**Early Termination**:
```
Session Ended Early

[Sound Name] - Session #X
Duration: Z minutes (of 10)
Final Volume: Y%

What happened?
[Text area]

Would you like to retry this session?
○ Yes, retry next time (replaces Session #X+1)
○ No, continue with planned progression

[Save & Exit]
```

**Retry Logic**:
- If user selects "Yes, retry":
  - Next session uses same parameters as this session
  - Session counter does not increment
  - Planned progression timeline shifts back by one session
- If user selects "No":
  - Normal progression continues
  - This session marked as "incomplete" in history

---

### 3.3 Feature 3: Progress Tracking

#### 3.3.1 Data Collection

**Per-Session Data**:
- Session ID (auto-generated UUID)
- Sound ID (reference to sound library)
- Sound name (denormalized for display)
- Session number (for this specific sound)
- Date and time (ISO 8601 format)
- Planned volume (what the plan suggested)
- Actual volume used (may differ if user edited)
- Duration completed (in minutes)
- Full session completed (boolean)
- Behavioral notes (text, optional)
- Status: "completed", "ended_early", "retry_scheduled"

**Aggregate Data** (calculated, not stored):
- Total sessions per sound
- Current volume level per sound
- Training streak (consecutive days with sessions)
- Total training time

#### 3.3.2 Progress Views

**Home/Dashboard Screen**:
```
┌─────────────────────────────┐
│  🐾 PawsCalm                │
│                             │
│  ┌─────────────────────┐   │
│  │ Training Streak 🔥  │   │
│  │      X days         │   │
│  │   ⭐ Keep it up!    │   │
│  └─────────────────────┘   │
│                             │
│  Recent Sessions            │
│  ┌─────────────────────┐   │
│  │ 🎆 Fireworks    ✨  │   │
│  │ Session 5 • 25% vol │   │
│  │ 📅 Feb 9, 2026      │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ 🔔 Doorbell     ✓   │   │
│  │ Session 3 • 20% vol │   │
│  │ 📅 Feb 8, 2026      │   │
│  └─────────────────────┘   │
│                             │
│  ┌───────────────────────┐ │
│  │ ▶️  START NEW SESSION │ │
│  └───────────────────────┘ │
│                             │
│  📊 View Progress           │
│  🔊 Manage Sounds           │
│                         🐶  │
└─────────────────────────────┘
```

**Design Details**:
- Gradient background (lavender to warm cream)
- Streak card with celebratory emoji and encouraging text
- Each sound has an emoji icon (user can select or defaults)
- Decorative dog illustration in bottom corner
- Generous spacing between elements
- Soft shadows on cards
- Rounded corners throughout (20px+)

**All Progress Screen**:

*View Toggle*: [List View] [Calendar View]

**List View**:
```
┌─────────────────────────────┐
│  All Sessions               │
│                             │
│  Filter: [All Sounds ▾]     │
│                             │
│  Feb 10, 2026               │
│  ├─ Fireworks, Session 6    │
│  │  Volume: 30% • 10 min ✓ │
│  │  "Stayed calm throughout"│
│                             │
│  Feb 9, 2026                │
│  ├─ Fireworks, Session 5    │
│  │  Volume: 25% • 7 min ⚠️  │
│  │  "Showed ear twitch..."  │
│                             │
│  [Load More]                │
└─────────────────────────────┘
```

**Calendar View**:
```
┌─────────────────────────────┐
│  February 2026         [<][>]│
│                             │
│  S  M  T  W  T  F  S       │
│     1  2• 3  4  5  6       │
│  7  8  9•10•11 12 13       │
│ 14 15 16 17 18 19 20       │
│                             │
│  • = Training session       │
│                             │
│  Feb 10 Sessions:           │
│  ┌─────────────────────┐   │
│  │ Fireworks (30%)     │   │
│  │ Thunder (15%)       │   │
│  └─────────────────────┘   │
└─────────────────────────────┘
```

**Per-Sound Progress** (accessed via sound detail):
```
┌─────────────────────────────┐
│  Fireworks                  │
│  ┌─────────────────────┐   │
│  │ Current: Session 6  │   │
│  │ Volume: 30%         │   │
│  │ Total: 6 sessions   │   │
│  └─────────────────────┘   │
│                             │
│  Progress Chart             │
│  Volume                     │
│  100%┤                      │
│   80%┤                      │
│   60%┤                      │
│   40%┤              ●       │
│   20%┤        ●   ●         │
│    0%┤  ●   ●              │
│      └──────────────────   │
│       S1  S2  S3  S4  S5  S6│
│                             │
│  Session History            │
│  [List of all sessions]     │
│                             │
│  [START NEXT SESSION]       │
└─────────────────────────────┘
```

#### 3.3.3 Filtering & Search
- Filter sessions by sound (dropdown)
- Calendar view shows all sessions with visual indicators
- Click date to see sessions for that day
- Sound detail shows only sessions for that sound

---

### 3.4 Feature 4: Session Quick Actions

#### End Session Early
- Available anytime during active session
- Prominent but not accidental (requires confirmation)
- Triggers early termination flow (see 3.2.3)

#### Volume Adjustment
- Real-time slider control
- Immediate effect on next sound play
- Final volume logged with session

#### Manual Sound Trigger
- Large, centered "PLAY SOUND" button
- Disabled during playback
- Allows user to control pacing based on dog's comfort

---

## 4. User Flows

### 4.1 First-Time User Flow
```
Open App
  ↓
Onboarding/Welcome
  ↓
"Let's add your first sound"
  ↓
Record Sound → Name → Category → Save
  ↓
Dashboard (shows 1 sound, 0 sessions)
  ↓
"Ready to start training?"
  ↓
Select Sound
  ↓
Session 1 screen (0-10% vol, 10 min)
  ↓
Start Session
```

### 4.2 Typical Training Session Flow
```
Dashboard
  ↓
"Start New Session" OR Click Recent Sound
  ↓
Select Sound (if from "Start New")
  ↓
Pre-Session Screen
  ├─ Review suggested settings
  ├─ Edit if needed
  └─ Start
  ↓
Active Session
  ├─ Play sound when ready
  ├─ See "TREAT!" cue
  ├─ Repeat ~every 30-60 seconds
  └─ Monitor dog's behavior
  ↓
Session Complete (auto or manual)
  ↓
Add notes (optional)
  ↓
Log session
  ↓
Return to Dashboard
```

### 4.3 Early Termination Flow
```
Active Session
  ↓
Dog shows stress → "End Session Early"
  ↓
Confirm end
  ↓
"What happened?" (notes)
  ↓
"Retry this session next time?"
  ├─ Yes → Next session = retry (same params)
  └─ No → Next session = normal progression
  ↓
Save & Exit
  ↓
Dashboard
```

### 4.4 Progress Review Flow
```
Dashboard
  ↓
"View All Progress"
  ↓
Toggle: List View / Calendar View
  ↓
Filter by sound (optional)
  ↓
Click specific session → Session detail
OR
Click sound name → Per-sound progress
  ↓
View chart & history
  ↓
"Start Next Session" (if on sound detail)
```

---

## 5. Technical Architecture

### 5.1 Technology Stack

**Frontend**:
- Framework: React 19
- Build tool: Vite
- Server-state management: TanStack Query (React Query) for data fetching, caching, and mutations
- Routing: React Router v7
- PWA: Vite PWA plugin with Workbox

**Audio**:
- Recording: Web Audio API (MediaRecorder)
- Playback: HTML5 Audio API
- Volume control: Web Audio API GainNode

**Backend / Storage**:
- API: Express + Drizzle ORM + Neon (PostgreSQL)
- Audio files: Uploaded via multipart form data, stored server-side
- Data fetching: REST API (`/api/sounds`, `/api/sessions`, `/api/training-plans`, `/api/stats`)

**UI/Styling**:
- CSS Framework: Tailwind CSS
- Component library: Headless UI (for accessible components)
- Icons: Lucide React
- Color scheme: Light, neutral tones (avoid typical AI gradients)
  - Primary: Warm neutral (tan/beige)
  - Accent: Soft coral/peach
  - Success: Muted sage green
  - Background: Off-white/cream

### 5.2 Data Models

#### Sound Schema
```typescript
interface Sound {
  id: string; // UUID
  name: string;
  category: string;
  emoji: string; // Emoji icon (defaults based on category)
  dateAdded: string; // ISO 8601
  audioBlob: Blob; // Stored in IndexedDB
  duration: number; // in seconds
}
```

#### Session Schema
```typescript
interface Session {
  id: string; // UUID
  soundId: string;
  soundName: string; // denormalized
  sessionNumber: number; // for this specific sound
  timestamp: string; // ISO 8601
  plannedVolume: number; // 0-100
  actualVolume: number; // 0-100 (final volume used)
  durationCompleted: number; // in minutes
  fullSessionCompleted: boolean;
  behavioralNotes: string;
  status: 'completed' | 'ended_early' | 'retry_scheduled';
}
```

#### Training Plan Schema
```typescript
interface TrainingPlan {
  soundId: string;
  currentSessionNumber: number;
  currentVolumeLevel: number; // 0-100
  progressionStrategy: 'conservative' | 'moderate'; // For future
  sessionsAtCurrentLevel: number;
  sessionsRequiredToProgress: number; // Default: 3
  lastSessionDate: string; // ISO 8601
}
```

### 5.3 PWA Requirements

**Service Worker**:
- Cache all static assets
- Cache audio files for offline playback
- Background sync for future features (not MVP)

**Manifest**:
```json
{
  "name": "PawsCalm - Dog Noise Training",
  "short_name": "PawsCalm",
  "description": "Science-based noise desensitization for dogs",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F8F4FF",
  "theme_color": "#A78BFA",
  "icons": [
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

**Icon Design Notes**:
- Cute dog paw print or friendly dog face
- Use purple and orange gradient from color palette
- Rounded, friendly style
- High contrast for visibility

**Offline Capabilities**:
- All core features work offline
- Audio recording works offline
- Session logging works offline
- Progress viewing works offline

**Install Prompt**:
- Show install banner after first successful session
- Allow dismissal
- Don't show again if dismissed

### 5.4 Audio Implementation Details

**Recording**:
```javascript
// High-level flow
navigator.mediaDevices.getUserMedia({ audio: true })
  → MediaRecorder
  → Capture audio chunks
  → Create Blob
  → Store in IndexedDB
```

**Playback with Volume Control**:
```javascript
// Web Audio API for precise volume control
AudioContext
  → createMediaElementSource(audioElement)
  → GainNode (for volume: 0.0 to 1.0)
  → destination
```

**Volume Mapping**:
- UI slider: 0-100 (percentage)
- Internal: 0.0-1.0 (gain value)
- Conversion: `gain = volumePercent / 100`

### 5.5 Performance Considerations

**Audio File Size**:
- Record in compressed format (WebM with Opus codec preferred)
- Warn user if recording exceeds 10MB
- Consider 30-second max recording length suggestion

**IndexedDB Optimization**:
- Index sessions by soundId for fast filtering
- Index sessions by timestamp for calendar view
- Lazy load session details (don't load all notes upfront)

**React Optimization**:
- Memo-ize session list components
- Virtual scrolling for long session histories (future)
- Debounce volume slider updates

---

## 6. User Interface Specifications

### 6.1 Design Principles
- **Cute & Playful**: Friendly illustrations, rounded corners, gentle animations
- **Delightful Interactions**: Micro-animations, celebratory moments, encouraging feedback
- **Large touch targets**: Minimum 44x44px (WCAG AAA)
- **High contrast**: Text meets WCAG AA standards
- **Simple navigation**: Max 2 levels deep
- **Visual hierarchy**: Clear primary actions with playful emphasis
- **Friendly without being childish**: Professional pet care with personality
- **Soft, rounded aesthetic**: No sharp corners, gentle shadows, welcoming feel

### 6.2 Color Palette

Inspired by playful, friendly pet app aesthetics with soft pastels and warm accents:

```
Primary Background: #F8F4FF (Soft lavender white)
Secondary Background: #FFF9F5 (Warm cream)
Card Background: #FFFFFF (White with subtle shadows)

Primary Text: #2D2A40 (Deep purple-gray)
Secondary Text: #6B6580 (Medium purple-gray)

Primary Accent: #A78BFA (Soft purple - playful)
Secondary Accent: #FB923C (Warm orange - energy)
Tertiary Accent: #FCD34D (Sunny yellow - treats!)

Success: #86EFAC (Bright mint green)
Warning: #FCD34D (Sunny yellow)
Error: #FDA4AF (Soft pink)

Button Primary: #A78BFA (Soft purple)
Button Secondary: #FB923C (Warm orange)
Button Text: #FFFFFF (White on colored buttons)
Button Secondary Text: #2D2A40 (Dark on light buttons)

Decorative Elements:
- Paw prints: #DDD6FE (Light purple)
- Sparkles/Stars: #FCD34D (Yellow)
- Borders: #E9D5FF (Lavender)
```

### 6.3 Typography
- **Headings**: System font stack (SF Pro / Roboto / Default)
- **Body**: System font stack
- **Sizes**:
  - H1: 28px (1.75rem)
  - H2: 24px (1.5rem)
  - H3: 20px (1.25rem)
  - Body: 16px (1rem)
  - Small: 14px (0.875rem)

### 6.4 Component Specifications

#### Visual Design Elements

**Decorative Touches**:
- **Paw print patterns**: Subtle background patterns on cards (10% opacity)
- **Sparkles/Stars**: Celebrate milestones and successful sessions (✨)
- **Cute illustrations**: Small dog/paw icons throughout
- **Rounded corners**: All components use 16px+ border radius
- **Soft shadows**: Gentle elevation (0 2px 8px rgba(0,0,0,0.08))
- **Success animations**: Confetti or sparkle burst on session completion
- **Encouraging messages**: Friendly copy like "You're doing great!" "What a good pup!"

**Card Styling Philosophy**:
- White backgrounds with soft shadows
- Lavender or warm cream borders
- Generous padding (20px+)
- Subtle hover states with lift effect
- Optional decorative corner elements (paw prints, stars)

#### Button Styles
**Primary** (Start Session, Play Sound):
- Background: Gradient from Primary Accent to Secondary Accent (#A78BFA → #FB923C)
- Text: White
- Height: 56px
- Border radius: 28px (pill-shaped)
- Font size: 18px
- Font weight: 700
- Shadow: 0 4px 12px rgba(167, 139, 250, 0.3)
- Hover: Slight lift + stronger shadow
- Icon: Optional treat emoji 🦴 or sound wave 🔊

**Secondary** (Edit, View Progress):
- Background: White
- Border: 2px solid Primary Accent
- Text: Primary Accent
- Height: 48px
- Border radius: 24px (pill-shaped)
- Font size: 16px
- Font weight: 600
- Hover: Light purple background (#F5F3FF)

**Danger** (End Session Early):
- Background: White
- Border: 2px solid Error color
- Text: Error color
- Height: 44px
- Border radius: 22px
- Font size: 16px
- Font weight: 600
- Hover: Light pink background (#FFF1F2)

#### Volume Slider
- Track height: 8px
- Thumb size: 32px
- Track color: Secondary Background
- Active track: Primary Accent
- Thumb color: Primary Accent
- Labels: 0%, 25%, 50%, 75%, 100%

#### Session Card
```
┌─────────────────────────────┐
│ 🐾                      ✓/⚠️ │
│ [Sound Name]                │
│ Session X • Y% vol          │
│ 📅 Date • ⏱️ Duration        │
│ "Optional note preview..."  │
│                         ✨  │
└─────────────────────────────┘
```
- Padding: 20px
- Border: 2px solid Lavender (#E9D5FF)
- Border radius: 20px
- Background: White
- Shadow: 0 2px 8px rgba(167, 139, 250, 0.1)
- Hover: Lift effect (translateY -2px) + stronger shadow
- Decorative elements: Small paw print top-left, sparkle bottom-right
- Success icon: Green checkmark in circle
- Warning icon: Yellow exclamation in circle

### 6.5 "TREAT!" Overlay Specification
```css
.treat-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(167, 139, 250, 0.95) 0%,   /* Soft purple */
    rgba(251, 146, 60, 0.95) 100%   /* Warm orange */
  );
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.2s ease-in;
}

.treat-text {
  font-size: 80px;
  font-weight: 900;
  color: #FFFFFF;
  text-transform: uppercase;
  letter-spacing: 6px;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  animation: pop 0.3s ease-out;
}

.treat-emoji {
  font-size: 120px;
  margin-bottom: 20px;
  animation: bounce 0.5s ease-out;
}

/* Optional sparkle decorations floating around */
.sparkles {
  position: absolute;
  font-size: 40px;
  animation: float 1s ease-in-out infinite;
}

@keyframes pop {
  0% { transform: scale(0.8); opacity: 0; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}
```

**Content**: 
- Large treat/bone emoji (🦴) or paw print (🐾)
- "TREAT!" text below
- Floating sparkles (✨) around the edges
- Gradient background for visual excitement

### 6.6 Encouraging Messages & Micro-Interactions

#### Encouraging Copy Throughout App
- **Session start**: "You've got this! 🐾"
- **Mid-session**: "Doing great!"
- **Session complete**: "Amazing work! 🎉" or "Your pup is a star! ⭐"
- **Progress milestones**: "Wow! 5 sessions completed! 🎊"
- **Volume progression**: "Level up! Your dog is getting braver! 💪"
- **Streak achievements**: "3 days in a row! You're on fire! 🔥"
- **Early termination**: "That's okay! Every session helps. Try again tomorrow! 💜"

#### Micro-Animations
- **Button press**: Gentle scale + bounce effect
- **Session complete**: Confetti or sparkle burst animation
- **Card hover**: Subtle lift (2-4px) with shadow increase
- **Streak counter**: Number count-up animation when increased
- **Volume slider**: Paw print follows the slider thumb
- **Page transitions**: Gentle fade + slide
- **Success states**: Checkmark draw-in animation
- **Loading states**: Cute dog paw loading indicator

#### Sound Effect Opportunities (Optional)
- Gentle "ding" on session complete
- Playful "pop" on button press
- Soft "whoosh" on page transition
- Celebrate with subtle chime on milestones

### 6.7 Responsive Breakpoints
- Phone: < 768px (default)
- Tablet: 768px - 1024px
- Desktop (future): > 1024px

**Phone Layout**:
- Single column
- Full-width buttons
- Bottom navigation (future consideration)

**Tablet Layout**:
- Consider two-column for session list
- Larger session controller
- Side-by-side volume slider + timer

---

## 7. Future Enhancements (Post-MVP)

### Phase 2 Features
1. **User accounts & multi-dog support**
   - Cloud sync
   - Multiple dog profiles
   - Shareable progress reports

2. **Advanced training plans**
   - Customizable progression rates
   - Multiple sounds in one session
   - Time-based sound triggers (automatic intervals)

3. **Enhanced analytics**
   - Visual progress charts (line graphs, bar charts)
   - Success rate metrics
   - Time to desensitization estimates

4. **Social features**
   - Share sounds with other users
   - Community sound library
   - Training tips from experts

5. **Integration features**
   - Export progress to PDF
   - Share with veterinarians/trainers
   - Calendar integration (schedule reminders)

### Phase 3 Features
1. **Advanced audio features**
   - Sound mixing (multiple sounds layered)
   - Environmental noise simulation
   - Spatial audio positioning

2. **Behavioral tracking**
   - Photo/video attachment to sessions
   - Pre-defined behavior checkboxes
   - Heart rate monitor integration (future smart collar support)

3. **Gamification**
   - Achievement badges
   - Milestone celebrations
   - Training streaks with rewards

---

## 8. Success Metrics

### MVP Success Criteria
- **Functional**: User can complete full training flow (add sound → run session → log progress)
- **Performance**: Audio playback starts within 500ms of button press
- **Offline**: 100% of core features work offline
- **Usability**: Users can complete first session within 5 minutes of app install

### Future Metrics (Post-MVP)
- Session completion rate
- Average training duration per sound
- Volume progression rate
- User retention (weekly active users)
- Average time to desensitization success

---

## 9. Development Phases

### Phase 1: Foundation (Weeks 1-2) ✅ COMPLETE
- [x] Project setup (Vite + React + TypeScript) — already existed in monorepo
- [x] PWA configuration — updated manifest: name → PawsCalm, theme → #A78BFA, bg → #F8F4FF
- [x] Data layer — TanStack Query hooks (`useSounds`, `useSessions`, `useTrainingPlans`, `useDashboardStats`) + API client (`lib/api.ts`)
- [x] Basic routing structure — Dashboard, Sounds, SoundDetail, NewSound, Session, Progress + Layout w/ bottom nav
- [x] Design system implementation (colors, typography, components) — full PawsCalm palette in CSS vars, Button (gradient/secondary/danger/ghost), Card, Input, VolumeSlider, Modal, EmojiPicker
- [x] State management — TanStack Query (`QueryClientProvider`) for server-state, API-backed data fetching with mutations and cache invalidation

### Phase 2: Sound Library (Week 3) ✅ COMPLETE
- [x] Sound recording UI — NewSoundPage with start/stop/preview, live waveform visualizer
- [x] Web Audio API integration — useAudioRecorder hook (MediaRecorder + AnalyserNode), Web Audio GainNode playback on SoundDetailPage
- [x] Sound storage — Backend API (Express + Drizzle + multer) with `/api/sounds` CRUD, audio files stored on server filesystem, Vite proxy for dev
- [x] Sound list view — SoundsPage with full list, emoji icons, category + duration display
- [x] Sound categories — Category filter pills, search-by-name, 8 predefined categories with emoji defaults

### Phase 3: Training Sessions (Weeks 4-5) ✅ COMPLETE
- [x] Training plan logic — Backend: training_plan table + CRUD API + upsert with progression (conservative strategy, 10% increments, 3 sessions to progress)
- [x] Session controller UI — Full SessionPage with 4 phases: pre-session (suggested settings, volume edit), active session (timer, play button, volume slider), completion, early termination
- [x] Audio playback with volume control — useAudioPlayback hook wrapping Web Audio API GainNode, real-time volume slider during session
- [x] "TREAT!" overlay — Full-screen gradient overlay with 🦴 emoji, "TREAT!" text, floating sparkles, auto-dismiss after 2s, triggered 0.5s after sound play
- [x] Session timer — useSessionTimer hook with 10-min countdown, MM:SS display, warning pulse at <1 min, auto-complete at 00:00
- [x] Session completion flow — Confetti celebration animation, session stats summary, optional notes, LOG SESSION button; early termination flow with retry/continue choice

### Phase 4: Progress Tracking (Week 6)
- [ ] Dashboard/home screen
- [ ] Session logging
- [ ] List view of sessions
- [ ] Calendar view
- [ ] Per-sound progress view
- [ ] Filtering and search

### Phase 5: Polish & Testing (Week 7)
- [ ] Early termination flow
- [ ] Retry session logic
- [ ] Progression prompts ("speed up training?")
- [ ] Error handling
- [ ] Offline testing
- [ ] Cross-browser testing (iOS Safari, Chrome, Firefox)

### Phase 6: Launch Prep (Week 8)
- [ ] Onboarding flow
- [ ] Help documentation
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] PWA install prompt
- [ ] Final testing

---

## 10. Open Questions & Decisions Needed

### Before Development Starts
1. ✓ Sound library approach (resolved: user adds own)
2. ✓ Training plan specifics (resolved: conservative with 10% jumps)
3. ✓ Visual design direction (resolved: light neutral tones)

### During Development
1. Should we add a "tutorial mode" for first session?
2. How to handle browser audio permission denials?
3. What happens if user closes browser during session?
4. Should we prevent screen sleep during sessions?
5. Maximum number of sounds allowed in library?
6. Backup/export strategy for user data?

### Pre-Launch
1. App name finalization (PawsCalm vs alternatives)
2. Icon and splash screen design
3. App store screenshots/marketing materials
4. Privacy policy (even though no cloud storage)
5. Accessibility audit

---

## 11. Technical Constraints & Limitations

### Browser Limitations
- Audio recording requires HTTPS or localhost
- Some older browsers don't support MediaRecorder
- iOS Safari has audio playback quirks (user interaction required)
- Background audio play blocked on mobile (addressed: not needed for MVP)

### Storage Limitations
- IndexedDB quota varies by browser/device
- Recommend max 50-100 sounds to avoid quota issues
- Audio compression essential for mobile

### PWA Limitations
- iOS requires "Add to Home Screen" manual action
- No true background processing (addressed: not needed)
- Push notifications require service worker (future)

### Audio Limitations
- Volume control precision limited by device hardware
- Some devices have minimum volume levels
- Bluetooth latency may affect timing

---

## 12. Accessibility Requirements

### WCAG 2.1 Level AA Compliance
- [ ] All text meets 4.5:1 contrast ratio
- [ ] Touch targets minimum 44x44px
- [ ] Keyboard navigation support
- [ ] Screen reader announcements for session events
- [ ] Focus indicators on all interactive elements
- [ ] Alt text for all icons
- [ ] Semantic HTML structure

### Specific Considerations
- Volume slider keyboard accessible (arrow keys)
- "TREAT!" overlay announced to screen readers
- Timer updates announced periodically
- Session completion announced
- Error messages clear and actionable

---

## 13. Appendix

### 13.1 Research References
Based on evidence-based canine behavior research:
- Counter-conditioning and desensitization (CC/DS) is 70%+ effective for noise aversion
- Short, frequent sessions (10 minutes) more effective than long sessions
- Volume progression should be incremental and based on individual dog response
- 3-4 sessions per week recommended frequency
- Staying at threshold level for 1-2 weeks typical for anxious dogs
- Positive association (sound → treat) critical for success

### 13.2 Competitive Analysis
Existing solutions:
- **Sound Proof Puppy Training** (paid app): Pre-recorded sounds, limited customization
- **Go Dogo** (smart device): Requires hardware, subscription model
- **Manual training** (YouTube + treats): No structure, hard to track

**PawsCalm Differentiators**:
- Custom sound recording
- Automated training plans
- Progress tracking built-in
- Free and offline
- Evidence-based progression

### 13.3 Glossary
- **CC/DS**: Counter-conditioning and desensitization
- **Threshold**: Volume/intensity at which dog shows stress response
- **Progressive exposure**: Gradual increase in stimulus intensity
- **Session**: Single 10-minute training period
- **Sound trigger**: Playing a noise for desensitization
- **Treat cue**: Visual signal to give dog a reward

---

## Document Control
- **Version**: 1.0
- **Date**: February 10, 2026
- **Author**: Cody (Product Owner)
- **Status**: Ready for Development
- **Next Review**: After MVP completion