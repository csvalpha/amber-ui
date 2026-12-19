import Service from '@ember/service';
import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { fiscalYearOf } from 'amber-ui/controllers/declarations/download';

function setupSession(owner, permissions = []) {
  owner.register(
    'service:session',
    class extends Service {
      isAuthenticated = true;
      hasPermission(name) {
        return permissions.includes(name);
      }
    }
  );
}

module('Unit | Controller | declarations/download', function (hooks) {
  setupTest(hooks);

  test('the fiscal year starts on 1 August', function (assert) {
    assert.strictEqual(fiscalYearOf(new Date(2026, 6, 31)), 2025);
    assert.strictEqual(fiscalYearOf(new Date(2026, 7, 1)), 2026);
  });

  test('the treasurer can pick the current and five previous fiscal years', function (assert) {
    setupSession(this.owner, ['declaration.read']);
    const controller = this.owner.lookup('controller:declarations/download');
    controller.today = new Date(2026, 11, 17);

    assert.deepEqual(
      controller.fiscalYearOptions.map((option) => option.label),
      [
        '2026-2027',
        '2025-2026',
        '2024-2025',
        '2023-2024',
        '2022-2023',
        '2021-2022',
      ]
    );
    assert.strictEqual(controller.defaultFiscalYear, 2026);
  });

  test('a committee member gets the last 10 months without picking a year', async function (assert) {
    setupSession(this.owner);
    const saved = [];
    this.owner.register(
      'service:fetch',
      class extends Service {
        fetch(url) {
          saved.push(url);
          return Promise.resolve({
            ok: true,
            blob: () => Promise.resolve('zip'),
          });
        }
      }
    );
    this.owner.register(
      'service:file-saver',
      class extends Service {
        saveFileAs(filename) {
          saved.push(filename);
        }
      }
    );
    const controller = this.owner.lookup('controller:declarations/download');
    controller.today = new Date(2026, 11, 9);
    controller.model = [{ id: '7', name: 'Barcie' }];

    assert.false(controller.canPickFiscalYear);
    await controller.download();

    assert.deepEqual(saved, [
      '/groups/7/declarations',
      'laatste-10-maanden_2026-12-09_Barcie_declaraties.zip',
    ]);
  });

  test('until November it defaults to the previous fiscal year', function (assert) {
    const controller = this.owner.lookup('controller:declarations/download');
    controller.today = new Date(2026, 8, 15);

    assert.strictEqual(controller.defaultFiscalYear, 2025);
  });

  test('it downloads the zip of the selected fiscal year', async function (assert) {
    setupSession(this.owner, ['declaration.read']);
    const saved = [];
    this.owner.register(
      'service:fetch',
      class extends Service {
        fetch(url) {
          saved.push(url);
          return Promise.resolve({
            ok: true,
            blob: () => Promise.resolve('zip'),
          });
        }
      }
    );
    this.owner.register(
      'service:file-saver',
      class extends Service {
        saveFileAs(filename) {
          saved.push(filename);
        }
      }
    );
    const controller = this.owner.lookup('controller:declarations/download');
    controller.model = [{ id: '7', name: 'Barcie' }];
    controller.setFiscalYear({ target: { value: '2024' } });

    await controller.download();

    assert.deepEqual(saved, [
      '/groups/7/declarations?fiscal_year=2024',
      '2024-2025_Barcie_declaraties.zip',
    ]);
    assert.false(controller.downloadFailed);
    assert.false(controller.isDownloading);
  });

  test('it names the zip after the year the download started with', async function (assert) {
    setupSession(this.owner, ['declaration.read']);
    let resolve;
    const saved = [];
    this.owner.register(
      'service:fetch',
      class extends Service {
        fetch() {
          return new Promise((done) => (resolve = done));
        }
      }
    );
    this.owner.register(
      'service:file-saver',
      class extends Service {
        saveFileAs(filename) {
          saved.push(filename);
        }
      }
    );
    const controller = this.owner.lookup('controller:declarations/download');
    controller.model = [{ id: '7', name: 'Barcie' }];
    controller.setFiscalYear({ target: { value: '2024' } });

    const download = controller.download();
    controller.setFiscalYear({ target: { value: '2025' } });
    resolve({ ok: true, blob: () => Promise.resolve('zip') });
    await download;

    assert.deepEqual(saved, ['2024-2025_Barcie_declaraties.zip']);
  });

  test('it downloads the zip of the selected committee', async function (assert) {
    setupSession(this.owner, ['declaration.read']);
    const saved = [];
    this.owner.register(
      'service:fetch',
      class extends Service {
        fetch(url) {
          saved.push(url);
          return Promise.resolve({
            ok: true,
            blob: () => Promise.resolve('zip'),
          });
        }
      }
    );
    this.owner.register(
      'service:file-saver',
      class extends Service {
        saveFileAs(filename) {
          saved.push(filename);
        }
      }
    );
    const controller = this.owner.lookup('controller:declarations/download');
    controller.model = [
      { id: '7', name: 'Barcie' },
      { id: '8', name: 'Kascie' },
    ];
    controller.setFiscalYear({ target: { value: '2024' } });
    assert.strictEqual(controller.selectedGroup.name, 'Barcie');

    controller.setGroup({ target: { value: '8' } });
    await controller.download();

    assert.deepEqual(saved, [
      '/groups/8/declarations?fiscal_year=2024',
      '2024-2025_Kascie_declaraties.zip',
    ]);
  });

  test('it shows an error when the download fails', async function (assert) {
    this.owner.register(
      'service:fetch',
      class extends Service {
        fetch() {
          return Promise.resolve({ ok: false, status: 403 });
        }
      }
    );
    const controller = this.owner.lookup('controller:declarations/download');
    controller.model = [{ id: '7', name: 'Barcie' }];

    await controller.download();

    assert.true(controller.downloadFailed);
  });
});
