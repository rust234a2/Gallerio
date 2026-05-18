# Photography Contest Evaluation System Design

Date: 2026-05-18

## Summary

Build a photography contest platform for accepting photo submissions, showing public contest activity, and giving a single administrator a focused evaluation workspace. The first version uses three fixed tracks: portrait, landscape, and documentary.

The system deliberately separates participant-facing pages from administrator evaluation pages. Participants never see scores, comments, starred status, ranking tools, or other evaluation metadata.

## Goals

- Let participants submit photos without creating an account.
- Store every successfully uploaded photo as an independent contest entry.
- Let an administrator score entries, add private comments, star interesting photos, and mark selected photos for final announcement.
- Show random submitted works on the main public interface for contest atmosphere.
- Later publish selected photos in a unified announcement page.
- Keep the first version simple enough to run on one server, while allowing image storage to move to object storage later.

## Non-Goals

- No participant accounts in the first version.
- No separate judge role. The administrator is also responsible for judging.
- No rejection or deletion workflow. All successfully uploaded works remain stored.
- No public display of scores, comments, starred status, or rankings.
- No public voting in the first version.
- No multi-round judging in the first version.

## User Roles

### Participant

Participants do not log in. They can:

- View the main page with random public works.
- Open the submission form.
- Fill in author and contact information.
- Choose one of the three tracks.
- Upload one or more photos.
- Receive submission identifiers after upload.
- View public gallery and selected-photo announcement pages.

Participants cannot:

- See scores.
- See administrator comments.
- See starred status.
- See rankings.
- Edit administrator-facing fields.

### Administrator

The administrator logs in to a protected backend. The administrator can:

- View all submitted works.
- Filter by track, score status, starred status, homepage display status, and selected status.
- Score each work from 0 to 100.
- Add private comments.
- Star works of interest.
- Control whether a work may appear in random homepage display.
- Mark works as selected for final announcement.
- View rankings by track.
- Export contest data.

## Tracks

The first version has exactly three fixed tracks:

- Portrait
- Landscape
- Documentary

The UI may display these in Chinese as:

- 人像
- 风光
- 纪实

## Core Workflows

### Participant Submission

1. Participant opens the submission page.
2. Participant enters name, contact information, work title, and track.
3. Participant uploads one or more photos.
4. The system validates required fields and supported image files.
5. The system stores each uploaded photo as a separate work.
6. Each work receives a unique submission identifier.
7. The participant sees a success page with the created identifiers.

If multiple photos are uploaded in one submission, each photo becomes an independent work with its own image, status fields, score, and public-display controls.

### Random Main Page Display

The main public interface displays a random set of works from entries that are allowed for homepage display. This section is for contest atmosphere and does not represent final results.

Public random display shows:

- Photo
- Work title
- Track
- Author name

It does not show:

- Score
- Private comment
- Starred status
- Ranking
- Contact information

By default, newly submitted works are allowed for homepage display unless the administrator turns this off.

### Administrator Evaluation

1. Administrator logs in.
2. Administrator opens the works evaluation page.
3. Administrator filters or searches works.
4. Administrator opens a work detail panel.
5. Administrator can assign a 0-100 score.
6. Administrator can write a private comment.
7. Administrator can star the work.
8. Administrator can toggle homepage display eligibility.
9. Administrator can mark the work as selected for final announcement.

Works move from "unscored" to "scored" when a valid score is saved. There is no rejection state.

### Selected Photo Announcement

The selected-photo announcement page displays only works marked as selected by the administrator. This page represents the unified final announcement or shortlist publication.

The selected announcement page shows:

- Photo
- Work title
- Track
- Author name

It does not show:

- Score
- Private comment
- Starred status
- Internal ranking metadata
- Contact information

## Page Map

### Public Pages

- `/`: Main page with random submitted works and entry points to submit and browse.
- `/submit`: Participant submission form.
- `/submit/success`: Submission success and identifiers.
- `/gallery`: Public browsing of display-eligible works.
- `/selected`: Unified selected-photo announcement page.

