# Show Your Work · design handoff

## Product decisions before implementation
Creators need feedback about a specific design decision. Invited reviewers need the work and its question together. Return visits should lead to the correct project or conversation. Preserve the dark Figma surfaces, compact typography, image-led cards and single selected navigation row. The detached row in Figma illustrates hover.

| Page and arrival | User goal | Required content and controls | Primary action | Failure and recovery |
|---|---|---|---|---|
| Account, from a shared entry or direct visit | Enter the prototype | Email form, login option, labelled fields | Continue | Native invalid-field feedback |
| Profile, after account entry | Identify feedback author | Display name and optional image | Continue to Projects | Require a nonblank name |
| Projects, after profile or workspace exit | Return to my work | Export preview, name, question, filter, project count | Open a project; create on first visit | Loading, retry storage access, clear empty search |
| Create project, from Projects | Ask for a specific review | Title, exported screens, feedback question, removable previews | Create project | Explain invalid file, missing brief and failed save |
| Home, from sidebar | Find work I can usefully review | Public sample projects and questions, feedback focus | Open a review | Reset filter when no matches |
| Inbox, from sidebar | Understand who needs a response | In-page messages with project, actor, read state and destination | Open corresponding work | All caught up returns to all activity |
| Review, from project card or invitation | Comment on the right part of the work | Screens, brief, pin, screenshot and recording tools | Post feedback | Permission denied or unavailable project needs recovery |
| Thread, from pin or Activity | Continue a specific discussion | Original message and replies, author, edit/delete/resolve | Reply | Preserve thread identity and return location |
| Share and invite, from a creator workspace | Give the reviewer access to the correct work | Scope, recipient context and project-specific handoff | Share the work | Explain local storage boundaries |
| Invitation entry, from a shared link or file | Understand the ask before reviewing | Project and brief together | Enter review | Reject malformed or unavailable invitations |

## Evidence and assumptions
- Inflight's contextual review model informed keeping the creator's question alongside the work. https://inflight.co/
- Quality's anchored annotations informed returning from Activity to the canvas. https://usequality.app/homepage
- Filestage's file-based reviews informed prioritising the submitted export as the review target. https://filestage.io/
- Home is opt-in discovery. Uploaded work stays outside the public sample feed by default.
- The Inbox sample illustrates message triage. Live delivery and authentication require service integration.
- Source-code diffs, paid plans and reviewer rankings fall outside the agreed exported-screen scope.
- Use native form, link and filter controls with existing styles. A React primitive library would require replacing the current runtime.
- Figma takes precedence over optional skill suggestions. Preserve base #101010, card #212121, selected #282A2D, action #3D28BA and focus #9B87FF. Reference frame is 1440 × 1024.
- See DESIGN_SKILLS.md for the skills inventory and its limits.

## Implementation and verification
Invented feature: a portable .syw file gives each invited reviewer a separate workspace without requiring an email address. The creator downloads one invitation per reviewer. The recipient opens it from Projects, comments, then downloads feedback for the creator. Returned reviews open as separate snapshots. This is a manual prototype exchange, with a 48 MB file limit.

| Surface | Guidance applied | Browser check |
|---|---|---|
| Account and profile | Forms, labels, keyboard, restraint, native validation | Signup, login and profile rendered at both sizes. Real credentials and SSO are outside this prototype. |
| Projects | Alignment, reuse, viewport checks | Loaded cards and filtered to an empty result at both sizes. |
| Home and Inbox | Hierarchy, copy, scope, navigation | Rendered discovery, Inbox and the contextual reply destination at both sizes. Notifications are sample data. |
| Create | Native controls, state feedback, responsive layout | Uploaded a real PNG, provided the brief and opened the saved workspace at both sizes. |
| Workspace and thread | Existing components, keyboard, motion restraint | Posted text through Activity and verified it appeared on reimport. Physical camera capture was not tested. |
| Invite and return | Scope, keyboard, recovery, file validation | Exported an invitation, imported it, posted a comment, exported feedback and reopened it with text intact at both sizes. |

The mobile Activity panel intercepted the project menu. Moving its top edge below the menu fixed the blocked return path in the repeat browser run. Screen captures were inspected across ten route states. Browser tests used Edge with desktop and narrow viewports. Physical touch, screen-reader use, pixel-by-pixel parity and cross-device camera media still need validation.
