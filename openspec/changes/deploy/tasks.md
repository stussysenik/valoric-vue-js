# Tasks: deploy

## 1. Preview

- [ ] 1.1 Render current IR in preview frame
- [ ] 1.2 Subscribe to ledger events → live-reload
- [ ] 1.3 Preview uses emitter for Vue output

## 2. Static HTML export

- [ ] 2.1 IR → emitter → HTML with inlined CSS/assets
- [ ] 2.2 No external dependencies (fully self-contained)
- [ ] 2.3 Download as .html file

## 3. SFC export

- [ ] 3.1 IR → emitter → valid .vue SFC
- [ ] 3.2 Compiles with @vue/compiler-sfc without errors
- [ ] 3.3 Download as .vue file

## 4. Hosted deploy

- [ ] 4.1 Gate on Team tier (refuse Free/Pro)
- [ ] 4.2 Generate unique URL slug
- [ ] 4.3 Deploy artifact to hosted location
- [ ] 4.4 Return accessible URL

## 5. Verification

- [ ] 5.1 Preview updates on ledger event
- [ ] 5.2 HTML export works offline (no external deps)
- [ ] 5.3 SFC compiles without errors
- [ ] 5.4 Free user blocked from hosted deploy
- [ ] 5.5 Team user gets unique accessible URL
