# FormFlow – AI-Powered Student Opportunity Management Platform

FormFlow is a web-based platform that helps students manage internships, hackathons, workshops, scholarships and other opportunities in one place. It uses AI to extract important information from forms and helps students keep track of deadlines and application details.

## Features

- **AI Form Extraction:** Extract important details such as title, organization, deadline and eligibility using Google Gemini.
- **Multiple Input Methods:** Add forms through Google Form links, pasted text or screenshots.
- **Review and Edit:** Verify and edit AI-extracted information before saving.
- **My Forms:** Manage saved opportunities and track their application status.
- **College Board:** View opportunities shared by college administrators.
- **Calendar:** View important dates and export personal deadlines to calendar files.
- **Document Checklist:** Keep track of documents required for applications.
- **Chrome Extension:** Capture visible form content directly from the browser.
- **User Authentication:** Secure login using Supabase authentication.

## Technology Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Supabase Edge Functions, TypeScript
- **Database:** Supabase PostgreSQL
- **AI Integration:** Google Gemini API
- **Browser Extension:** Chrome Extension Manifest V3

## How It Works

1. Students add a Google Form link, paste form content or upload a screenshot.
2. The backend sends the available content to Google Gemini.
3. AI extracts important opportunity details in a structured format.
4. Students review and edit the extracted information.
5. Confirmed opportunities are saved in the database.
6. Students manage their opportunities and deadlines through the dashboard.

## Project Structure

```text
FormFlow/
├── supabase/
│   ├── schema.sql
│   └── functions/
│       └── extract/
│           └── index.ts
├── web/
│   ├── index.html
│   └── config.js
└── extension/
    ├── manifest.json
    ├── popup.html
    ├── popup.js
    └── content.js
```

## Setup and Installation

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd FormFlow
```

### 2. Configure Supabase

- Create a Supabase project.
- Run the SQL commands from `supabase/schema.sql` in the Supabase SQL Editor.
- Configure the Supabase project URL and anon key in `web/config.js`.
- Add your Gemini API key as a Supabase Edge Function secret named `GEMINI_API_KEY`.

### 3. Deploy the Edge Function

Install and log in to the Supabase CLI, then run:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy extract --no-verify-jwt
```

### 4. Run the Website

Serve the `web` folder using a local development server, or deploy it using Netlify.

### 5. Configure the Chrome Extension

- Open Chrome and visit `chrome://extensions`.
- Enable Developer Mode.
- Select Load unpacked.
- Choose the project's `extension` folder.
- Configure the extension to use your deployed FormFlow website URL.

## Future Improvements

- Email and WhatsApp integration.
- Personalized opportunity recommendations.
- Duplicate form detection.
- In-app deadline notifications.

## Purpose

FormFlow aims to reduce the effort students spend managing multiple application forms and help them avoid missing important opportunities.
