const detailRoot = document.querySelector("#detail-content");
const destinationId = new URLSearchParams(window.location.search).get("id");
const destination = getDestination(destinationId);

function listItems(items) {
  return items.map((item) => `<li>${item}</li>`).join("");
}

function renderNotFound() {
  document.title = "攻略未找到 · 山河志";
  detailRoot.innerHTML = `
    <section class="not-found">
      <div>
        <span>404</span>
        <h1>这条山路暂时没有攻略</h1>
        <p>链接可能已经变化，返回目的地列表重新选择一处想去的地方。</p>
        <a class="button primary" href="index.html#destinations">返回全部目的地</a>
      </div>
    </section>
  `;
}

function renderDetail() {
  const isFavorite = getFavorites().includes(destination.id);
  document.title = `${destination.name}旅行攻略 · 山河志`;
  document.querySelector('meta[name="description"]').content = destination.summary;

  detailRoot.innerHTML = `
    <section class="detail-hero">
      <img class="detail-hero-image" src="${destination.image}" alt="${destination.name}风景" />
      <div class="detail-hero-shade"></div>
      <div class="container detail-hero-content">
        <p class="detail-breadcrumb">中国旅行攻略 / ${destination.province} / ${destination.name}</p>
        <h1>${destination.name}</h1>
        <p class="detail-subtitle">${destination.subtitle}</p>
        <div class="detail-actions">
          <a class="button primary-action" href="#itinerary">查看推荐行程 <span aria-hidden="true">↓</span></a>
          <button class="button ${isFavorite ? "active" : ""}" id="detail-favorite" type="button" aria-pressed="${isFavorite}">${isFavorite ? "♥ 已收藏" : "♡ 收藏攻略"}</button>
        </div>
      </div>
    </section>

    <div class="container quick-facts-wrap">
      <section class="quick-facts" aria-label="行前速览">
        <div class="quick-fact"><span>建议行程</span><strong>${destination.days}</strong></div>
        <div class="quick-fact"><span>推荐季节</span><strong>${destination.seasons.join(" · ")}</strong></div>
        <div class="quick-fact"><span>参考预算</span><strong>${destination.budget}</strong></div>
        <div class="quick-fact"><span>体力强度</span><strong>${destination.effort}</strong></div>
      </section>
    </div>

    <div class="container detail-layout">
      <article>
        <section class="detail-section">
          <p class="section-kicker">WHY GO</p>
          <h2>为什么值得去</h2>
          <p class="detail-intro">${destination.intro}</p>
          <div class="detail-tags">${destination.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
        </section>

        <section class="detail-section" id="itinerary">
          <p class="section-kicker">ITINERARY</p>
          <h2>推荐行程</h2>
          <div class="timeline">
            ${destination.itinerary.map((item) => `
              <div class="timeline-item">
                <div class="timeline-time">${item.time}</div>
                <div><h3>${item.title}</h3><p>${item.text}</p></div>
              </div>
            `).join("")}
          </div>
        </section>

        <section class="detail-section">
          <p class="section-kicker">PRACTICAL GUIDE</p>
          <h2>实用攻略</h2>
          <div class="guide-grid">
            <section class="guide-card"><span class="guide-icon">行</span><h3>交通与抵达</h3><ul>${listItems(destination.transport)}</ul></section>
            <section class="guide-card"><span class="guide-icon">宿</span><h3>住在哪里</h3><p>${destination.stay}</p></section>
            <section class="guide-card"><span class="guide-icon">食</span><h3>当地味道</h3><ul>${listItems(destination.foods)}</ul></section>
            <section class="guide-card"><span class="guide-icon">备</span><h3>行前准备</h3><ul>${listItems(destination.tips)}</ul></section>
          </div>
        </section>

        <section class="detail-section">
          <p class="section-kicker">TRAVEL SMART</p>
          <h2>避坑提醒</h2>
          <div class="warning-box"><h3>留意这些细节</h3><ul>${listItems(destination.warnings)}</ul></div>
        </section>
      </article>

      <aside class="detail-sidebar" aria-label="目的地摘要">
        <div class="sidebar-card">
          <h2>行前速查</h2>
          <ul class="sidebar-list">
            <li><span>目的地</span><strong>${destination.province} · ${destination.city}</strong></li>
            <li><span>交通入口</span><strong>${destination.gateway}</strong></li>
            <li><span>旅行主题</span><strong>${destination.categoryLabel}</strong></li>
            <li><span>建议节奏</span><strong>${destination.days}，体力 ${destination.effort}</strong></li>
          </ul>
          <div class="official-note"><strong>动态信息提醒</strong><br />票价、开放时间、预约规则和景区交通可能调整，请在出发前通过景区官网、官方公众号或当地主管部门再次核验。</div>
        </div>
      </aside>
    </div>
  `;

  const heroImage = detailRoot.querySelector(".detail-hero-image");
  heroImage.addEventListener("error", () => { heroImage.style.display = "none"; }, { once: true });

  document.querySelector("#detail-favorite").addEventListener("click", (event) => {
    const favorites = toggleFavorite(destination.id);
    const active = favorites.includes(destination.id);
    event.currentTarget.classList.toggle("active", active);
    event.currentTarget.setAttribute("aria-pressed", active.toString());
    event.currentTarget.textContent = active ? "♥ 已收藏" : "♡ 收藏攻略";
  });
}

document.querySelector("#year").textContent = new Date().getFullYear();
if (destination) renderDetail(); else renderNotFound();

