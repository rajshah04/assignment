# Creators.app design tokens

Figma MCP snapshot of sections 1:1526 and 3:3833. See [frames](figma-frames.md) for text usage. Includes annotation layers, artwork, translucent paints and scaled previews. Solid paints use 8-bit sRGB and optional alpha. Dimensions are CSS pixels.

## Auth states

| Frame | Treatment |
|---|---|
| 1:1527 | White card, radius 24. Field 462 × 56 and button 462 × 48, radius 8. Social buttons 462 × 42, radius 12. |
| 1:1680 and 1:1704 | Muted Continue, white label. Upload error text differs from the icon red. |
| 1:1842 | Dark Continue, 358 × 48. Name fields are 173 × 56. |
| 1:1888 | Purple Continue with photo. |
| 1:2686 | Error border and dark active button. |

## Colors

Use Tailwind utilities such as `bg-primary`, `text-disabled-ink` and `border-error`. Raw colors use the hex digits prefixed by `paint-`.

- `primary` #592eff
- `active` #18171d
- `error` #db332e
- `error-icon` #e5484d
- `error-message` #9c2226
- `disabled` #e5e5e8
- `disabled-ink` #a6a6ad
- `muted` #8a8a94
- `border` #e2e0e6
- `surface` #ffffff
- `social` #fafaf8
- `ink` #353241
- `secondary` #5f5f69
- `placeholder` #6c6c77

### All 277 solid paints

#ffffffcc #ffffff #e2e0e6 #353241 #5f5f69 #6c6c77 #e5e5e8 #a6a6ad #f0eeeb #fafaf8 #4285f4 #34a853 #fbbc05 #ea4335 #000000 #ffffff80 #f1f0ec #18171d #d9d9d9 #808080 #f5f5f5 #bfbfbf #737373 #000100 #1e1e1e #fafafa #8c8c8c #333333 #4d4d4d #b3b3b3 #fbe9b5 #e5484d #9c2226 #8a8a94 #ffffff2b #17171c #00000033 #592eff #d1d1d1 #d0cecb #00000099 #242429 #666673 #ffffffeb #0000008c #e6ecff #3753ca #fce9e9 #9c2227 #0000006b #ffffffb0 #ffffff60 #ffd98cb3 #ffd98c4f #ffd98ca0 #ffffff6e #ffffffad #ffffff5b #ffffff62 #ffd98cbd #ffffffb6 #ffd98c9c #ffffff8a #ffd98ca3 #ffd98c9b #ffffffac #ffffffbb #ffffff6c #ffd98c7d #ffffffa5 #ffd98c7b #ffffffc6 #ffd98ccb #ffd98c46 #ffd98c50 #ffd98c87 #ffffff64 #ffffff65 #ffffff46 #ffffff85 #ffd98ca1 #ffd98cc3 #ffffffbd #ffffff8e #ffd98c8b #ffffff9a #ffd98c55 #ffffff50 #ffffffbe #ffffff45 #ffd98c92 #ffd98cae #ffffff83 #ffffff93 #ffd98c63 #ffd98c76 #ffd98c65 #ffd98c94 #ffffffae #ffd98cab #ffd98cc8 #ffffff57 #ffd98c83 #ffffff94 #ffffffb5 #ffffff5f #ffd98cb4 #ffffffc0 #ffd98cc2 #ffffff67 #ffffffaf #ffd98caf #ffffffc1 #ffffffbf #ffffff68 #ffffff72 #ffffff51 #ffffff4b #ffffff5e #ffd98cb6 #ffffff40 #ffd98c91 #ffffff4d #ffd98c54 #ffd98c88 #ffd98cc5 #ffd98c85 #ffd98c7c #ffffff82 #ffffffb3 #ffffffa6 #ffffff9c #ffd98ca9 #ffffffb7 #ffffff66 #ffffff69 #ffffff43 #ffffff73 #ffd98cca #ffffffc5 #ffd98ca4 #ffd98cba #ffd98c42 #ffffff5c #ffd98c6d #ffd98c74 #592eff24 #fcf2e0 #8a5b0a #ffffff8d #ffffff53 #ffd98c80 #ffd98ca7 #ffffffa0 #ffffff61 #ffd98c89 #ffd98ccc #ffffff84 #ffd98cbf #ffd98c78 #ffffff49 #ffd98c97 #ffd98c98 #ffd98c68 #ffd98cad #ffd98c6f #ffd98c5f #ffffff59 #ffffff44 #ffffff56 #ffd98c67 #ffffff92 #ffd98c48 #ffd98c96 #ffffff7d #ffd98cb7 #ffffff88 #ffd98c73 #ffffff4f #ffffff4a #ffd98c49 #ffd98c43 #ffffff79 #ffffffc3 #ffffff48 #ffd98c5b #ffffff54 #ffd98c58 #ffd98c62 #ffffffa4 #ffd98c6c #ffd98c75 #ffffff71 #ffffff90 #ffffffa3 #ffffff76 #ffffffca #ffffffb2 #ffd98c47 #ffd98c4a #ffffffba #ffffff87 #ffffff6f #ffd98c59 #ffffff7e #ffffffc4 #ffd98c5a #ffd98cc4 #ffffff6a #ffffffb8 #ffd98c4e #ffd98c4b #ffd98c6b #ffd98ca8 #ffffff8f #ffffff7c #ffd98c8e #ffffff97 #ffd98c4d #ffd98c5d #ffd98cb2 #ffffff14 #ffffff29 #ff6666 #ff0302 #fefefe #ff004f #00f2ea #ff4d00 #e9281f #00000000 #db332e #73737a #f2f2f5 #2e9260 #f5f6f9 #2b2b2b #ededed #e9e9e9 #e5deeb #613584 #757575 #339933 #929292 #8a8a96 #ffe8cc #7a4d8b #fff4e5 #b06810 #c6ede5 #d0b229 #c8c7d0 #e1d7fd #73c255 #e7defd #2e2d34 #18171d38 #d94848 #1a9e58 #18171d73 #a09fa8 #eafaf0 #ffebeb #be2828 #d8d5cf #e3e0db #e6e3de #f3f2f0 #bebdc4 #060606 #aaa8b4 #9695a0 #ffffff12 #ffffff17 #ffffff1f #eceae7 #12633a

