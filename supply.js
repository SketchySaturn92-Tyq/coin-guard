"use strict";
(() => {
  const items = {
    coin: ["铜币 +12", "立即补充投币余额"],
    pack: ["卡包 +1", "本局可拆 5 张卡"],
    turbo: ["推板加速 18 秒", "推板速度提高 55%"],
    twin: ["额外加投 ×10", "接下来 10 次各加投 1 枚"],
    wall: ["城防 +4", "立即修补受损城墙"],
    auto: ["自动投币", "本局自动连续投币"],
    ticket: ["升级票 +1", "首胜奖励，可在票铺使用"]
  };

  let root, pane, data, result, chosen;
  function button(label, fn, style = "") {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = label;
    el.className = style;
    el.onclick = fn;
    return el;
  }
  function draw(title, text, stock = false) {
    pane.innerHTML = "<small></small><h2></h2><p></p>";
    pane.querySelector("small").textContent = "招财防线 · 免费试玩";
    pane.querySelector("h2").textContent = title;
    pane.querySelector("p").textContent = text;
    if (stock) {
      const row = document.createElement("div");
      row.className = "stock";
      for (const label of ["铜币 " + data.coins, "卡包 " + data.packs, "城防 " + data.hp, "升级票 " + data.tickets]) {
        const span = document.createElement("span");
        span.textContent = label;
        row.append(span);
      }
      pane.append(row);
    }
    pane.scrollTop = 0;
  }
  function close() {
    root.remove();
    root = null;
    result = "close";
    document.querySelector("canvas")?.focus();
  }
  function menu() {
    const win = data.options.includes("ticket");
    draw(win ? "首胜加奖" : "守城补给站  ·  " + data.count + "/3",
      win ? "额外领取 1 张升级票。原有首胜奖励已到账。" : "每局最多三项，每项一次。选择后即可领取，留到危急时刻也可以。", true);
    const grid = document.createElement("div");
    grid.className = "grid";
    for (const key of data.options) {
      const [name, detail] = items[key];
      const el = button("", () => confirmChoice(key));
      el.innerHTML = "<strong>" + name + "</strong><small>" + detail + "</small>";
      grid.append(el);
    }
    pane.append(grid, button("返回游戏", close, "back"));
  }
  function confirmChoice(key) {
    chosen = key;
    const [name, detail] = items[key];
    draw(name, detail + "。确认后将消耗一次补给机会。");
    pane.append(button("确认领取", () => {
      draw("正在发放补给", "请稍候…");
      result = chosen;
    }, "action"), button("重新选择", menu, "back"));
  }
  window.guardSupply = {
    open(json) {
      if (root || result) return false;
      data = JSON.parse(json);
      root = document.createElement("div");
      root.id = "guard-rewards";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-label", "守城补给站");
      root.onkeydown = event => {
        event.stopPropagation();
        if (event.key === "Escape" && !result && root.style.visibility !== "hidden") close();
      };
      pane = document.createElement("section");
      pane.tabIndex = -1;
      root.append(pane);
      (document.fullscreenElement || document.body).append(root);
      menu();
      pane.focus();
      return true;
    },
    take(seq) {
      if (seq !== data?.seq || !result) return "";
      const step = result;
      result = "";
      return step;
    },
    receipt(seq, ok, coins, packs, tickets, hp) {
      if (!root || seq !== data.seq) return;
      Object.assign(data, { coins, packs, tickets, hp });
      draw(ok ? "已领取 · " + items[chosen][0] : "未能发放",
        ok ? items[chosen][1] : "请检查存档空间或当前关卡状态。", true);
      pane.append(button("返回游戏", close, "action"));
    }
  };
})();
