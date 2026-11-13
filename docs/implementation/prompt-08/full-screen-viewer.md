# Viewer

Opening an image checks the hash, then shows it with `resizeMode="contain"`. Zoom in and zoom out change a scale between 1 and 4. Images larger than 2 MB stay stored and hashed, and the in-memory preview is skipped. Android pinch zoom was not verified on a device. The back path is the Close preview control plus the screen back stack.
