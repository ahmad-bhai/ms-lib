# Magic Heart Library

Loads emoji/UI configuration from `https://magic-scripts-online.vercel.app/heart` through a single Vercel-hosted script.

## Script Tag
```html
<script src="[https://YOUR-PROJECT.vercel.app/magic-heart.global.js](https://YOUR-PROJECT.vercel.app/magic-heart.global.js)"></script>
<script>
  window.MagicHeart.createHeartEngine({
    allowRemoteScripts: false,
    onReady: (info) => console.log("Ready:", info),
  }).load();
</script>
