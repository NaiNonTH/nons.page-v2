import lume from "lume/mod.ts";
import date from "lume/plugins/date.ts";
import extract_date from "lume/plugins/extract_date.ts";
import nav from "lume/plugins/nav.ts";
import redirects from "lume/plugins/redirects.ts";
import terser from "lume/plugins/terser.ts";
import google_fonts from "lume/plugins/google_fonts.ts";
import lightningcss from "lume/plugins/lightningcss.ts";
import metas from "lume/plugins/metas.ts";
import inline from "lume/plugins/inline.ts";
import validate_html from "lume/plugins/validate_html.ts";
import feed from "lume/plugins/feed.ts";
import minify_html from "lume/plugins/minify_html.ts";
import filter_pages from "lume/plugins/filter_pages.ts";
import icons from "lume/plugins/icons.ts";

import cacheBusting from "https://cdn.jsdelivr.net/gh/lumeland/experimental-plugins@15362c4/cache_busting/mod.ts";

import anchor from "npm:markdown-it-anchor@9.2.1";
import { figure } from "npm:@mdit/plugin-figure@0.22.2";
import { format, formatISO } from "npm:date-fns@4.1.0";
import { Page } from "lume/core/file.ts";

const lumeOptions = {
  src: "www",
  dest: "nons.page",
  location: new URL("https://nons.page/"),
};

const markdown = {
  plugins: [
    [figure, { focusable: false }],
    [anchor, {
      permalink: anchor.permalink.linkInsideHeader({
        symbol: `
          <span class="visually-hidden">Jump to heading</span>
          <span aria-hidden="true">#</span>
        `,
        class: 'anchor'
      })
    }]
  ],
};

const site = lume(lumeOptions, { markdown });

site.add([".css", ".js", ".png", ".jpg", ".webp", ".svg", ".ico"]);

const PRODUCTION = Deno.env.get('LUME_LIVE_RELOAD') !== 'true';

const now = new Date();

const nowAsTime = now.getTime();
const birthday = new Date("2005-03-21").getTime();

site.data("age", new Date(nowAsTime - birthday).getFullYear() - 1970);
site.data("lastBuilt", nowAsTime);
site.data("copyrightYear", now.getFullYear());

site.use(icons());
site.use(date());
site.use(extract_date());
site.use(nav());
site.use(redirects());
site.use(terser());
site.use(
  google_fonts({
    fonts:
      "https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,100..900;1,100..900&display=swap",
    subsets: ["latin"],
    cssFile: "/fonts.css",
  }),
);
site.use(lightningcss());
site.use(metas());
site.use(inline());
site.use(
  feed({
    output: "/blog/feed.xml",
    query: "blog !index",
    sort: "date=desc",
    info: {
      title: "NaiNonTheN00b1's Blog",
      description:
        "A place where I would write my thoughts, interests, and things that is going on.",
      authorName: "NaiNonTheN00b1",
      authorUrl: "https://nons.page/",
    },
    items: {
      authorName: "NaiNonTheN00b1",
      authorUrl: "https://nons.page/",
    },
  }),
);

if (PRODUCTION)
  site.use(minify_html());

site.use(
  filter_pages({
    fn: (page: Page) => {
      const { tags } = page.data;
      return tags ? !tags.includes("updates") : true;
    },
  }),
);

if (PRODUCTION) {
  site.use(cacheBusting({
    attribute: 'rel="stylesheet"',
    hashLength: 8,
  }));
  site.use(cacheBusting({
    attribute: 'rel="shortcut icon"',
    hashLength: 8,
  }));
  site.use(cacheBusting({
    attribute: "cb",
    hashLength: 8,
  }));
}
site.use(validate_html());

site.preprocess([".html"], async (pages) => {
  for (const page of pages) {
    const { mtime } = await Deno.stat(site.src(page.sourcePath));

    if (mtime) {
      page.data.mtime = {
        hrText: format(mtime, 'PPP'),
        iso: formatISO(mtime)
      };
    }
  }
});

export default site;
