
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

:root {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #172033;
  background: #f4f6fa;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  --primary: #3659d9;
  --primary-light: #edf1ff;
  --muted: #8790a3;
  --border: #edf0f5;
  --surface: #ffffff;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  background: #f4f6fa;
}

button, input, select, textarea {
  font: inherit;
}

button {
  cursor: pointer;
}

.app-shell {
  width: 100%;
  max-width: 520px;
  min-height: 100vh;
  margin: 0 auto;
  padding-bottom: 100px;
  background: #f8f9fc;
  position: relative;
}

.top-header {
  padding: 22px 22px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand-mark {
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -1px;
  color: #17284b;
}

.main-content {
  padding: 12px 20px 30px;
}

.welcome-block {
  margin: 8px 0 22px;
}

.welcome-block h1 {
  font-size: 27px;
  line-height: 1.2;
  letter-spacing: -1px;
  margin: 0 0 8px;
  font-weight: 800;
}

.welcome-block p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.hero-card {
  padding: 23px;
  border-radius: 25px;
  color: white;
  background: linear-gradient(135deg, #263f9e, #5275ed);
  box-shadow: 0 12px 28px rgba(54, 89, 217, .2);
  margin-bottom: 22px;
}

.hero-card h2 {
  margin: 0 0 8px;
  font-size: 21px;
}

.hero-card p {
  color: rgba(255,255,255,.78);
  font-size: 13px;
  line-height: 1.5;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
  margin: 16px 0 22px;
}

.dashboard-card,
.meal-card,
.form-card,
.balance-card,
.calorie-card,
.plans-summary,
.family-banner {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 21px;
  padding: 18px;
  box-shadow: 0 4px 15px rgba(25, 40, 75, .035);
}

.dashboard-card h3,
.meal-card h3,
.form-card h3 {
  font-size: 15px;
  margin: 10px 0 6px;
}

.dashboard-card p,
.meal-card p {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.dashboard-card strong {
  font-size: 22px;
  display: block;
  margin-top: 10px;
}

.bottom-nav {
  position: fixed;
  z-index: 20;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 520px;
  min-height: 76px;
  padding: 10px 8px calc(10px + env(safe-area-inset-bottom));
  display: flex;
  justify-content: space-around;
  align-items: center;
  background: rgba(255,255,255,.96);
  border-top: 1px solid var(--border);
  backdrop-filter: blur(18px);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 0;
  background: transparent;
  color: #9aa2b2;
  font-size: 10px;
  font-weight: 600;
  min-width: 54px;
  padding: 5px;
}

.nav-item.active {
  color: var(--primary);
}

.calorie-card {
  margin-bottom: 15px;
}

.calorie-card h2 {
  font-size: 17px;
  margin: 0 0 12px;
}

.macro-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 18px;
}

.macro-grid > div {
  padding: 12px 8px;
  text-align: center;
  background: #f5f7fb;
  border-radius: 14px;
}

.macro-grid strong {
  display: block;
  font-size: 16px;
  margin-bottom: 5px;
}

.macro-grid span {
  color: var(--muted);
  font-size: 11px;
}

.meal-card {
  margin-bottom: 12px;
}

.form-card {
  margin: 15px 0;
}

.form-card label {
  display: block;
  margin: 12px 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: #586174;
}

.form-card input,
.form-card select,
.form-card textarea,
input,
select,
textarea {
  width: 100%;
  min-height: 45px;
  padding: 12px 13px;
  border: 1px solid #e4e8f0;
  border-radius: 12px;
  background: #fff;
  color: #172033;
  outline: none;
}

input:focus,
select:focus,
textarea:focus {
  border-color: #7892f2;
  box-shadow: 0 0 0 3px rgba(54,89,217,.08);
}

.form-card button,
button.primary,
.primary-button {
  width: 100%;
  min-height: 47px;
  border: 0;
  border-radius: 14px;
  background: var(--primary);
  color: white;
  font-weight: 700;
  margin-top: 14px;
  padding: 12px 16px;
}

button.secondary {
  background: var(--primary-light);
  color: var(--primary);
  border: 0;
  border-radius: 12px;
  padding: 11px 15px;
  font-weight: 600;
}

.balance-card {
  margin-bottom: 15px;
}

.balance-card strong {
  display: block;
  font-size: 27px;
  margin-top: 8px;
}

.finance-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 15px 0;
}

.finance-actions button {
  min-height: 48px;
  border: 0;
  border-radius: 14px;
  font-weight: 700;
}

.plans-summary {
  margin-bottom: 15px;
}

.plans-summary h2 {
  margin-top: 0;
  font-size: 18px;
}

.family-banner {
  margin-bottom: 15px;
  background: linear-gradient(135deg, #fff5eb, #fff);
}

.section-title {
  font-size: 19px;
  font-weight: 800;
  margin: 22px 0 13px;
  letter-spacing: -.4px;
}

.muted,
.subtitle {
  color: var(--muted);
  font-size: 13px;
}

.empty-state {
  padding: 28px 18px;
  text-align: center;
  color: var(--muted);
  background: white;
  border: 1px dashed #dfe4ed;
  border-radius: 18px;
}

.list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  background: white;
  border-bottom: 1px solid var(--border);
}

.list-item:first-child {
  border-radius: 14px 14px 0 0;
}

.list-item:last-child {
  border-radius: 0 0 14px 14px;
  border-bottom: 0;
}

@media (min-width: 700px) {
  body {
    padding: 25px 0;
  }

  .app-shell {
    border-radius: 28px;
    overflow: hidden;
    min-height: calc(100vh - 50px);
    box-shadow: 0 15px 55px rgba(20, 35, 70, .1);
  }

  .bottom-nav {
    bottom: 25px;
    border-radius: 0 0 28px 28px;
  }
}

