# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**TCL-Launcher** is a hotel TV launcher interface designed for Android TV/WebView environments. It provides hotel guests with access to streaming apps, casting features, and hotel services. The project includes **2 main design variants**: the default launcher and the Dream Edition (premium).

## Technology Stack

- **Framework**: Vanilla HTML/CSS/JavaScript (no build tools required)
- **UI**: Custom CSS with glassmorphism effects, CSS custom properties for theming
- **Icons**: FontAwesome 6.5.1 (CDN)
- **Fonts**: Google Fonts (variant-specific: Cormorant Garamond, Montserrat, etc.)
- **Audio**: Web Audio API for alarm sounds (cross-platform)
- **Libraries**: None required (self-contained)
- **Target**: Android WebView on hotel TVs

## Project Structure

```
TCL-Launcher/
├── index.html                # Default launcher (~1870 lines)
├── index-dream-responsive.html  # Dream Edition - latest/responsive (~4080 lines)
├── index-dream-final.html    # Dream Edition - stable version (~3600 lines)
├── index-dream-backup.html   # Dream Edition - backup (~3600 lines)
├── index-dream-old.html      # Dream Edition - legacy version (~3600 lines)
├── package.json              # npm scripts for dev server and build
├── dev-server.js             # Express.js development server
├── assets/
│   ├── css/                  # External stylesheets (Bootstrap, Swiper, FontAwesome)
│   ├── js/                   # External JS libraries
│   ├── img/                  # App icons, backgrounds, thumbnails (Poster.png)
│   ├── fonts/                # FontAwesome font files
│   └── svg/                  # SVG assets
└── CLAUDE.md                 # This file
```

## Development Commands

```bash
npm install          # Install dependencies (express, nodemon)
npm run dev          # Start dev server with auto-reload (localhost:3001)
npm run start        # Start production server
npm run build        # Create production bundle in dist/
```

## Launcher Variants

### index.html (Default)
- **Style**: Modern glassmorphism with blue accents
- **Color scheme**: Dark blue background, white text, blue highlights
- **Features**: Basic streaming apps, weather, facilities, events, alarm system

