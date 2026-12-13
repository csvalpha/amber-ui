import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { Response } from 'miragejs';

module('Integration | Component | tools/daily-verse', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  test('it renders the verses', async function (assert) {
    this.server.create('daily-verse', { content: 'In den beginne' });

    await render(hbs`<Tools::DailyVerse />`);

    assert.dom('.card').exists();
    assert.dom('.card-body').includesText('In den beginne');
  });

  test('it hides the card when the verses fail to load', async function (assert) {
    this.server.get('/daily_verses', () => new Response(500));

    await render(hbs`<Tools::DailyVerse />`);

    assert.dom('.card').doesNotExist();
  });
});
