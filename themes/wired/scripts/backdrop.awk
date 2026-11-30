# Writes layouts/partials/wires.html: rows of power poles in perspective,
# from shafts that fill the screen down to a vanishing point, and the wires
# between them. Run from the theme folder:
#   awk -f scripts/backdrop.awk > layouts/partials/wires.html

function px(x, z) { return VX + F * x / z }
function top(z) { return VY - F * (H - CAM) / z }
function sc(z) { return F * H / z / 400 }
function depth(z) { return z < 5 ? "near" : (z < 20 ? "mid" : "far") }
function f(n) { return sprintf("%.1f", n) }

# attachment points on the pole symbol (60x400 units)
function au(i) { return (i == 1 ? 2 : i == 2 ? 16 : i == 3 ? 44 : i == 4 ? 58 : i == 5 ? 10 : 50) }
function av(i) { return (i <= 4 ? 30 : 70) }

function pole(x, z) {
  s = sc(z)
  printf "  <use class=\"%s\" href=\"#pole\" transform=\"translate(%s %s) scale(%s)\"/>\n", depth(z), f(px(x, z) - 30 * s), f(top(z)), sprintf("%.3f", s)
}

# a wire from point i of the pole at (x1,z1) to point j of the pole at (x2,z2)
function wire(x1, z1, i, x2, z2, j, cls,    s1, s2, ax, ay, bx, by, sag) {
  s1 = sc(z1); s2 = sc(z2)
  ax = px(x1, z1) - 30 * s1 + au(i) * s1; ay = top(z1) + av(i) * s1
  bx = px(x2, z2) - 30 * s2 + au(j) * s2; by = top(z2) + av(j) * s2
  sag = 40 * (s1 + s2) + 6
  printf "  <path class=\"%s\" pathLength=\"1\" d=\"M%s %s Q %s %s %s %s\"/>\n", cls, f(ax), f(ay), f((ax + bx) / 2), f((ay > by ? ay : by) + sag), f(bx), f(by)
}

BEGIN {
  VX = 760; VY = 420; F = 600; H = 5; CAM = 1.6

  # rows: world x offset, then distances from the viewer
  nrow = 3
  # 16 poles in all, the favourite number
  rx[1] = -5;  rz[1] = "1.6 3 5.5 10 18 32 60"
  rx[2] = 7;   rz[2] = "2.2 4.5 8 14 26 50"
  rx[3] = 24;  rz[3] = "9 20 45"

  print "<svg class=\"backdrop\" viewBox=\"0 0 1600 1000\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\" focusable=\"false\">"
  print "  <defs>"
  print "    <symbol id=\"pole\" viewBox=\"0 0 60 400\" width=\"60\" height=\"400\" overflow=\"visible\">"
  print "      <rect x=\"27\" y=\"0\" width=\"6\" height=\"400\"/>"
  print "      <rect x=\"0\" y=\"28\" width=\"60\" height=\"5\"/><rect x=\"8\" y=\"68\" width=\"44\" height=\"4\"/>"
  print "      <rect x=\"1\" y=\"20\" width=\"3\" height=\"9\"/><rect x=\"15\" y=\"20\" width=\"3\" height=\"9\"/><rect x=\"42\" y=\"20\" width=\"3\" height=\"9\"/><rect x=\"56\" y=\"20\" width=\"3\" height=\"9\"/>"
  print "      <rect x=\"9\" y=\"61\" width=\"3\" height=\"8\"/><rect x=\"48\" y=\"61\" width=\"3\" height=\"8\"/>"
  print "      <rect x=\"22\" y=\"110\" width=\"16\" height=\"22\"/>"
  print "    </symbol>"
  print "  </defs>"

  # farthest first, so nearer poles and wires paint over them
  for (r = nrow; r >= 1; r--) {
    n[r] = split(rz[r], z, " ")
    for (k = 1; k <= n[r]; k++) Z[r, k] = z[k]
    for (k = n[r]; k >= 1; k--) pole(rx[r], Z[r, k])
    pts = (r == 3 ? 4 : 6)
    for (k = n[r] - 1; k >= 1; k--)
      for (i = 1; i <= pts; i++) wire(rx[r], Z[r, k], i, rx[r], Z[r, k + 1], i, depth(Z[r, k + 1]))
  }

  # across the road, and over to the far row
  wire(rx[1], Z[1, 4], 4, rx[2], Z[2, 3], 1, "mid")
  wire(rx[1], Z[1, 4], 3, rx[2], Z[2, 3], 2, "mid")
  wire(rx[1], Z[1, 5], 4, rx[2], Z[2, 4], 1, "mid")
  wire(rx[1], Z[1, 6], 4, rx[2], Z[2, 5], 1, "far")
  wire(rx[2], Z[2, 3], 4, rx[3], Z[3, 1], 1, "mid")
  wire(rx[2], Z[2, 3], 3, rx[3], Z[3, 1], 2, "mid")
  wire(rx[2], Z[2, 5], 4, rx[3], Z[3, 2], 1, "far")
  wire(rx[1], Z[1, 3], 1, -40, 14, 1, "mid")
  wire(rx[1], Z[1, 4], 1, -60, 26, 2, "mid")
  wire(rx[2], Z[2, 2], 4, 60, 9, 4, "mid")

  # zaps: a spark running down one line of each row, segment by segment.
  # Each segment takes the same time, so the spark slows on screen as it
  # gets farther away, like a real one would.
  print "  <g class=\"zaps\">"
  line[1] = 1; line[2] = 4; line[3] = 1
  start[1] = 0; start[2] = 5.3; start[3] = 10.7
  seg = 0.36
  for (r = 1; r <= nrow; r++)
    for (k = 1; k < n[r]; k++) {
      printf "  <g style=\"animation-delay:%ss\">\n", sprintf("%.2f", start[r] + (k - 1) * seg)
      wire(rx[r], Z[r, k], line[r], rx[r], Z[r, k + 1], line[r], "zap")
      print "  </g>"
    }
  print "  </g>"
  print "</svg>"
}
