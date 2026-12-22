# Fly on the Wall releases

Cloudflare serves public/ from main. Keep root index.html and public/index.html identical for the Cloudflare copy step.

- Open /?dev to compare all builds. /?dev=v1.3 opens Clean Slate.
- In Public list, choose visible versions and a default. Copy the list and commit it to public/release.json on main. The first entry is the shared default. A single entry hides the public selector. Revert that commit to undo publication.
- To add a build, copy the latest build folder under a new version ID, update its title and Dev mode link, and prepend its ID and name to public/builds.json in the same commit. Save a named branch at that commit. Leave release.json unchanged until promotion.
- All build URLs are public. The preview menu provides no write access. GitHub permissions control publishing.
