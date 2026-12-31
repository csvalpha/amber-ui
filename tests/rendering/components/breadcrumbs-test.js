import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module('Rendering | Component | breadcrumbs', function (hooks) {
  setupRenderingTest(hooks);

  test('it links every page except the current one', async function (assert) {
    this.routeInfos = [
      {
        name: 'groups.index',
        paramNames: [],
        metadata: { breadcrumb: { title: 'Groepen' } },
      },
      {
        name: 'groups.new',
        paramNames: [],
        metadata: { breadcrumb: { title: 'Nieuw' } },
      },
    ];
    await render(hbs`<Breadcrumbs @routeInfos={{this.routeInfos}} />`);

    assert.dom('.breadcrumb-item').exists({ count: 3 });
    assert.dom('.breadcrumb-item:nth-child(2) a').hasText('Groepen');
    assert.dom('.breadcrumb-item:nth-child(3)').hasText('Nieuw');
    assert.dom('.breadcrumb-item:nth-child(3) a').doesNotExist();
  });

  test('a link holds the models of its route', async function (assert) {
    this.owner.setupRouter();
    const group = {
      name: 'groups.group',
      paramNames: ['id'],
      params: { id: '7' },
      parent: { name: 'groups', paramNames: [], params: {} },
      metadata: { breadcrumb: { title: 'Bestuur' } },
    };
    this.routeInfos = [
      group,
      {
        name: 'groups.group.edit',
        paramNames: [],
        params: {},
        parent: group,
        metadata: { breadcrumb: { title: 'Wijzigen' } },
      },
    ];
    await render(hbs`<Breadcrumbs @routeInfos={{this.routeInfos}} />`);

    assert
      .dom('.breadcrumb-item:nth-child(2) a')
      .hasAttribute('href', '/groups/7');
  });
});
