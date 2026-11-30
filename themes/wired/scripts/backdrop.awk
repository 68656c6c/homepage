# Writes layouts/partials/wires.html: rows of power poles in perspective,
# from shafts that fill the screen down to a vanishing point. The poles lean,
# the wires hang slack, some have snapped and dangle, and a few run wherever
# someone once needed them. Deterministic: the same script draws the same
# scene. Run from the theme folder:
#   awk -f scripts/backdrop.awk > layouts/partials/wires.html

# each row runs to its own vanishing point, out at the side of the page
function px(r, x, z) { return VXR[r] + F * x / z }
function depth(z) { return z < 5 ? "near" : (z < 20 ? "mid" : "far") }
function f(n) { return sprintf("%.1f", n) }
function rnd(lo, hi) { return lo + rand() * (hi - lo) }

# attachment points on the pole symbol (60x400 units)
function au(i) { return (i == 1 ? 2 : i == 2 ? 16 : i == 3 ? 44 : i == 4 ? 58 : i == 5 ? 10 : 50) }
function av(i) { return (i <= 4 ? 30 : 70) }

# screen position of (u,v) on pole (r,k)'s symbol, after its lean about the foot
function ux(r, k, u, v,    s) { s = S[r, k]; return X[r, k] + (u - 30) * s * C[r, k] - (v - 400) * s * N[r, k] }
function uy(r, k, u, v,    s) { s = S[r, k]; return T[r, k] + 400 * s + (u - 30) * s * N[r, k] + (v - 400) * s * C[r, k] }
function ptx(r, k, i) { return ux(r, k, au(i), av(i)) }
function pty(r, k, i) { return uy(r, k, au(i), av(i)) }

function place(r, k) {
  return sprintf("rotate(%s %s %s) translate(%s %s) scale(%s)", f(A[r, k]), f(X[r, k]), f(T[r, k] + 400 * S[r, k]), f(X[r, k] - 30 * S[r, k]), f(T[r, k]), sprintf("%.3f", S[r, k]))
}

# a pole, plus whatever hangs off it: a transformer can, or a streetlight
# whose glow flickers now and then
function pole(r, k,    d) {
  d = depth(Z[r, k])
  printf "  <use class=\"%s\" href=\"#pole\" transform=\"%s\"/>\n", d, place(r, k)
  if (TX[r, k]) printf "  <use class=\"%s\" href=\"#tx\" transform=\"%s\"/>\n", d, place(r, k)
  if (LAMP[r, k]) {
    printf "  <use class=\"%s\" href=\"#%s\" transform=\"%s\"/>\n", d, LSYM[r, k], place(r, k)
    printf "  <circle class=\"glow\" style=\"animation-delay:-%ss\" cx=\"%s\" cy=\"%s\" r=\"%s\"/>\n", f(LAMP[r, k]), f(ux(r, k, LU[r, k], 166)), f(uy(r, k, LU[r, k], 166)), f(90 * S[r, k])
  }
}

# crows sitting on the wire from point i of pole (r,k) to the next pole
function birds(r, k, i, count,    ax, ay, bx, by, cx, cy, t, x, y, s, w, cs) {
  ax = ptx(r, k, i); ay = pty(r, k, i); bx = ptx(r, k + 1, i); by = pty(r, k + 1, i)
  cx = (ax + bx) / 2; cy = (ay > by ? ay : by) + (40 * (S[r, k] + S[r, k + 1]) + 6) * slack(r, k, i)
  s = (S[r, k] + S[r, k + 1]) / 2
  for (w = 1; w <= count; w++) {
    t = .1 + .8 * (w - .5) / count + rnd(-.05, .05)
    x = (1 - t) ^ 2 * ax + 2 * (1 - t) * t * cx + t ^ 2 * bx
    y = (1 - t) ^ 2 * ay + 2 * (1 - t) * t * cy + t ^ 2 * by
    cs = sprintf("%.3f", s * 1.5)
    printf "  <use class=\"crow\" href=\"#crow\" transform=\"translate(%s %s) scale(%s %s)\"/>\n", f(x), f(y), (rand() < .3 ? "-" cs : cs), cs
  }
}

function path(ax, ay, bx, by, sag, cls) {
  printf "  <path class=\"%s\" pathLength=\"1\" d=\"M%s %s Q %s %s %s %s\"/>\n", cls, f(ax), f(ay), f((ax + bx) / 2), f((ay > by ? ay : by) + sag), f(bx), f(by)
}

# slack from the indices, not from rand(), so a spark drawn later lies
# exactly on its wire
function slack(r, k, i) { return 0.6 + ((r * 7 + k * 3 + i * 5) % 16) / 10 }

function span(r1, k1, i, r2, k2, j, cls) {
  path(ptx(r1, k1, i), pty(r1, k1, i), ptx(r2, k2, j), pty(r2, k2, j), (40 * (S[r1, k1] + S[r2, k2]) + 6) * slack(r1, k1, i), cls)
}

