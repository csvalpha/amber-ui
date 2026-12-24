import { JSONAPICache } from '@warp-drive/json-api';
import { useLegacyStore } from '@warp-drive/legacy';
import {
  Model,
  restoreDeprecatedModelRequestBehaviors,
} from '@warp-drive/legacy/model';

// The app is built on adapters/serializers and on the store and record request
// methods (findRecord, query, save, reload, destroyRecord). Opt into them
// explicitly, as @warp-drive/legacy supports, instead of through the
// deprecated implicit setup of the 'ember-data/store' service.
restoreDeprecatedModelRequestBehaviors(Model);

const LegacyStore = useLegacyStore({
  linksMode: false,
  legacyRequests: true,
  cache: JSONAPICache,
});

// The most records the API returns in one request
export const MAX_PAGE_SIZE = 100;

// A short page is the last one; so is a page that reaches the total the API counted
export function isLastPage(pageLength, loadedLength, meta) {
  return (
    pageLength < MAX_PAGE_SIZE || loadedLength >= meta?.stats?.total?.count
  );
}

export default class StoreService extends LegacyStore {
  // Lists without their own perPage
  perPage = 25;

  // A new record has no id yet, so there is nothing to load for it. WarpDrive
  // tries to anyway when another record of the same hasMany still has to be
  // loaded. In production that becomes a request without an id or filter, and
  // the API returns every record (GET /form/responses).
  request(request) {
    if (request.op === 'findHasMany') {
      const records = request.records.filter(({ id }) => id !== null);
      return super.request({ ...request, records });
    }

    return super.request(request);
  }

  async queryPaged(modelName, params) {
    let result = await this.query(modelName, this.processParams(params));
    const total = result.meta.stats?.total?.count ?? 0;
    result.meta.totalPages = Math.ceil(total / params.page.size);
    result.meta.page = parseInt(params.page.number, 10);

    return result;
  }

  // Every record, for lists that must be complete (a select of all groups, the permissions table).
  // The API returns at most MAX_PAGE_SIZE records per request, so this asks page after page.
  // Without a sort the order can differ per page, so records could be missing or double.
  async queryAll(modelName, params = {}) {
    const records = [];
    for (let number = 1; ; number++) {
      const page = await this.query(modelName, {
        sort: 'id',
        ...params,
        page: { number, size: MAX_PAGE_SIZE },
        stats: { total: 'count' },
      });
      records.push(...page);
      if (isLastPage(page.length, records.length, page.meta)) return records;
    }
  }

  processParams(params) {
    // Convert UI params to Backend params
    params.page = {
      number: params.page || 1,
      size: params.perPage || this.perPage,
    };
    // The API only counts the records (for the page numbers) when asked
    params.stats = { total: 'count' };

    return params;
  }
}
