# Body models

`free-anatomy@1.json` is the free 3D body (BodyParts3D / Z-Anatomy, CC BY-SA 4.0, credited in the app).
The Deploy database workflow uploads it to the public `body-models` Supabase bucket, and the app
downloads it once and keeps it on the phone. The name matches `modelFileName()` in `src/models.ts`.

To ship a new body, add a file with a new version (for example `free-anatomy@2.json`), bump the
version in `src/models.ts`, and the Deploy database workflow uploads it. Never change a published file in place,
because phones and CDNs cache it forever.