BEGIN {
  srand(16)
  VX = 760; VY = 420; F = 600; H = 5; CAM = 1.6

  # rows: world x offset, then distances from the viewer; 16 poles in all
  # rows: pole count, world x offset, first distance, and how far apart the
  # rest fall; each pole then wanders off its line a little. 16 poles in all.
  # The rows run off to vanishing points in the side margins, left and
  # right, so the poles stand where the page is empty and the wires
  # between the rows cross behind the content.
  nrow = 3
  n[1] = 7; VXR[1] = 210;  rx[1] = -1.4; z0lo[1] = 1.1; z0hi[1] = 2.2; glo[1] = 1.3; ghi[1] = 2.6
  n[2] = 6; VXR[2] = 1390; rx[2] = 1.4;  z0lo[2] = 1.5; z0hi[2] = 3.2; glo[2] = 1.3; ghi[2] = 2.6
  n[3] = 3; VXR[3] = 1330; rx[3] = -1.2; z0lo[3] = 6;   z0hi[3] = 10;  glo[3] = 1.5; ghi[3] = 2.4

  for (r = 1; r <= nrow; r++) {
    d = rnd(z0lo[r], z0hi[r])
    for (k = 1; k <= n[r]; k++) {
      if (k > 1) d *= rnd(glo[r], ghi[r])
      # heights differ by up to double, poles stray well off their line
      hf = rnd(.7, 1.4)
      Z[r, k] = d; S[r, k] = F * H * hf / d / 400; X[r, k] = px(r, rx[r] + rnd(-1.3, 1.3), d); T[r, k] = VY - F * (H * hf - CAM) / d
      # all lean, one in four badly
      A[r, k] = (rand() < .25) ? rnd(-20, 20) : rnd(-9, 9)
      C[r, k] = cos(A[r, k] * 3.14159265 / 180); N[r, k] = sin(A[r, k] * 3.14159265 / 180)
    }
  }

  # fixtures land wherever: transformer cans on about a quarter of the poles,
  # streetlights on about a third of the ones far enough to see, leaning out
  # either way, each lamp starting at its own point in the flicker cycle
  for (r = 1; r <= nrow; r++)
    for (k = 1; k <= n[r]; k++) {
      if (rand() < .25) TX[r, k] = 1
      if (Z[r, k] > 2.5 && Z[r, k] < 40 && rand() < .35) {
        LAMP[r, k] = rnd(.1, 16)
        if (rand() < .5) { LU[r, k] = 84; LSYM[r, k] = "lamp" } else { LU[r, k] = -24; LSYM[r, k] = "lampL" }
      }
    }

  print "<svg class=\"backdrop\" viewBox=\"0 0 1600 1000\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\" focusable=\"false\">"
  print "  <defs>"
  print "    <symbol id=\"pole\" viewBox=\"0 0 60 400\" width=\"60\" height=\"400\" overflow=\"visible\">"
  print "      <rect x=\"27\" y=\"0\" width=\"6\" height=\"400\"/>"
  print "      <rect x=\"0\" y=\"28\" width=\"60\" height=\"5\"/><rect x=\"8\" y=\"68\" width=\"44\" height=\"4\"/>"
  print "      <rect x=\"1\" y=\"20\" width=\"3\" height=\"9\"/><rect x=\"15\" y=\"20\" width=\"3\" height=\"9\"/><rect x=\"42\" y=\"20\" width=\"3\" height=\"9\"/><rect x=\"56\" y=\"20\" width=\"3\" height=\"9\"/>"
  print "      <rect x=\"9\" y=\"61\" width=\"3\" height=\"8\"/><rect x=\"48\" y=\"61\" width=\"3\" height=\"8\"/>"
  print "      <rect x=\"22\" y=\"110\" width=\"16\" height=\"22\"/>"
  print "      <path d=\"M6 33 L27 58 M54 33 L33 58\" stroke-width=\"2\" fill=\"none\"/>"
  print "    </symbol>"
  print "    <symbol id=\"tx\" viewBox=\"0 0 60 400\" width=\"60\" height=\"400\" overflow=\"visible\">"
  print "      <rect x=\"33\" y=\"86\" width=\"20\" height=\"32\" rx=\"5\"/><rect x=\"35\" y=\"81\" width=\"16\" height=\"6\"/><rect x=\"37\" y=\"76\" width=\"3\" height=\"6\"/><rect x=\"46\" y=\"76\" width=\"3\" height=\"6\"/>"
  print "    </symbol>"
  print "    <symbol id=\"lamp\" viewBox=\"0 0 60 400\" width=\"60\" height=\"400\" overflow=\"visible\">"
  print "      <path d=\"M33 150 Q 62 136 84 160\" stroke-width=\"3\" fill=\"none\"/><path d=\"M74 159 h20 l-4 7 h-12 z\"/>"
  print "    </symbol>"
  print "    <symbol id=\"lampL\" viewBox=\"0 0 60 400\" width=\"60\" height=\"400\" overflow=\"visible\">"
  print "      <path d=\"M27 150 Q -2 136 -24 160\" stroke-width=\"3\" fill=\"none\"/><path d=\"M-34 159 h20 l-4 7 h-12 z\"/>"
  print "    </symbol>"
  print "    <symbol id=\"crow\" width=\"1\" height=\"1\" overflow=\"visible\">"
  print "      <path d=\"M-7.6 3.6 L-5.4 -1.2 C-6.2 -5.2 -4.4 -9.2 -1.4 -11.2 C-0.2 -14 3 -15.4 5.4 -14 C6.8 -13.7 8.2 -13 9.6 -12.1 C8.4 -11.5 7.2 -11.2 6.2 -11.1 L6 -10.1 L5.3 -9.5 L5.8 -8.6 C5.7 -5.9 4.9 -3.6 3 -2.2 C1.5 -1.4 -1.5 -1.2 -3.4 -1.4 Z\"/><path d=\"M0 -1.4 V0.5 M2.1 -1.8 V0.5 M-.8 .5 H1 M1.4 .5 H3.1\" stroke-width=\".9\" fill=\"none\"/>"
  print "    </symbol>"
  print "    <radialGradient id=\"lampglow\"><stop offset=\"0\" stop-color=\"#f3c4cf\" stop-opacity=\".55\"/><stop offset=\".25\" stop-color=\"#d2738a\" stop-opacity=\".2\"/><stop offset=\"1\" stop-color=\"#d2738a\" stop-opacity=\"0\"/></radialGradient>"
  print "  </defs>"

  # farthest first, so nearer poles and wires paint over them
  for (r = nrow; r >= 1; r--) {
    for (k = n[r]; k >= 1; k--) pole(r, k)
    pts = (r == 3 ? 4 : 6)
    for (k = n[r] - 1; k >= 1; k--)
      for (i = 1; i <= pts; i++) span(r, k, i, r, k + 1, i, depth(Z[r, k + 1]))
  }

  # across the road and over to the far row
  span(1, 4, 4, 2, 3, 1, "mid"); span(1, 4, 3, 2, 3, 2, "mid")
  span(1, 5, 4, 2, 4, 1, "mid"); span(1, 6, 4, 2, 5, 1, "far")
  span(2, 3, 4, 3, 1, 1, "mid"); span(2, 3, 3, 3, 1, 2, "mid")
  span(2, 5, 4, 3, 2, 1, "far")

  # 16 crows, the darkest things in the scene
  birds(2, 3, 2, 5); birds(1, 4, 1, 4); birds(1, 3, 5, 3); birds(2, 2, 6, 4)

  # 16 more, strung wherever: skipping poles, crossing the road, doubling back
  for (w = 1; w <= 16; w++) {
    r1 = 1 + int(rand() * 2); k1 = 2 + int(rand() * (n[r1] - 2))
    r2 = 1 + int(rand() * 3); k2 = 1 + int(rand() * n[r2])
    if (r1 == r2 && k1 == k2) k2 = (k2 % n[r2]) + 1
    near = (Z[r1, k1] < Z[r2, k2]) ? Z[r1, k1] : Z[r2, k2]
    path(ptx(r1, k1, 1 + int(rand() * 6)), pty(r1, k1, 1), ptx(r2, k2, 1 + int(rand() * 4)), pty(r2, k2, 1), (40 * (S[r1, k1] + S[r2, k2]) + 6) * rnd(.4, 2.6), depth(near))
  }

  # snapped lines, hanging from one end
  for (w = 1; w <= 6; w++) {
    r = 1 + int(rand() * 2); k = 2 + int(rand() * 3); i = 1 + int(rand() * 6)
    ax = ptx(r, k, i); ay = pty(r, k, i); len = 400 * S[r, k] * rnd(.35, .8)
    printf "  <path class=\"%s\" d=\"M%s %s C %s %s %s %s %s %s\"/>\n", depth(Z[r, k]), f(ax), f(ay), f(ax + rnd(-1, 1) * len * .6), f(ay + len * .2), f(ax + rnd(-1, 1) * len * .3), f(ay + len), f(ax + rnd(-1, 1) * len * .2), f(ay + len * rnd(.8, 1.1))
  }

  # off the edges, to wherever the town is
  path(ptx(1, 3, 1), pty(1, 3, 1), -40, 300, 120, "mid")
  path(ptx(1, 4, 2), pty(1, 4, 2), -60, 380, 90, "mid")
  path(ptx(2, 2, 4), pty(2, 2, 4), 1660, 260, 140, "near")

  # sparks: one run per wire line, nearest span first; 6 + 6 + 4 = 16 runs.
  # wired.js fires them at random, at random speeds, in either direction.
  print "  <g class=\"zaps\">"
  for (r = 1; r <= nrow; r++) {
    pts = (r == 3 ? 4 : 6)
    for (i = 1; i <= pts; i++) {
      print "  <g class=\"run\">"
      for (k = 1; k < n[r]; k++) span(r, k, i, r, k + 1, i, "zap")
      print "  </g>"
    }
  }
  print "  </g>"
  print "</svg>"
}