## space (px)

0, 1, 1.0986109972000122, 2, 2.1972219944000244, 2.7465274333953857, 3, 3.2958333492279053, 4, 4.394443988800049, 4.94374942779541, 5, 5.4930548667907715, 6, 6.042360305786133, 6.5916666984558105, 7, 7.140972137451172, 7.690277576446533, 8, 8.239583015441895, 8.788887977600098, 9, 9.88749885559082, 10, 10.986109733581543, 11, 12, 13.183332443237305, 13.732638359069824, 14, 16, 17, 18, 20, 22, 24, 28, 32, 40, 48, 52, 56, 67.56458282470703, 96, 220.82083129882812, 236.20138549804688, 253.22984313964844, 283

## radius (px)

0, 0.8239583373069763, 1.6479166746139526, 2, 3, 3.8451387882232666, 4, 4.394443988800049, 5, 5.4930548667907715, 6, 6.5916666984558105, 7, 7.690277576446533, 8, 8.788887977600098, 9, 9.88749885559082, 10, 11, 12, 13.183333396911621, 14, 15, 16, 18, 20, 24, 26, 29.662498474121094, 36, 100, 548.7562255859375, 999, 1000, 1323.5294189453125, 1406.25

## stroke (px)

0.5493054986000061, 1, 1.5, 1.6479166746139526, 2, 2.6666667461395264, 3, 3.75, 4, 6

Tailwind names use the prefix and pixel value, e.g. `gap-space-12`, `rounded-radius-8`, `border-stroke-1`. Decimal points become underscores.

## Effects

