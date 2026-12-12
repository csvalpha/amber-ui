import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | page-action', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.setupRouter();
  });

  test('it shows the action once canAccess resolves to true', async function (assert) {
    this.pageAction = {
      link: 'index',
      title: 'Nieuw',
      canAccess: Promise.resolve(true),
    };
    await render(hbs`<PageAction @pageAction={{this.pageAction}} />`);

    assert.dom('button').hasText('Nieuw');
  });

  test('it hides the action when canAccess resolves to false', async function (assert) {
    this.pageAction = {
      link: 'index',
      title: 'Nieuw',
      canAccess: Promise.resolve(false),
    };
    await render(hbs`<PageAction @pageAction={{this.pageAction}} />`);

    assert.dom('button').doesNotExist();
  });

  test('it accepts a plain boolean for canAccess', async function (assert) {
    this.pageAction = { link: 'index', title: 'Nieuw', canAccess: true };
    await render(hbs`<PageAction @pageAction={{this.pageAction}} />`);

    assert.dom('button').hasText('Nieuw');
  });
});
