import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import Service from '@ember/service';
import { helper } from '@ember/component/helper';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | forum/forum-post', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    class AbilitiesStub extends Service {
      can() {
        return true;
      }
    }
    this.owner.register('service:abilities', AbilitiesStub);
    // The real moment-format helper is not what these tests are about
    this.owner.register(
      'helper:moment-format',
      helper(() => '2-1-2026 13:05')
    );
    this.owner.setupRouter();

    this.post = {
      id: '1',
      message: 'first line\nsecond line',
      messageCamofied: 'first line',
      createdAt: new Date(2026, 0, 2, 13, 5),
      updatedAt: new Date(2026, 0, 2, 13, 5),
      author: {
        id: '2',
        fullNameWithNickname: 'Jan Jansen',
        get(key) {
          return key === 'fullNameWithNicknameMd' ? 'Jan Jansen' : undefined;
        },
      },
      thread: {},
    };
  });

  test('the code button toggles the raw markdown', async function (assert) {
    await render(hbs`<Forum::ForumPost @post={{this.post}} />`);
    assert.dom('textarea').doesNotExist();

    await click('[data-icon="code"]');
    assert.dom('textarea').hasValue('first line\nsecond line');

    await click('[data-icon="code"]');
    assert.dom('textarea').doesNotExist();
  });

  test('the quote button passes the quoted message on', async function (assert) {
    this.quotes = [];
    this.addQuote = (quote) => this.quotes.push(quote);
    await render(
      hbs`<Forum::ForumPost @post={{this.post}} @addQuote={{this.addQuote}} />`
    );

    await click('[data-icon="quote-left"]');
    assert.strictEqual(this.quotes.length, 1);
    assert.true(this.quotes[0].startsWith('> ___Jan Jansen schreef op'));
    assert.true(this.quotes[0].endsWith('> first line\n> second line'));
  });
});
