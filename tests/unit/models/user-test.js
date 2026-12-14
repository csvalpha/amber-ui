import { module, test } from 'qunit';
import moment from 'moment';
import { run } from '@ember/runloop';
import { setupTest } from 'ember-qunit';

let user;

module('Unit | Model | user', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    user = run(() => this.owner.lookup('service:store').createRecord('user'));
  });

  test('User#fullName when with lastNamePrefix', function (assert) {
    assert.expect(1);
    run(() => {
      user.setProperties({
        firstName: 'Henk',
        lastName: 'Vries',
        lastNamePrefix: 'de',
      });
      assert.strictEqual(user.get('fullName'), 'Henk de Vries');
    });
  });

  test('User#fullName when without lastNamePrefix', function (assert) {
    assert.expect(1);
    run(() => {
      user.setProperties({
        firstName: 'Henk',
        lastName: 'Vries',
        lastNamePrefix: null,
      });
      assert.strictEqual(user.get('fullName'), 'Henk Vries');
    });
  });

  test('User#fullNameWithNickname escapes the name parts', function (assert) {
    user.firstName = 'Henk';
    user.nickname = '<b>HdV</b>';
    user.lastNamePrefix = 'de';
    user.lastName = 'Vries';

    assert.strictEqual(
      user.fullNameWithNickname.toString(),
      'Henk <i>&lt;b&gt;HdV&lt;/b&gt;</i> de Vries'
    );
    assert.strictEqual(
      user.fullNameWithNicknameMd.toString(),
      'Henk *&lt;b&gt;HdV&lt;/b&gt;* de Vries'
    );
  });

  test('User#fullNameWithNickname escapes all HTML characters', function (assert) {
    user.firstName = `<a href="x" title='y'>&\`=</a>`;
    user.nickname = null;
    user.lastNamePrefix = null;
    user.lastName = undefined;

    assert.strictEqual(
      user.fullNameWithNickname.toString(),
      '&lt;a href&#x3D;&quot;x&quot; title&#x3D;&#x27;y&#x27;&gt;&amp;&#x60;&#x3D;&lt;/a&gt; '
    );
  });

  test('User#age', function (assert) {
    assert.expect(4);
    run(() => {
      user.setProperties({ birthday: new Date() });
      assert.strictEqual(user.get('age'), 0);

      user.setProperties({ birthday: moment().subtract(20, 'years').toDate() });
      assert.strictEqual(user.get('age'), 20);

      user.setProperties({
        birthday: moment().subtract(20, 'years').subtract(1, 'day').toDate(),
      });
      assert.strictEqual(user.get('age'), 20);

      user.setProperties({
        birthday: moment().subtract(20, 'years').add(1, 'day').toDate(),
      });
      assert.strictEqual(user.get('age'), 19);
    });
  });

  test('User#upcomingBirthdayAge', function (assert) {
    assert.expect(4);
    run(() => {
      user.setProperties({ birthday: new Date() });
      assert.strictEqual(user.get('upcomingBirthdayAge'), 1);

      user.setProperties({ birthday: moment().subtract(20, 'years').toDate() });
      assert.strictEqual(user.get('upcomingBirthdayAge'), 21);

      user.setProperties({
        birthday: moment().subtract(20, 'years').subtract(1, 'day').toDate(),
      });
      assert.strictEqual(user.get('upcomingBirthdayAge'), 21);

      user.setProperties({
        birthday: moment().subtract(20, 'years').add(1, 'day').toDate(),
      });
      assert.strictEqual(user.get('upcomingBirthdayAge'), 20);
    });
  });

  test('User#hasBirthdayToday when user has birthday', function (assert) {
    assert.expect(4);
    run(() => {
      user.setProperties({ birthday: new Date() });
      assert.ok(user.get('hasBirthdayToday'));

      user.setProperties({ birthday: moment().subtract(20, 'years').toDate() });
      assert.ok(user.get('hasBirthdayToday'));

      user.setProperties({ birthday: moment().hour(12).minute(30).toDate() });
      assert.ok(user.get('hasBirthdayToday'));

      user.setProperties({
        birthday: moment().hour(0).minute(0).second(0).toDate(),
      });
      assert.ok(user.get('hasBirthdayToday'));
    });
  });

  test('User#hasBirthdayToday when user does not have birthday', function (assert) {
    assert.expect(2);
    run(() => {
      user.setProperties({ birthday: moment().add(1, 'day').toDate() });
      assert.notOk(user.get('hasBirthdayToday'));

      user.setProperties({ birthday: moment().add(5, 'months').toDate() });
      assert.notOk(user.get('hasBirthdayToday'));
    });
  });

  test('User#photos (tagged photos) are not changed by photo uploaders', async function (assert) {
    const store = this.owner.lookup('service:store');
    store.push({
      data: [
        {
          id: '1',
          type: 'user',
          relationships: {
            photos: {
              data: [
                { id: '10', type: 'photo' },
                { id: '11', type: 'photo' },
              ],
            },
          },
        },
        { id: '2', type: 'user' },
      ],
    });
    store.push({
      data: [
        // Tagged photo uploaded by someone else
        {
          id: '10',
          type: 'photo',
          relationships: { uploader: { data: { id: '2', type: 'user' } } },
        },
        { id: '11', type: 'photo' },
        // Photo uploaded by the user without being tagged in it
        {
          id: '12',
          type: 'photo',
          relationships: { uploader: { data: { id: '1', type: 'user' } } },
        },
      ],
    });

    const taggedUser = store.peekRecord('user', '1');
    const photos = await taggedUser.photos;
    assert.deepEqual(
      photos.map((photo) => photo.id),
      ['10', '11']
    );
  });

  test('User#currentMemberships returns the loaded current memberships', async function (assert) {
    const store = this.owner.lookup('service:store');
    const past = moment().subtract(2, 'years').toDate();
    const ended = moment().subtract(1, 'year').toDate();

    const member = store.push({
      data: {
        id: '10',
        type: 'user',
        relationships: {
          memberships: {
            data: [
              { id: '1', type: 'membership' },
              { id: '2', type: 'membership' },
            ],
          },
        },
      },
      included: [
        { id: '1', type: 'membership', attributes: { startDate: past } },
        {
          id: '2',
          type: 'membership',
          attributes: { startDate: past, endDate: ended },
        },
      ],
    });

    await member.memberships;

    assert.deepEqual(
      member.currentMemberships.map((membership) => membership.id),
      ['1']
    );
  });

  test('User#currentMemberships is empty without memberships', function (assert) {
    assert.deepEqual(user.currentMemberships, []);
  });
});
