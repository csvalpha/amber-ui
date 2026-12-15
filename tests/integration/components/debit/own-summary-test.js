/* eslint-disable camelcase -- the API payloads use snake_case keys */
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

function transaction(collectionId, amount) {
  return { amount, belongsTo: () => ({ id: () => collectionId }) };
}

function declaration(status, amount, openAmount = amount) {
  return {
    amount,
    openAmount,
    isPending: status === 'pending',
    isSettleable: ['approved', 'partially_paid'].includes(status),
  };
}

module('Integration | Component | debit/own-summary', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.lookup('service:intl').setLocale('nl');
  });

  test('it shows the own declarations and the open collection', async function (assert) {
    this.finances = {
      userId: '7',
      openCollection: {
        id: '2',
        name: 'Incasso januari',
        pendingDeclarationCredits: [
          { user_id: 7, amount: '15.0' },
          { user_id: 8, amount: '40.0' },
        ],
      },
      transactions: [
        transaction('2', '30.00'),
        transaction('2', '10.10'),
        transaction('1', '99.00'),
      ],
      declarations: [
        declaration('approved', '20.00'),
        declaration('partially_paid', '50.00', '12.50'),
        declaration('pending', '7.25'),
      ],
    };

    await render(hbs`<Debit::OwnSummary @finances={{this.finances}} />`);

    const cards = [...this.element.querySelectorAll('.card')].map((card) =>
      card.textContent.replace(/\s+/g, ' ').trim()
    );
    assert.true(cards[0].includes('€ 32,50'), cards[0]);
    assert.true(cards[0].includes('2 goedgekeurde declaraties'));
    assert.true(cards[1].includes('€ 7,25'), cards[1]);
    assert.true(cards[1].includes('1 declaraties'));
    assert.true(cards[2].includes('€ 40,10'), cards[2]);
    assert.true(cards[2].includes('Incasso januari'));
    assert.true(cards[3].includes('€ -15,00'), cards[3]);
  });

  test('it shows dashes without an open collection', async function (assert) {
    this.finances = {
      userId: '7',
      openCollection: null,
      transactions: [],
      declarations: [],
    };

    await render(hbs`<Debit::OwnSummary @finances={{this.finances}} />`);

    assert.dom(this.element).includesText('Er is geen open incasso');
    assert.dom(this.element).includesText('€ 0,00');
  });
});
