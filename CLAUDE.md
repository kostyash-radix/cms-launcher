# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository contains two hospitality/hotel TV-related web projects:

1. **CMS-Selector** - A web-based CMS Tag Manager tool for managing hotel TV devices via the Radix/VisoMDM API
2. **TCL-Launcher** - A hotel TV launcher interface designed for Android TV/WebView environments

## CMS-Selector

### Purpose
A frontend tool for hotel staff to manage CMS (Content Management System) tags on TV devices. Allows selecting devices, applying/removing CMS provider tags, and sending commands (fire alarm, welcome message, checkout).

### Development Commands
```bash
cd CMS-Selector
npm install
npm run dev          # Development mode with proxy server (localhost:3000)
npm run start:prod   # Production mode
```

### Architecture
- `proxy-server.js` - Express.js proxy server that bypasses CORS for the VisoMDM API (https://visomdm.com)
- `cms-selector-demo.html` - Single-page application with inline JavaScript
- Configuration stored in localStorage, with defaults in `DEFAULT_CONFIG` object

### API Integration
- Uses JWT authentication via `/rest/login/getjwttoken`
- Proxied endpoints: device listing, tag management, command sending
- API base: `https://visomdm.com/rest/` (or configured production domain)

### Key Configuration
Edit `DEFAULT_CONFIG` in `cms-selector-demo.html` to customize:
- `productionDomain` - Backend API URL
- `enabledCMS` - Array of visible CMS options
- `cmsTags` - Tag names for each CMS provider
- `removeExistingTags` - Whether to replace all tags or only CMS tags

## TCL-Launcher

### Purpose
A hotel guest-facing TV launcher UI that provides streaming app access, casting, and privacy controls. Designed to run in Android WebView.

### Structure
- `index.html` - Default launcher (glassmorphism with blue accents)
- `index-dream-responsive.html` - Dream Edition (premium gold theme, most feature-rich)
- `assets/` - Static resources (images, CSS, fonts, external JS libraries)

### Development Commands
```bash
cd TCL-Launcher
npm install
npm run dev          # Development server (localhost:3001)
npm run start        # Production server
npm run build        # Create production bundle in dist/
```

### Integration Points
- Expects `radix` JavaScript bridge object from Android host:
  - `radix.launchApp(packageName)` - Launch Android apps
  - `radix.doCommand(jsonPayload)` - Execute device commands
  - `radix.sendEvent(jsonPayload)` - Send events to launcher (Dream Edition)
- Commands use class-based format: `{"command": {"@class": "com.viso.entities.commands.CommandXXX"}}`
- Dream Edition supports agent events (RPC/JSON) for dynamic weather, check-in, and UI updates

### Styling
- Uses CSS custom properties in `:root` for theming
- Responsive grid layout with breakpoints at 520px, 700px, 900px, 1200px
- Glassmorphism aesthetic with `backdrop-filter` effects
- Dream Edition: Gold/champagne theme with floating particles animation
