// ==========================================================================
//  Ponging 'Round — power-up bubbles. They drift around the middle of the
//  field; bounce the puck through one and whoever hit the puck last gets the
//  power right away (no extra buttons!). Every power helps its owner — none
//  of them ever takes anything away from the other player.
// ==========================================================================
export const POWERS = [
  { id: "big", icon: "🌈", name: "Big Paddle", desc: "Your paddle stretches extra wide", color: "#ff8fc4", secs: 10 },
  { id: "slow", icon: "🐌", name: "Slow Drift", desc: "The puck takes its time coming to you", color: "#7cffb0", secs: 10 },
  { id: "buddy", icon: "🤝", name: "Buddy Paddle", desc: "A mini paddle glides along to help", color: "#6ec6ff", secs: 10 },
  { id: "shield", icon: "🛟", name: "Rainbow Net", desc: "Bounces one puck back for you", color: "#b18cff", weight: 0.8 },
  { id: "zoom", icon: "🚀", name: "Zoom Shot", desc: "Your next hit goes whoosh!", color: "#ffb347" },
  { id: "twin", icon: "✌️", name: "Bonus Puck", desc: "An extra puck that can only score for you", color: "#ffd23f", weight: 0.7 },
  { id: "coins", icon: "🪙", name: "Coin Bubble", desc: "3 coins, right into your piggy bank", color: "#ffe680", weight: 0.7 },
];
export const powerById = (id) => POWERS.find((p) => p.id === id);
export const BUBBLE_R = 34, BUBBLE_LIFE = 14, MAX_BUBBLES = 2, POWER_COINS = 3;
export const BOT_POWERS_FROM = 5; // on the gentle levels only you can pop bubbles
export function rollPower() { let x = Math.random() * POWERS.reduce((s, p) => s + (p.weight || 1), 0); for (const p of POWERS) { x -= p.weight || 1; if (x <= 0) return p; } return POWERS[0]; }

const EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
export function drawIcon(g, icon, size) { g.fillStyle = "#fff"; g.font = `${size}px ${EMOJI}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(icon, 0, size * 0.06); }
// a shiny soap bubble with the power's icon inside (drawn around 0,0)
export function drawBubble(g, power, r, t) {
  const wob = 1 + Math.sin(t * 3) * 0.03; g.save(); g.scale(wob, 2 - wob);
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(0.6, power.color + "55"); gr.addColorStop(1, power.color + "cc");
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke();
  drawIcon(g, power.icon, r * 1.05);
  g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(-r * 0.45, -r * 0.55, r * 0.2, r * 0.11, -0.7, 0, Math.PI * 2); g.fill(); g.restore();
}
// the one-time net along a player's edge
export function drawNet(g, y, w, t) {
  const gr = g.createLinearGradient(0, 0, w, 0); ["#ff5d8f", "#ffb347", "#ffd23f", "#7cffb0", "#6ec6ff", "#b18cff"].forEach((c, i) => gr.addColorStop(i / 5, c));
  g.save(); g.globalAlpha = 0.8 + Math.sin(t * 4) * 0.15; g.strokeStyle = gr; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y); g.stroke(); g.restore();
}
