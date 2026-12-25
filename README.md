# elBulli 2003–2004 | Independent Archive Reader

An unofficial digital preservation project initiated by Sirenqualia, recovering access to a culinary catalogue originally distributed on CD-ROM. This is a modern, source-available reconstruction of the recipe reader, not a copy of the original Flash application.

## What this repository contains

The reader's own HTML, CSS, JavaScript, tests and documentation. It does **not** contain original recipe text, photographs, menus, video, logos, Flash binaries or other CD-ROM materials. It is not affiliated with or endorsed by elBulli or elBullifoundation.

The original archive contains 264 numbered entries across 2003 and 2004. This reader supports the US English, UK English and Spanish editions, keyword search, year/category filtering, dish photographs and printing. It does not reconstruct the original interactive navigation, analysis modules or video.

## Open locally

1. Extract or clone this code repository.
2. Open `docs/index.html` in a current desktop Chrome or Edge browser (folder selection support is required).
3. Click **Select archive folder**.
4. Select one of the following extracted folders on your own computer:

   - The previously restored `elBulli-restored` directory, containing `recipes.js` and `pics/`.
   - A copy of an original elBulli 2003–2004 CD-ROM directory containing `data/` and `pics/`. If copying from a Mac, show hidden folders using Command–Shift–period before copying.

   Do not select a ZIP file; extract it first. No Python, Flash, Ruffle or server is required. You may also open a hosted copy of the reader and select the same folder.

The original disc layout expected by the importer is:

```text
your-private-copy/
  data/
    us/receptes/826.dat ...
    uk/receptes/826.dat ...
    cs/receptes/826.dat ...
  pics/
    minis/826.jpg ...
    completes/826.jpg ...
    detall/826.jpg ...
```

Keep the original data outside this repository. The reader uses browser File APIs and temporary object URLs. It never executes imported recipes.js, sends the selected files to a server, or stores them in browser persistent storage. Reopen the folder after refreshing or navigating away. Close the archive to release the object URLs. The original files are never modified. A hosted reader should only be used if you trust its source; review the code or use the downloaded offline version for maximum privacy.

## Publish the code on GitHub Pages (only after review and approval)

1. Create a new repository (suggested name: `elbulli-archive-reader`). Keep it private while reviewing, and only make it public if you want to release the code.
2. Upload **only the files from this code-only repository**, including the `docs` directory, `.gitignore`, README and LICENSE. Do not upload your original disc, personal restored ZIP or generated recipe data.
3. In repository settings, open **Pages**. Choose **Deploy from a branch**, select the `main` branch and `/docs`, then save.
4. Wait for the Pages deployment; open the URL GitHub reports. Verify the initial screen contains no recipes or photographs and can load a local folder.
5. Share that public URL only when you are ready. It is a reader, not a downloadable copy of the culinary archive.

Official setup guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

GitHub Pages can make a site public even when its source repository is private. Do not enable Pages before your review. No workflow is included that deploys automatically.

## Code license and content rights

The proposed license for the new reader code and project documentation is MIT (see LICENSE). Review the attribution and license before public release. The license does not extend to any original material from the CD-ROM, including photography, recipe prose, brand marks or original application assets. Those remain subject to their respective rights holders' terms. Owning a disc is not a redistribution license. Seek appropriate permission before publishing or distributing the original catalogue content. The elBulli name is used solely to identify the compatible original archive.

Original source attribution: elBulli 2003–2004 CD-ROM, elBulli / its respective contributors and rights holders. The independent reconstruction originated in a personal digital preservation effort in December 2026.

## Development

No build step or dependencies are required to run the reader. To test the importer:

```sh
node --test tests/archive.test.cjs
```

Use only original synthetic fixtures in public tests. Do not commit real recipe files or photo assets. To check the files staged for a commit, run `git diff --cached --name-only` and inspect the list. The ignore rules are a guardrail, not a guarantee against accidental uploads.

## Limitations

This reader reconstructs recipe access only. Missing local photos display placeholders. Original wording, units and historical food preparation guidance are not independently validated. The code preserves the available recipe data rather than translating or modernizing it. The site is not an official release or archive of the full CD-ROM.

### Verification status

The importer was checked against the recovered personal archive: all three editions returned 264 entries (138 from 2003 and 126 from 2004), and all 792 JPEG files were detected. Five synthetic unit tests passed. Full browser interaction testing could not be completed in the build environment; verify folder selection, filtering, recipe detail and printing in your desktop browser before publishing. If local file-mode restrictions prevent the page from running, you may serve the code locally via `python3 -m http.server 8000 --directory docs` from the repository, then open `http://localhost:8000`.