- blur-1 `4px`
- shadow-2 `0px 4px 12px 0px rgba(0, 0, 0, 0.07999999821186066)`
- blur-3 `0px`
- blur-4 `18.600000381469727px`
- shadow-5 `0px 4px 16px 0px rgba(0, 0, 0, 0.05999999865889549)`
- shadow-6 `0px 12px 40px 0px rgba(0, 0, 0, 0.25)`
- shadow-7 `0px 1px 3px 0px rgba(0, 0, 0, 0.15000000596046448)`
- shadow-8 `0px 8px 24px 0px rgba(0, 0, 0, 0.07999999821186066)`
- shadow-9 `0px 3.2958333492279053px 8.788887977600098px 0px rgba(0, 0, 0, 0.18000000715255737)`
- shadow-10 `0px 0px 0px 2000px rgba(0, 0, 0, 0.30000001192092896)`
- shadow-11 `0px 8px 24px 0px rgba(0, 0, 0, 0.14000000059604645)`
- shadow-12 `-8px 0px 32px 0px rgba(0, 0, 0, 0.1599999964237213)`
- shadow-13 `0px 8px 24px 0px rgba(0, 0, 0, 0.25)`
- shadow-14 `0px 8px 24px 0px rgba(0, 0, 0, 0.20000000298023224)`
- shadow-15 `0px 8px 24px 0px rgba(0, 0, 0, 0.1599999964237213)` (hidden)
- shadow-16 `0px 12px 32px 0px rgba(0, 0, 0, 0.18000000715255737)`
- shadow-17 `0px 8px 24px 0px rgba(0, 0, 0, 0.1599999964237213)`
- gradient-1 `linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.6000000238418579) 100%)` Figma transform `[[0,1,0],[1,0,0]]`
- gradient-2 `linear-gradient(135deg, rgba(89, 46, 255, 1) 0%, rgba(31, 25, 47, 1) 71.42857142857143%)` Figma transform `[[0.699999988079071,0.699999988079071,0],[-0.699999988079071,0.699999988079071,0.30000001192092896]]`

Gradient 2 assumes a square box. Use the original transform for other aspect ratios.

## Typography

Use `font-geist text-type-1` for the first style. Each type utility sets size, weight, leading and tracking. Pair with the named family. Auto leading maps to normal. Percentage tracking is converted to em. Fonts are self-hosted via Fontsource Variable.

