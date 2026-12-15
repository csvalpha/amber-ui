import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { setupMirage } from 'ember-cli-mirage/test-support';
import { click, fillIn, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setBreakpoint } from 'amber-ui/tests/helpers/media';

async function chooseGroup(name) {
  await click('.ember-power-select-trigger');
  const option = [
    ...document.querySelectorAll('.ember-power-select-option'),
  ].find((element) => element.textContent.trim() === name);
  await click(option);
}

module('Integration | Component | forms/vacancy-form', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    setBreakpoint('desktop');
    this.store = this.owner.lookup('service:store');
    this.groups = ['Bestuur', 'Oud-Leden'].map((name, index) =>
      this.store.push({
        data: { id: `${index + 1}`, type: 'group', attributes: { name } },
      })
    );
    this.noop = () => {};
    this.renderForm = () =>
      render(hbs`<Forms::VacancyForm
        @model={{this.vacancy}}
        @groups={{this.groups}}
        @onSubmit={{this.noop}}
        @onCancel={{this.noop}}
        @onCoverPhotoLoaded={{this.noop}}
      />`);
  });

  test('it shows the group that is picked', async function (assert) {
    this.vacancy = this.store.createRecord('vacancy');
    await this.renderForm();

    await chooseGroup('Oud-Leden');

    assert.strictEqual(this.vacancy.group.get('name'), 'Oud-Leden');
    assert.dom('.ember-power-select-selected-item').hasText('Oud-Leden');
  });

  test('an empty group select is as high as the other inputs', async function (assert) {
    this.vacancy = this.store.createRecord('vacancy');
    await this.renderForm();

    assert.strictEqual(
      document.querySelector('.ember-power-select-trigger').offsetHeight,
      document.querySelector('#vacancy-form-deadline').offsetHeight
    );
  });

  test('it replaces the group of an existing vacancy', async function (assert) {
    this.vacancy = this.store.push({
      data: {
        id: '1',
        type: 'vacancy',
        relationships: { group: { data: { id: '2', type: 'group' } } },
      },
    });
    await this.renderForm();

    assert.dom('.ember-power-select-selected-item').hasText('Oud-Leden');

    await chooseGroup('Bestuur');

    assert.strictEqual(this.vacancy.group.get('name'), 'Bestuur');
    assert.dom('.ember-power-select-selected-item').hasText('Bestuur');
  });

  test('it saves a cleared deadline', async function (assert) {
    let payload;
    this.server.patch('/vacancies/:id', (schema, request) => {
      payload = JSON.parse(request.requestBody);
      return {
        data: { id: '1', type: 'vacancies', attributes: { deadline: null } },
      };
    });
    this.vacancy = this.store.push({
      data: {
        id: '1',
        type: 'vacancy',
        attributes: { title: 'Title', deadline: new Date(2027, 5, 30) },
      },
    });
    await this.renderForm();

    assert.dom('#vacancy-form-deadline').hasValue('30-06-2027');

    await fillIn('#vacancy-form-deadline', '');
    await this.vacancy.save();

    assert.strictEqual(payload.data.attributes.deadline, null);
    assert.strictEqual(this.vacancy.deadline, null);
    assert.dom('#vacancy-form-deadline').hasValue('');
  });
});
