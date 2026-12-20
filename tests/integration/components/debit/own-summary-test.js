import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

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

  test('it shows the own declarations and the outstanding amount', async function (assert) {
    this.finances = {
      userId: '7',
      declarations: [
        declaration('approved', '20.00'),
        declaration('partially_paid', '50.00', '12.50'),
        declaration('pending', '7.25'),
      ],
      outstandingAmount: 62.25,
    };

    await render(hbs`<Debit::OwnSummary @finances={{this.finances}} />`);

    const cards = [...this.element.querySelectorAll('.card')].map((card) =>
      card.textContent.replace(/\s+/g, ' ').trim()
    );
    assert.strictEqual(cards.length, 3);
    assert.true(cards[0].includes('€ 32,50'), cards[0]);
    assert.true(cards[0].includes('Alpha is je verschuldigd'), cards[0]);
    assert.true(cards[0].includes('2 goedgekeurde declaraties'));
    assert.true(cards[1].includes('€ 7,25'), cards[1]);
    assert.true(cards[1].includes('1 declaratie'));
    assert.false(cards[1].includes('1 declaraties'));
    assert.true(cards[2].includes('Openstaand bedrag'), cards[2]);
    assert.true(cards[2].includes('€ 62,25'), cards[2]);
  });

  test('it shows nothing outstanding without a carried over amount', async function (assert) {
    this.finances = {
      userId: '7',
      declarations: [],
      outstandingAmount: 0,
    };

    await render(hbs`<Debit::OwnSummary @finances={{this.finances}} />`);

    assert.dom(this.element).includesText('Openstaand bedrag');
    assert.dom(this.element).includesText('0 goedgekeurde declaraties');
    assert.dom(this.element).includesText('0 declaraties');
    assert.dom(this.element).doesNotIncludeText('Volgend incasso');
    assert.dom(this.element).doesNotIncludeText('-0,00');
  });
});
