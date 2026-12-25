const twitter = window as Window & {
  twttr?: { widgets?: { load: (root: HTMLElement) => Promise<unknown> } };
};

document.addEventListener("astro:page-load", () => {
  const quotes = document.querySelectorAll<HTMLQuoteElement>(
    "article blockquote.twitter-tweet",
  );
  if (!quotes.length) return;

  // X は引用を iframe に置き換えるため、テーマ変更時に使う元の要素を残す。
  const tweets = Array.from(quotes, (quote) => {
    const container = document.createElement("div");
    quote.replaceWith(container);
    return { quote, container };
  });

  let currentTheme: string;
  function renderTweets() {
    const theme = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    if (currentTheme === theme) return;
    currentTheme = theme;

    for (const { quote, container } of tweets) {
      quote.dataset.theme = theme;
      const height = container.offsetHeight;
      container.replaceChildren(quote.cloneNode(true));

      const widgets = twitter.twttr?.widgets;
      if (!widgets) continue;

      // 再読み込み中に後続の本文が跳ねないようにする。
      container.style.minHeight = `${height}px`;
      const resetHeight = () => {
        if (currentTheme === theme) container.style.minHeight = "";
      };
      widgets.load(container).then(resetHeight, resetHeight);
    }
  }

  renderTweets();
  if (!twitter.twttr?.widgets) {
    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    document.body.append(script);
  }

  const observer = new MutationObserver(renderTweets);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  document.addEventListener("astro:before-swap", () => observer.disconnect(), {
    once: true,
  });
});
