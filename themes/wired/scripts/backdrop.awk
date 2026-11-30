# Writes layouts/partials/wires.html: rows of power poles in perspective,
# from shafts that fill the screen down to a vanishing point. The poles lean,
# the wires hang slack, some have snapped and dangle, and a few run wherever
# someone once needed them. Deterministic: the same script draws the same
# scene. Run from the theme folder:
#   awk -f scripts/backdrop.awk > layouts/partials/wires.html

function px(x, z) { return VX + F * x / z }
function top(z) { return VY - F * (H - CAM) / z }
function sc(z) { return F * H / z / 400 }
function depth(z) { return z < 5 ? "near" : (z < 20 ? "mid" : "far") }
function f(n) { return sprintf("%.1f", n) }
function rnd(lo, hi) { return lo + rand() * (hi - lo) }

# attachment points on the pole symbol (60x400 units)
function au(i) { return (i == 1 ? 2 : i == 2 ? 16 : i == 3 ? 44 : i == 4 ? 58 : i == 5 ? 10 : 50) }
function av(i) { return (i <= 4 ? 30 : 70) }

# screen position of point i on pole (r,k), after its lean about the foot
function ptx(r, k, i,    s, dx, dy) {
  s = S[r, k]; dx = (au(i) - 30) * s; dy = (av(i) - 400) * s
  return X[r, k] + dx * C[r, k] - dy * N[r, k]
}
function pty(r, k, i,    s, dx, dy) {
  s = S[r, k]; dx = (au(i) - 30) * s; dy = (av(i) - 400) * s
  return T[r, k] + 400 * s + dx * N[r, k] + dy * C[r, k]
}

function pole(r, k) {
  printf "  <use class=\"%s\" href=\"#pole\" transform=\"rotate(%s %s %s) translate(%s %s) scale(%s)\"/>\n", depth(Z[r, k]), f(A[r, k]), f(X[r, k]), f(T[r, k] + 400 * S[r, k]), f(X[r, k] - 30 * S[r, k]), f(T[r, k]), sprintf("%.3f", S[r, k])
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
  nrow = 3
  rx[1] = -5;  rz[1] = "1.6 3 5.5 10 18 32 60"
  rx[2] = 7;   rz[2] = "2.2 4.5 8 14 26 50"
  rx[3] = 24;  rz[3] = "9 20 45"

  for (r = 1; r <= nrow; r++) {
    n[r] = split(rz[r], z, " ")
    for (k = 1; k <= n[r]; k++) {
      Z[r, k] = z[k]; S[r, k] = sc(z[k]); X[r, k] = px(rx[r], z[k]); T[r, k] = top(z[k])
      # most lean a little, every fifth one badly
      A[r, k] = ((r * 6 + k) % 5 == 0) ? rnd(-16, 16) : rnd(-6, 6)
      C[r, k] = cos(A[r, k] * 3.14159265 / 180); N[r, k] = sin(A[r, k] * 3.14159265 / 180)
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

  # sparks: one runs down a line of each row, pole to pole. Every span takes
  # the same time, so on screen a spark slows as it gets farther away.
  print "  <g class=\"zaps\">"
  line[1] = 1; line[2] = 4; line[3] = 1
  start[1] = 0; start[2] = 5.3; start[3] = 10.7
  seg = 0.36
  for (r = 1; r <= nrow; r++)
    for (k = 1; k < n[r]; k++) {
      printf "  <g style=\"animation-delay:%ss\">\n", sprintf("%.2f", start[r] + (k - 1) * seg)
      span(r, k, line[r], r, k + 1, line[r], "zap")
      print "  </g>"
    }
  print "  </g>"
  print "</svg>"
}
