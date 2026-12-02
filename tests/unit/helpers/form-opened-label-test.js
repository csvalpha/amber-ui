import { module, test } from 'qunit';
import EmberObject from '@ember/object';
import Service from '@ember/service';
import formOpenedLabelHelper from 'amber-ui/helpers/form-opened-label';
import moment from 'moment';

module('Unit | Helper | form opened label', function () {
  moment.locale('nl');

  class I18nStub extends Service {
    t = (text) => text;
  }

  const mockForm = (properties = {}) =>
    EmberObject.create({
      respondFrom: moment().subtract(7, 'days').toDate(),
      respondUntil: moment().add(7, 'days').toDate(),
      ...properties,
    });

  test('it computes a label indicating when the form opens or closes', function (assert) {
    const subject = formOpenedLabelHelper.create({
      i18n: I18nStub.create(),
    });

    assert.strictEqual(subject.compute([mockForm()]), 'Sluit over 7 dagen');
    assert.strictEqual(
      subject.compute([
        mockForm({
          respondUntil: moment().subtract(4, 'days').toDate(),
        }),
      ]),
      'Sloot 4 dagen geleden'
    );
    assert.strictEqual(
      subject.compute([
        mockForm({
          respondFrom: moment().add(5, 'days').toDate(),
        }),
      ]),
      'Opent over 5 dagen'
    );
  });
});