### Administrator Pages

- `/admin/login`: Administrator login.
- `/admin/works`: Evaluation workspace for all works.
- `/admin/ranking`: Ranking and statistics by track.
- `/admin/export`: Data export tools.

## Administrator Workspace UI

The administrator workspace should be optimized for clear judging:

- A persistent navigation area with works, starred works, selected announcement, rankings, and export.
- A top summary area showing total works, scored works, starred works, and selected works.
- Search by title, author, or submission identifier.
- Filters for track, score status, starred status, homepage display status, and selected status.
- A grid or list of work cards with image thumbnail, title, track, author, submission identifier, and score status.
- A detail panel for the selected work with a larger image and editing controls.
- Quick actions for scoring, starring, homepage-display toggle, selected toggle, and private comment.

The participant-facing UI must not include any of these administrator controls or evaluation fields.

## Data Model

### Work

Fields:

- `id`: internal unique ID.
- `submission_code`: public submission identifier.
- `title`: work title.
- `track`: one of `portrait`, `landscape`, `documentary`.
- `author_name`: participant name.
- `contact`: participant contact information, visible only to administrator.
- `image_path`: stored image path or object key.
- `original_filename`: original uploaded filename.
- `score`: nullable integer from 0 to 100.
- `private_comment`: nullable text, administrator only.
- `is_starred`: boolean.
- `allow_homepage_display`: boolean.
- `is_selected`: boolean.
- `created_at`: upload time.
- `updated_at`: last update time.

### Administrator

Fields:

- `id`: internal unique ID.
- `username`: login name.
- `password_hash`: hashed password.
- `created_at`: account creation time.
- `updated_at`: last update time.

## Storage

The first version may store images in a local upload directory. The application should keep image storage behind a small service boundary so it can later move to object storage such as S3, OSS, or Cloudflare R2 without changing evaluation logic.

Minimum storage behavior:

- Preserve original image files.
- Generate stable stored filenames or object keys.
- Store image metadata in the database.
- Serve public images only through routes that respect public-display rules.

## Permissions and Privacy

- Participant pages do not require authentication.
- Administrator pages require authentication.
- Contact information is administrator-only.
- Scores, private comments, starred status, and ranking tools are administrator-only.
- Public random display and selected announcement never expose evaluation metadata.
- Homepage random display and selected announcement are separate states.

## Ranking Rules

Rankings are computed per track from scored works. Unscored works are visible in the administrator workspace but excluded from ranking order until scored.

Default ranking sort:

1. Higher score first.
2. Earlier submission time as a deterministic tie-breaker.

Starred status is a private workflow aid and does not affect ranking.

## Export

The administrator can export contest data for review and archival use. Export should include:

- Submission identifier.
- Title.
- Track.
- Author name.
- Contact information.
- Score.
- Private comment.
- Starred status.
- Homepage display status.
- Selected status.
- Upload time.

Public exports are not part of the first version.

## Implementation Approach

Use a single full-stack web application for the first version. Keep the application deployable on one server with a relational database and local file storage. Design the storage layer so image files can later move to object storage.

Recommended first-version technology direction:

- Full-stack web app.
- Relational database.
- Local upload storage through a replaceable storage service.
- Session-based administrator authentication.

## Open Decisions for Implementation Planning

These choices can be made during implementation planning:

- Exact framework and database choice.
- Maximum image file size.
- Accepted image formats.
- Whether to generate thumbnails eagerly or lazily.
- Whether `/gallery` shows all display-eligible works or only random batches.
- Exact export format, such as CSV or XLSX.

## Acceptance Criteria

- A participant can submit multiple photos without logging in.
- Each uploaded photo is stored as a separate work with a submission identifier.
- The public pages do not show scores, comments, starred status, or rankings.
- The main page can show random display-eligible works.
- The administrator can log in and see all works.
- The administrator can score, comment, star, toggle homepage display, and mark selected works.
- The selected announcement page shows only selected works.
- Rankings are available per track in the administrator area.
- Data export is available to the administrator.
