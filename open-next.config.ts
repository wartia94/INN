import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Nessuna cache incrementale: le pagine del catalogo sono statiche e generate in build.
export default defineCloudflareConfig({});