| ID | Family | Weight | Size | Leading | Tracking |
|---|---|---|---|---|---|
| 1 | Geist | 600 | 20px | 28px | 0em |
| 2 | Geist | 400 | 16px | 24px | 0em |
| 3 | Geist | 600 | 16px | 24px | 0em |
| 4 | Geist | 500 | 18px | 28px | 0em |
| 5 | Inter | 400 | 12px | normal | 0em |
| 6 | Inter | 700 | 28px | normal | 0em |
| 7 | Inter | 400 | 14px | normal | 0em |
| 8 | Inter | 700 | 14px | normal | 0em |
| 9 | Inter | 500 | 13px | normal | 0em |
| 10 | Inter | 400 | 16px | 24px | 0em |
| 11 | Inter | 500 | 16px | 24px | 0em |
| 12 | Inter | 400 | 12px | normal | 0.1em |
| 13 | Inter | 700 | 48px | normal | 0em |
| 14 | Inter | 400 | 18px | normal | 0em |
| 15 | Geist | 400 | 12px | 16px | 0em |
| 16 | Inter | 700 | 44px | 44px | -0.05em |
| 17 | Inter | 700 | 22px | normal | 0em |
| 18 | Inter | 400 | 13px | normal | 0em |
| 19 | Inter | 500 | 14px | normal | 0em |
| 20 | Inter | 500 | 20px | normal | 0em |
| 21 | Inter | 700 | 30px | normal | 0em |
| 22 | Inter | 400 | 15px | normal | 0em |
| 23 | Geist | 600 | 8.788887977600098px | normal | 0em |
| 24 | Geist | 600 | 8.788887977600098px | 13.183332443237305px | 0em |
| 25 | Geist | 600 | 12.084720611572266px | normal | 0em |
| 26 | Geist | 400 | 7.690277576446533px | normal | 0em |
| 27 | Geist | 600 | 7.140972137451172px | normal | 0em |
| 28 | Geist | 600 | 9.88749885559082px | normal | 0em |
| 29 | Geist | 500 | 5.4930548667907715px | normal | 0em |
| 30 | Geist | 600 | 7.690277576446533px | normal | 0em |
| 31 | Geist | 600 | 8.239583015441895px | normal | 0em |
| 32 | Geist | 400 | 7.140972137451172px | normal | 0em |
| 33 | Geist | 600 | 13.183333396911621px | normal | 0em |
| 34 | Geist | 500 | 8.788887977600098px | normal | 0em |
| 35 | Geist | 600 | 6.5916666984558105px | normal | 0em |
| 36 | Geist | 600 | 6.042360305786133px | normal | 0em |
| 37 | Geist | 500 | 7.690277576446533px | normal | 0em |
| 38 | Geist | 600 | 10.986109733581543px | normal | 0em |
| 39 | Inter | 700 | 20px | normal | 0em |
| 40 | Inter | 400 | 11px | normal | 0em |
| 41 | Geist | 400 | 18px | normal | 0em |
| 42 | Figtree | 400 | 18px | normal | 0em |
| 43 | DM Sans | 400 | 18px | normal | 0em |
| 44 | Urbanist | 400 | 18px | normal | 0em |
| 45 | Inter | 500 | 16px | normal | 0em |
| 46 | Inter | 400 | 16px | normal | 0em |
| 47 | Inter | 500 | 16px | 18.850000381469727px | 0em |
| 48 | Inter | 500 | 14px | 18.850000381469727px | 0em |
| 49 | Geist | 700 | 32px | normal | 0em |
| 50 | Manrope | 600 | 12px | normal | 0.01em |
| 51 | Manrope | 500 | 13px | normal | 0em |
| 52 | Manrope | 600 | 14px | normal | 0em |
| 53 | Manrope | 400 | 11px | normal | 0em |
| 54 | Geist | 600 | 24px | normal | 0em |
| 55 | Geist | 400 | 14px | normal | 0em |
| 56 | Geist | 600 | 14px | normal | 0em |
| 57 | Geist | 400 | 15px | 139.9999976158142% | 0em |
| 58 | Geist | 600 | 18px | 139.9999976158142% | 0em |
| 59 | Geist | 500 | 16px | 139.9999976158142% | 0em |
| 60 | Geist | 400 | 16px | 139.9999976158142% | 0em |
| 61 | Geist | 500 | 14px | normal | 0em |
| 62 | Geist | 600 | 11px | normal | 0.6000000238418579px |
| 63 | Geist | 600 | 11px | normal | 0em |
| 64 | Geist | 400 | 12px | normal | 0em |
| 65 | Geist | 600 | 15px | normal | 0em |
| 66 | Geist | 500 | 11px | normal | 0em |
| 67 | Geist | 400 | 13px | normal | 0em |
| 68 | Geist | 500 | 13px | normal | 0em |
| 69 | Geist | 400 | 13px | 19px | 0em |
| 70 | Geist | 600 | 13px | normal | 0em |
| 71 | Geist | 600 | 10px | normal | 0.5px |
| 72 | Geist | 600 | 18px | normal | 0em |
| 73 | Geist | 500 | 12px | normal | 0em |
| 74 | Geist | 700 | 16px | normal | 0em |
| 75 | Geist | 400 | 11px | normal | 0em |
| 76 | Geist | 600 | 20px | normal | 0em |
| 77 | Geist | 600 | 19px | normal | 0em |
| 78 | Geist | 400 | 16px | normal | 0em |
| 79 | Geist | 400 | 12px | 17px | 0em |
| 80 | Geist | 600 | 12px | normal | 0em |
| 81 | Geist | 400 | 14px | 21px | 0em |
| 82 | Geist | 700 | 13px | normal | 0em |
| 83 | Geist | 400 | 15px | normal | 0em |
| 84 | Geist | 600 | 11px | normal | 0.4000000059604645px |
| 85 | Geist | 600 | 16px | normal | 0em |
| 86 | Geist | 400 | 13px | 18px | 0em |
| 87 | Geist | 500 | 16px | normal | 0em |
| 88 | Geist | 400 | 12px | 18px | 0em |
| 89 | Geist | 600 | 10px | normal | 0em |
| 90 | Geist | 500 | 10px | normal | 0em |
| 91 | Geist | 600 | 28px | normal | 0em |
| 92 | Geist | 600 | 12px | normal | 2px |
| 93 | Geist | 600 | 38px | 46px | 0em |
| 94 | Geist | 400 | 16px | 25px | 0em |
| 95 | Geist | 600 | 9px | normal | 0em |
| 96 | Geist | 600 | 12px | normal | 1.600000023841858px |
| 97 | Geist | 600 | 17px | normal | 0em |
| 98 | Geist | 300 | 23px | 139.9999976158142% | 0em |

