# Tasks: design-system

## 1. Token registry

- [ ] 1.1 Define `TokenCategory` enum: color, space, type, radius, shadow
- [ ] 1.2 Define `Token` type: name, value, category
- [ ] 1.3 Implement full token registry (all scales)
- [ ] 1.4 Implement `resolve(name): string | Refusal`

## 2. Color scale

- [ ] 2.1 Define semantic tokens: bg, fg, border, accent, muted
- [ ] 2.2 Each maps to a 50-900 scale
- [ ] 2.3 Light/dark variants via CSS custom properties

## 3. Spacing scale

- [ ] 3.1 xs(4), sm(8), md(16), lg(24), xl(40), 2xl(64)
- [ ] 3.4 All spacing in IR references `space-*` tokens

## 4. Type scale

- [ ] 4.1 xs(12), sm(14), base(16), lg(18), xl(20), 2xl(24), 3xl(30)
- [ ] 4.2 Each with line-height and weight

## 5. Radius + Shadow

- [ ] 5.1 Radius: none(0), sm(4), md(8), lg(12), full(9999)
- [ ] 5.2 Shadow: none, sm, md, lg

## 6. Vue primitives

- [ ] 6.1 Box, Stack, Text, Button, Input, Card
- [ ] 6.2 Each maps to a kernel node kind
- [ ] 6.3 Styled with token values (no hardcoded styles)

## 7. Theme

- [ ] 7.1 CSS custom properties for all tokens
- [ ] 7.2 `data-theme="light|dark"` on root
- [ ] 7.3 Tokens resolve to `var(--token-name)` at emit

## 8. Verification

- [ ] 8.1 Token reference by name, never raw value
- [ ] 8.2 Unknown token returns Refusal
- [ ] 8.3 Spacing scale values correct
- [ ] 8.4 Primitive-to-node mapping exhaustive
- [ ] 8.5 Token resolves to CSS variable (not hex)
