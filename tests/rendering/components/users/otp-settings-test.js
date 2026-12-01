import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, render } from '@ember/test-helpers';
import Service from '@ember/service';
import hbs from 'htmlbars-inline-precompile';

module('Rendering | Component | users/otp-settings', function (hooks) {
  setupRenderingTest(hooks);

  test('the set up button requests a new OTP secret', async function (assert) {
    const requests = [];
    this.owner.register(
      'service:fetch',
      class extends Service {
        async post(url) {
          requests.push(url);
          return { ok: true, json: async () => ({}) };
        }
      }
    );
    this.model = { id: '7', otpRequired: false };

    await render(hbs`<Users::OtpSettings @model={{this.model}} />`);
    await click('button');

    assert.deepEqual(requests, ['/users/7/generate_otp_secret']);
  });

  test('the deactivate button turns OTP off', async function (assert) {
    const requests = [];
    this.owner.register(
      'service:fetch',
      class extends Service {
        async patch(url) {
          requests.push(url);
          return { ok: true };
        }
      }
    );
    this.owner.register(
      'service:flash-notice',
      class extends Service {
        sendWarning() {}
      }
    );
    this.model = { id: '7', otpRequired: true };

    await render(hbs`<Users::OtpSettings @model={{this.model}} />`);
    await click('button');

    assert.deepEqual(requests, ['/users/7']);
    assert.dom('button').hasText('Instellen');
  });
});