## Named controls and groups

Use `w-control-1 h-control-1` for the first pair.

| ID | Figma layer | Width | Height |
|---|---|---|---|
| 1 | Textfield | 462 | 56 |
| 2 | Button | 462 | 48 |
| 3 | Social Button — Google | 462 | 42 |
| 4 | Social Button — Apple | 462 | 42 |
| 5 | Field Group | 462 | 88 |
| 6 | Field Row — Name | 358 | 78 |
| 7 | Field — First Name | 173 | 78 |
| 8 | Textfield | 173 | 56 |
| 9 | Field — Last Name | 173 | 78 |
| 10 | Field — Username | 358 | 78 |
| 11 | Textfield | 358 | 56 |
| 12 | Button | 358 | 48 |
| 13 | Sign In button placeholder | 145 | 33 |
| 14 | CTA Row | 264 | 43 |
| 15 | Primary button placeholder | 126 | 41 |
| 16 | Secondary button placeholder | 126 | 43 |
| 17 | Button | 206 | 48 |
| 18 | Button | 45.36666488647461 | 27.183332443237305 |
| 19 | Column 1 · Profile (Hero, CTA, Highlights) | 210.93333435058594 | 341.6680603027344 |
| 20 | Button | 90.63542175292969 | 27.183332443237305 |
| 21 | Button | 141.72084045410156 | 27.183332443237305 |
| 22 | Button | 278 | 64 |
| 23 | Button | 217 | 64 |
| 24 | Field Group | 462 | 111 |
| 25 | Field — Username | 358 | 128 |
| 26 | Button / Manage availability | 255 | 42 |
| 27 | Button / Decline | 78 | 35 |
| 28 | Button / Accept | 73 | 33 |
| 29 | Button / More | 34 | 34 |
| 30 | Button / Details | 74 | 35 |
| 31 | Button / Opens at | 300 | 33 |
| 32 | Button / Schedule a brand call | 205 | 40 |
| 33 | Button / Accept | 95 | 33 |
| 34 | Button / Copy | 63 | 35 |
| 35 | Button / Open | 84 | 33 |
| 36 | Button / Decline | 89 | 42 |
| 37 | Button / Accept | 84 | 40 |
| 38 | Message field | 504 | 137 |
| 39 | Button / Cancel | 85 | 42 |
| 40 | Button / Decline request | 142 | 40 |
| 41 | Button / Join | 78 | 33 |
| 42 | Button / Join call | 300 | 33 |
| 43 | Button / Join | 107 | 33 |
| 44 | Button / Remind me in 5 min | 160 | 35 |
| 45 | Button / Open lobby | 158 | 33 |
| 46 | Button / Dismiss | 160 | 35 |
| 47 | Button / Join now | 158 | 33 |
| 48 | Button / Save availability | 146 | 40 |
| 49 | Button / Add unavailable days | 318 | 35 |
| 50 | Select | 77 | 31 |
| 51 | Select | 91 | 31 |
| 52 | Select | 127 | 31 |
| 53 | Button / Cancel | 74 | 35 |
| 54 | Button / Copy to 4 days | 121 | 33 |
| 55 | Select | 92 | 34 |
| 56 | Select | 92 | 33 |
| 57 | CTAs | 185 | 48 |
| 58 | Button / Set up bookings | 185 | 48 |
| 59 | Button / Decline | 112 | 35 |
| 60 | Button / Accept | 110 | 33 |
| 61 | Button / Set up availability | 164 | 33 |
| 62 | Button / Copy to Saturday | 136 | 33 |
| 63 | Button / Save availability | 92 | 40 |
| 64 | Button / Discard | 192 | 42 |
| 65 | Button / Save and leave | 190 | 40 |
| 66 | Button / Save availability | 190 | 40 |
| 67 | field | 504 | 40 |
| 68 | Button / Add unavailable days | 178 | 40 |

