import showdown from 'showdown';

// Matches `$(youtube-url)` and nothing around it, so text on the same line
// stays. Showdown replaces `$` with `¨D` before it runs `lang` extensions, so
// match both.
export const youtubeRegex =
  /(?:\$|¨D)\([^()\s]*(youtu\.|youtube\.)[^()\s]*?(v\/|e\/|u\/\w+\/|embed\/|v=)([\w-]+)[^()\s]*\)/g;

export function initialize() {
  showdown.extension('youtubeEmbed', () => {
    return [
      {
        type: 'lang',
        regex: youtubeRegex,
        replace(match, host, path, id) {
          return `<div class="js-video widescreen"><iframe src="https://www.youtube.com/embed/${id}" frameborder="0" allowfullscreen></iframe></div>`;
        },
      },
    ];
  });

  // https://github.com/showdownjs/showdown/wiki/Add-default-classes-for-each-HTML-element
  showdown.extension('bootstrapTable', () => {
    return [
      {
        type: 'output',
        regex: new RegExp('<table(.*)>', 'g'),
        replace: '<table class="table" $1>',
      },
    ];
  });
}

export default {
  name: 'register-showdown-extensions',
  initialize,
};
