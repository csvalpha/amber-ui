import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

module(
  'Integration | Component | permissions/permissions-table-item',
  function (hooks) {
    setupRenderingTest(hooks);

    hooks.beforeEach(async function () {
      const store = this.owner.lookup('service:store');
      this.user = store.push({
        data: {
          id: '1',
          type: 'user',
          relationships: {
            userPermissions: { data: [{ id: '1', type: 'permission' }] },
            permissions: {
              data: [
                { id: '1', type: 'permission' },
                { id: '2', type: 'permission' },
              ],
            },
          },
        },
        included: [
          {
            id: '1',
            type: 'permission',
            attributes: { name: 'article.read' },
          },
          {
            id: '2',
            type: 'permission',
            attributes: { name: 'article.create' },
          },
          {
            id: '3',
            type: 'permission',
            attributes: { name: 'article.destroy' },
          },
        ],
      });
      await this.user.userPermissions;
      await this.user.permissions;

      this.read = store.peekRecord('permission', '1');
      this.create = store.peekRecord('permission', '2');
      this.destroy = store.peekRecord('permission', '3');
    });

    test('it marks a permission of the user', async function (assert) {
      await render(hbs`<Permissions::PermissionsTableItem
        @permission={{this.read}}
        @modelPermissions={{this.user.userPermissions}}
        @inheritedPermissions={{this.user.permissions}}
      />`);

      assert.dom('.badge').hasClass('bg-success');
    });

    test('it marks an inherited permission', async function (assert) {
      await render(hbs`<Permissions::PermissionsTableItem
        @permission={{this.create}}
        @modelPermissions={{this.user.userPermissions}}
        @inheritedPermissions={{this.user.permissions}}
      />`);

      assert.dom('.badge').hasClass('bg-info');
    });

    test('it marks a missing permission', async function (assert) {
      await render(hbs`<Permissions::PermissionsTableItem
        @permission={{this.destroy}}
        @modelPermissions={{this.user.userPermissions}}
        @inheritedPermissions={{this.user.permissions}}
      />`);

      assert.dom('.badge').hasClass('badge-default');
    });

    test('toggling the checkbox adds and removes the permission', async function (assert) {
      await render(hbs`<Permissions::PermissionsTableItem
        @permission={{this.destroy}}
        @modelPermissions={{this.user.userPermissions}}
        @editable={{true}}
      />`);

      assert.dom('input').isNotChecked();

      await click('input');
      assert.true(this.user.userPermissions.content.includes(this.destroy));

      await click('input');
      assert.false(this.user.userPermissions.content.includes(this.destroy));
    });
  }
);
