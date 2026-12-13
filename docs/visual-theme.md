# Visual theme

The December 10, 2026 direction is John Wick inspired: primarily black, secondary white, generous gold accents, satin surfaces, and restrained gunmetal glare.

The static local background is `app/public/textures/black-tailoring-satin.png`. It was generated using the built-in Imagegen tool and copied into the project. It requires no runtime image service. Dark overlays keep text readable. Surface glare uses static CSS and SVG gradients; there is no animated background.

Palette: near-black #08090b, white #f4f3ee, gold #d9b86a, highlight gold #f4d68b, and muted gray #b6b6b3. Urgency retains separate labeled yellow, orange, and red treatments adapted for dark surfaces. Outcome gray remains separate from urgency.

## Final texture prompt

Use case: photorealistic-natural. Asset type: static website background texture, landscape 1536x1024. Primary request: extreme close-up of luxurious Italian black satin-finish wool and silk tailoring fabric, the material of an impeccably tailored black coat in John Wick. Entire frame is fabric only, no person or garment silhouette. Subtle broad diagonal folds, exceptionally fine dense textile weave visible, near-black shadows with restrained charcoal silver satin highlights. Expensive, tactile, cinematic and understated, black dominant. Not shiny plastic, not leather, no glitter, no objects, no gold in the image, no text, no watermark. Gentle low-key grazing light reveals the weave and soft folds while keeping the majority of image very dark, suitable behind white and gold website UI.

## Validation

Five Playwright browser checks passed, including the keyboard concern journey, accessibility scan, and layouts at 320, 768, 1024, and 1440 pixels. Lint and production build passed. Desktop and phone screenshots were visually inspected.

## December 13 wedge urgency update

Saved urgency 6-10 colors the entire wedge, progressing from burnt orange through dark red with a satin gradient. Selecting a high-urgency wedge keeps that fill and uses the gold outline for selection. Lowering the saved score below 6 restores the usual gunmetal/selected-gold treatment. Score labels remain visible separately from outcome labels and colors.
