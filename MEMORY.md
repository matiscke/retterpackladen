# MEMORY.md

## Project: Retterpackladen — Reserve Parachute Packing Service Management

## Current Phase: Planning

### What we're building
A business management system for a one-person paragliding reserve parachute packing service. Non-techie operator — must be maintainable without coding skills.

### Key Decision: Google Workspace
Build entirely on Google Workspace (free tier). No custom hosting, no web app.

| Need | Tool |
|------|------|
| Customer + equipment database | Google Sheets |
| Repack due date reminders | Apps Script + Gmail |
| Packing report generation | Google Forms → Apps Script → Docs template → PDF → Gmail |
| File storage (reports, photos) | Google Drive |
| Customer communication | Gmail |

**Why:** Zero hosting, no maintenance burden, familiar tools, free. Scale (a few hundred repacks/year) fits comfortably within Google's free limits.

**Not yet decided:** Tax/invoicing tooling — deferred.

### Open Questions
- Exact data fields for packing reports (regulatory requirements? DHV/association standards?)
- Digital signature requirements on packing reports (liability)
- GDPR nuance of storing EU customer data in Google — probably fine at this scale but worth a quick check

### In Progress
- Detailed planning of Sheets schema, report template, Forms flow, Apps Script automation

### Notes
- AGENTS.md still references old GTD project — update when project is more defined