### index-dream-responsive.html (Dream Edition - Latest)
- **Style**: Twilight-inspired premium with warm gold accents
- **Fonts**: Plus Jakarta Sans
- **Color scheme**: Dark with gold (#d4af37), champagne text (#e8d5b5)
- **Features**: Full feature set including:
  - Welcome Splash Screen with wow effects
  - Concierge modal (with Order Food/UberEats)
  - Transport modal
  - 4-card grid layout (Events, Facilities, Concierge, Transport)
  - Background image (Poster.png) with dreamy overlay
  - Floating gold particles animation
  - Wake Up alarm button in footer
  - DND (Do Not Disturb) toggle
  - Agent event support (RPC/JSON messages from Android host)
- **Responsive**: Optimized for 150% zoom with scaled spacing

### index-dream-final.html / index-dream-backup.html
- **Purpose**: Stable/backup versions of Dream Edition
- **Use**: Production deployment or fallback

## File Structure (All Variants)

Each HTML file is self-contained with:
- **CSS**: Inline `<style>` block with custom properties and all styles
- **HTML**: Header, HUD/app grid, modals, overlays
- **JavaScript**: Inline `<script>` block with all services and logic

### CSS Design System (Default)

```css
--hud-bg: rgba(8, 12, 26, 0.55)    /* Semi-transparent dark background */
--hud-stroke: rgba(255,255,255,0.12) /* Subtle borders */
--text: #eef3ff                     /* Main text color */
--muted: #a9b3c8                    /* Secondary text */
--accent: #76a5ff                   /* Focus/highlight blue */
--icon-diameter: 58px               /* App icon size */
--radius: 16px                      /* Border radius */
```

### Key UI Patterns

1. **App Tiles**: `.app > .circle > img/i` with `.label` below
2. **Modals**: `.modal-overlay[data-open]` > `.modal-content` with header/body
3. **Focus States**: `::before` pseudo-element with animated ring
4. **Glassmorphism**: `backdrop-filter: blur(12px)` + `rgba` backgrounds

## Features

### Core Features
- **App Grid**: Netflix, TV, Cast, Disney+, YouTube, Prime Video
- **Clock/Date Display**: Updates every 30 seconds
- **Privacy Menu**: Terms of Service, Usage & Diagnostics
- **Clear My Data**: Checkout functionality

### Enhanced Features
1. **Weather Widget**: Current temp + 3-day forecast (mock or OpenWeatherMap API)
2. **Order Food (UberEats)**: Opens external URL via window.open()
3. **Facilities Dialog**: Hotel amenities with real-time open/closed status
4. **Events Dialog**: Local events sorted by date
5. **Alarm System**: Full CRUD with localStorage persistence + Web Audio API alert
6. **Check-In Widget**: Guest check-in status display
7. **Facility Photos**: Visual thumbnails for amenities

### Dream Launcher Exclusive Features
- **Welcome Splash Screen**: Elegant full-screen welcome on page load (see below)
- **Concierge Modal**: Full concierge services interface (includes Order Food/UberEats)
- **Transport Modal**: Transportation booking/info
- **4-Card Grid**: Local Events, Facilities, Concierge, Transport
- **Background Image**: Poster.png with dreamy overlay
- **Floating Particles**: Animated gold particles floating upward
- **Wake Up Button**: Moved to footer (compact button instead of card)
- **DND Toggle**: Do Not Disturb toggle in footer
- **Agent Events**: Receives RPC/JSON events from Android host for dynamic updates

## JavaScript Services

```javascript
// Configuration
WeatherConfig       // API settings, mock toggle, refresh interval
FacilitiesData      // Hotel amenities with hours
EventsData          // Local events mock data
CheckinConfig       // Guest name and room number (Dream launcher)
MockConfig          // Mock data toggle for development

// Services (Default Launcher)
FoodOrderService    // Opens UberEats URL
WeatherService      // Fetches/displays weather, caches data
FacilitiesService   // Modal management, status calculation
EventsService       // Modal management, date sorting
AlarmService        // CRUD, localStorage, checker, audio alerts

// Services (Dream Edition - Additional)
WelcomeService      // Welcome splash screen with animations
ConciergeService    // Concierge services modal management
TransportService    // Transportation services modal
```

## Agent Event Support (Dream Edition)

The Dream launcher supports receiving events from the Android host via JSON-RPC format:

```javascript
// Android host sends events via:
radix.sendEvent(JSON.stringify({
  type: 'weather.update',
  data: { temp: 72, condition: 'sunny', city: 'New York' }
}))

// Supported event types:
// - weather.update    - Update weather display
// - checkin.update    - Update guest check-in info
// - alarm.trigger     - Trigger alarm sound
// - ui.toast          - Show toast notification
// - dnd.toggle        - Toggle Do Not Disturb mode
```

## Android Bridge Integration

The app expects a `radix` JavaScript bridge object from the Android host. Safe wrapper functions are provided for browser testing:

```javascript
// Safe wrappers (work in both Android WebView and browser)
safeRadixLaunchApp('com.netflix.ninja')        // Launch Android apps
safeRadixDoCommand(JSON.stringify({            // Execute device commands
  command: { '@class': 'com.viso.entities.commands.CommandGB2BCheckout' }
}))

// Direct bridge (Android WebView only)
radix.launchApp('com.netflix.ninja')
radix.doCommand(JSON.stringify({...}))
```

## Configuration

### Weather API
Edit `WeatherConfig` in index.html:
```javascript
const WeatherConfig = {
  useMockData: true,  // Set false for real API
  apiKey: '',         // OpenWeatherMap API key
  units: 'imperial',  // 'imperial' (°F) or 'metric' (°C)
  location: { lat: 40.7128, lng: -74.0060, city: 'New York' }
};
```

### UberEats URL
Edit `FoodOrderService.config.url` to change the food ordering URL.

### Facilities & Events
Edit `FacilitiesData` and `EventsData` arrays to customize hotel information.

## Keyboard/Remote Navigation

- **Tab**: Navigate between elements
- **Enter/Space**: Activate buttons/links
- **Escape**: Close modals and alerts
- **Arrow Keys**: Navigate within menus

## Responsive Breakpoints

- **1200px**: Larger icons
- **900px**: 5-column grid, hide weather forecast
- **700px**: 4-column grid
- **520px**: 3-column grid

---

## Welcome Splash Screen (Dream Launcher)

The Dream launcher includes an elegant welcome splash screen that displays on page load.

### Features
- **Full-screen overlay** with hotel room background image (Poster.png)
- **Time-based greeting**: Good morning/afternoon/evening/night
- **Guest personalization**: Name and room number from `CheckinConfig`
- **Gold/champagne theme**: Premium luxury color scheme
- **Wow effects**:
  - Floating animated stars scattered across screen
  - Shimmer sweep effect on guest name
  - Spinning gold rings around hotel icon
  - Glow animation on text
- **Dismiss**: Click anywhere or press "Continue" button
- **Auto-cleanup**: Removes from DOM after fade-out transition

### Configuration
Edit `CheckinConfig` in index-dream.html to set guest info:
```javascript
const CheckinConfig = {
  guestName: 'John Smith',    // Guest's full name
  roomNumber: '412'           // Room number
};
```

### Android Integration
To populate dynamically from Android WebView, have the `radix` bridge set these values before page load, or call:
```javascript
CheckinConfig.guestName = 'Guest Name';
CheckinConfig.roomNumber = '101';
WelcomeService.init();  // Re-initialize to update display
```

### Color Customization
Text color is set to gold/champagne (`#e8d5b5`). To change, update these CSS selectors in index-dream.html:
- `.welcome-splash-greeting` - Greeting text
- `.welcome-splash-name` - Guest name
- `.welcome-splash-room` - Room number
- `.welcome-splash-message` - "Enjoy your stay"

Icon and button use gold gradient: `#d4af37` → `#f4d58d` → `#c9a227`

---

## Recent Changes (Dec 2025)

- **Consolidated to 2 variants**: Removed luxury, cozy, modern, editorial variants; kept default and Dream Edition
- **Dream Edition responsive version**: New `index-dream-responsive.html` optimized for 150% zoom
- **Agent event support**: Added RPC/JSON event handling from Android host (weather updates, check-in, toast notifications)
- **UI improvements**: Enhanced dimensions and spacing for Dream Edition
- **Weather display**: Removed forecast, showing current temperature only for cleaner layout
- **Safe radix bridge wrappers**: For browser testing without Android WebView
- **Web Audio API alarm**: Cross-platform alarm sounds
- **Dream launcher features**:
  - Welcome Splash Screen with gold theme and wow effects
  - Concierge and Transport modals with 2-column layouts
  - Background image (Poster.png) with dreamy overlay
  - Floating gold particles animation
  - Wake Up alarm moved to footer button
  - DND toggle in footer
  - Enlarged streaming icons with text shadows
